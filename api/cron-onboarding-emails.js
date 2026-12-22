'use strict';

const crypto = require('crypto');
const {
  sendResendEmail,
  buildAbandonedCartEmail,
  buildOnboardingDay2Email,
  buildOnboardingDay7Email,
  buildOnboardingNoEdit72hEmail
} = require('./_email');

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY || '';
const CRON_SECRET = process.env.CRON_SECRET || '';
const RESEND_API_KEY = process.env.RESEND_API_KEY || '';

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function isAuthorizedCron(req) {
  if (!CRON_SECRET) {
    return false;
  }
  const authHeader = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '').trim();
  const customHeader = String(req.headers['x-cron-secret'] || '').trim();
  return safeEqual(authHeader, CRON_SECRET) || safeEqual(customHeader, CRON_SECRET);
}

async function supabaseFetch(path, options) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
      ...(options && options.headers ? options.headers : {})
    }
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (_err) {
    json = text;
  }

  if (!res.ok) {
    const errMsg = typeof json === 'object' && json && json.message ? json.message : `HTTP ${res.status}`;
    throw new Error(errMsg);
  }
  return json;
}

async function recordOnboardingEmailSent(store, eventName, emailId) {
  try {
    await supabaseFetch('sales_events', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        provider: 'resend',
        event_name: eventName,
        status: 'sent',
        amount: 0,
        currency: 'BRL',
        buyer_email: store.email || null,
        store_slug: store.slug || null,
        transaction_id: emailId || null,
        raw_payload: {
          slug: store.slug,
          brand_name: store.brand_name,
          provisioned_at: store.provisioned_at
        }
      })
    });
  } catch (_err) {
    // Non-blocking telemetry insert
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  if (!isAuthorizedCron(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  if (!SUPABASE_SERVICE_KEY) {
    res.status(500).json({ error: 'SUPABASE_SERVICE_ROLE_KEY not configured' });
    return;
  }

  if (!RESEND_API_KEY) {
    console.log('[cron-onboarding-emails] RESEND_API_KEY não configurada; execução ignorada.');
    res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'RESEND_API_KEY not configured'
    });
    return;
  }

  try {
    let stores = [];
    let hasFirstEditColumn = true;
    try {
      stores = await supabaseFetch(
        'ct4_pending_stores?select=id,slug,brand_name,email,product_code,provisioned_at,first_edit_at&status=eq.provisioned&provisioned_at=not.is.null&order=provisioned_at.desc&limit=200',
        { method: 'GET' }
      );
    } catch (_colErr) {
      hasFirstEditColumn = false;
      stores = await supabaseFetch(
        'ct4_pending_stores?select=id,slug,brand_name,email,provisioned_at&status=eq.provisioned&provisioned_at=not.is.null&order=provisioned_at.desc&limit=200',
        { method: 'GET' }
      );
    }

    const sentEvents = await supabaseFetch(
      'sales_events?select=store_slug,event_name&provider=eq.resend&event_name=in.(ONBOARDING_EMAIL_DAY2,ONBOARDING_EMAIL_DAY7,ABANDON_RECOVERY_2H,ONBOARDING_NO_EDIT_72H)',
      { method: 'GET' }
    );

    const sentSet = new Set(
      (Array.isArray(sentEvents) ? sentEvents : []).map((ev) => `${ev.store_slug}:${ev.event_name}`)
    );

    const nowMs = Date.now();
    let sentDay2 = 0;
    let sentDay7 = 0;
    let sentAbandon2h = 0;
    let sentNoEdit72h = 0;
    let errors = 0;

    // Recuperação automática de abandono (2h < idade < 24h)
    let pendingStores = [];
    let hasAbandonColumn = true;
    try {
      pendingStores = await supabaseFetch(
        'ct4_pending_stores?select=id,slug,brand_name,niche,whatsapp,email,product_code,created_at,abandon_email_sent&status=in.(pending,pending_payment)&abandon_email_sent=is.false&order=created_at.desc&limit=200',
        { method: 'GET' }
      );
    } catch (_colErr) {
      hasAbandonColumn = false;
      pendingStores = await supabaseFetch(
        'ct4_pending_stores?select=id,slug,brand_name,niche,whatsapp,email,product_code,created_at&status=in.(pending,pending_payment)&order=created_at.desc&limit=200',
        { method: 'GET' }
      );
    }

    for (const pStore of Array.isArray(pendingStores) ? pendingStores : []) {
      if (!pStore || !pStore.slug || !pStore.email || !pStore.created_at) continue;
      if (pStore.abandon_email_sent === true) continue;
      if (sentSet.has(`${pStore.slug}:ABANDON_RECOVERY_2H`)) continue;

      const createdMs = Date.parse(pStore.created_at);
      if (!Number.isFinite(createdMs)) continue;
      const pendingAgeHours = (nowMs - createdMs) / 3600000;
      if (pendingAgeHours < 2 || pendingAgeHours >= 24) continue;

      const abandonRes = await sendResendEmail({
        to: pStore.email,
        ...buildAbandonedCartEmail({
          slug: pStore.slug,
          email: pStore.email,
          brandName: pStore.brand_name,
          niche: pStore.niche,
          whatsapp: pStore.whatsapp,
          productCode: pStore.product_code
        })
      });

      if (abandonRes.sent) {
        sentAbandon2h += 1;
        sentSet.add(`${pStore.slug}:ABANDON_RECOVERY_2H`);
        await recordOnboardingEmailSent(pStore, 'ABANDON_RECOVERY_2H', abandonRes.id);
        if (hasAbandonColumn && pStore.id) {
          try {
            await supabaseFetch(`ct4_pending_stores?id=eq.${encodeURIComponent(pStore.id)}`, {
              method: 'PATCH',
              headers: { Prefer: 'return=minimal' },
              body: JSON.stringify({ abandon_email_sent: true })
            });
          } catch (_patchErr) {
            // non-blocking
          }
        }
      } else if (!abandonRes.skipped) {
        errors += 1;
      }
    }

    for (const store of Array.isArray(stores) ? stores : []) {
      if (!store || !store.slug || !store.email || !store.provisioned_at) continue;
      const provisionedMs = Date.parse(store.provisioned_at);
      if (!Number.isFinite(provisionedMs)) continue;

      const ageHours = (nowMs - provisionedMs) / 3600000;

      if (ageHours >= 72 && ageHours < 240 && !sentSet.has(`${store.slug}:ONBOARDING_NO_EDIT_72H`)) {
        const noEditDetected = !hasFirstEditColumn || store.first_edit_at == null;
        if (noEditDetected) {
          const noEditRes = await sendResendEmail({
            to: store.email,
            ...buildOnboardingNoEdit72hEmail({
              slug: store.slug,
              email: store.email,
              brandName: store.brand_name,
              productCode: store.product_code
            })
          });
          if (noEditRes.sent) {
            sentNoEdit72h += 1;
            sentSet.add(`${store.slug}:ONBOARDING_NO_EDIT_72H`);
            await recordOnboardingEmailSent(store, 'ONBOARDING_NO_EDIT_72H', noEditRes.id);
          } else if (!noEditRes.skipped) {
            errors += 1;
          }
        }
      }

      if (ageHours >= 48 && ageHours < 168 && !sentSet.has(`${store.slug}:ONBOARDING_EMAIL_DAY2`)) {
        const result = await sendResendEmail({
          to: store.email,
          ...buildOnboardingDay2Email({
            slug: store.slug,
            brandName: store.brand_name
          })
        });
        if (result.sent) {
          sentDay2 += 1;
          sentSet.add(`${store.slug}:ONBOARDING_EMAIL_DAY2`);
          await recordOnboardingEmailSent(store, 'ONBOARDING_EMAIL_DAY2', result.id);
        } else if (!result.skipped) {
          errors += 1;
        }
      } else if (ageHours >= 168 && !sentSet.has(`${store.slug}:ONBOARDING_EMAIL_DAY7`)) {
        const result = await sendResendEmail({
          to: store.email,
          ...buildOnboardingDay7Email({
            slug: store.slug,
            brandName: store.brand_name
          })
        });
        if (result.sent) {
          sentDay7 += 1;
          sentSet.add(`${store.slug}:ONBOARDING_EMAIL_DAY7`);
          await recordOnboardingEmailSent(store, 'ONBOARDING_EMAIL_DAY7', result.id);
        } else if (!result.skipped) {
          errors += 1;
        }
      }
    }

    res.status(200).json({
      ok: true,
      checked: Array.isArray(stores) ? stores.length : 0,
      checkedPending: Array.isArray(pendingStores) ? pendingStores.length : 0,
      sentAbandon2h,
      sentNoEdit72h,
      sentDay2,
      sentDay7,
      errors
    });
  } catch (err) {
    res.status(500).json({
      error: 'Cron onboarding emails failed',
      details: err && err.message ? err.message : 'Unknown error'
    });
  }
};
