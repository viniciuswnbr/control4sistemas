(function () {
  'use strict';

  function initTrialForms() {
    var forms = document.querySelectorAll('[data-central-trial-form]');
    if (!forms || forms.length === 0) return;

    forms.forEach(function (form) {
      var productCode = form.getAttribute('data-product-code') || 'central-whatsapp';
      var lang = (form.getAttribute('data-lang') || 'pt').toLowerCase() === 'en' ? 'en' : 'pt';
      var nameInput = form.querySelector('input[name="name"]');
      var emailInput = form.querySelector('input[name="email"]');
      var submitBtn = form.querySelector('button[type="submit"]');
      var feedbackEl = form.querySelector('[data-trial-feedback]');
      var successBox = form.parentElement ? form.parentElement.querySelector('[data-trial-success]') : null;
      var downloadLink = successBox ? successBox.querySelector('[data-trial-download]') : null;

      var defaultBtnText = submitBtn ? submitBtn.textContent : '';

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = nameInput ? String(nameInput.value || '').trim() : '';
        var email = emailInput ? String(emailInput.value || '').trim().toLowerCase() : '';

        if (feedbackEl) {
          feedbackEl.hidden = true;
          feedbackEl.textContent = '';
          feedbackEl.classList.remove('text-rose-300', 'text-emerald-300');
        }
        if (successBox) successBox.hidden = true;

        if (!name || name.length < 2) {
          if (feedbackEl) {
            feedbackEl.textContent = lang === 'en' ? 'Please enter your name.' : 'Informe seu nome.';
            feedbackEl.classList.add('text-rose-300');
            feedbackEl.hidden = false;
          }
          if (nameInput) nameInput.focus();
          return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          if (feedbackEl) {
            feedbackEl.textContent = lang === 'en' ? 'Please enter a valid email.' : 'Informe um e-mail válido.';
            feedbackEl.classList.add('text-rose-300');
            feedbackEl.hidden = false;
          }
          if (emailInput) emailInput.focus();
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = lang === 'en' ? 'Generating 7-day trial...' : 'Liberando teste de 7 dias...';
        }

        if (typeof window.gtag === 'function') {
          var btnLabel = String(defaultBtnText || '').replace(/\s+/g, ' ').trim().slice(0, 120);
          window.gtag('event', 'cta_click', {
            site: 'control4',
            page: (window.location && window.location.pathname) || '/central-whatsapp',
            destination: 'trial_submit_' + productCode,
            cta_label: btnLabel,
            cta_text: btnLabel,
            cta_id: (submitBtn && submitBtn.getAttribute('data-cta')) || ('trial_submit_' + productCode),
            cta_location: 'teste_gratis'
          });
        }

        fetch('/api/license/trial', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: name,
            email: email,
            productCode: productCode,
            lang: lang
          })
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (data) {
              return { ok: res.ok, status: res.status, data: data };
            });
          })
          .then(function (result) {
            if (result.ok && result.data && result.data.ok) {
              if (typeof window.gtag === 'function') {
                window.gtag('event', 'generate_lead', {
                  event_category: 'trial_form',
                  event_label: productCode
                });
              }
              if (feedbackEl) {
                feedbackEl.textContent = result.data.message || (
                  lang === 'en'
                    ? 'Trial key and installer sent to your email!'
                    : 'Chave temporária e instalador enviados para o seu e-mail!'
                );
                feedbackEl.classList.add('text-emerald-300');
                feedbackEl.hidden = false;
              }
              if (successBox) {
                if (downloadLink && result.data.installerUrl) {
                  downloadLink.href = result.data.installerUrl;
                }
                successBox.hidden = false;
              }
              form.reset();
            } else {
              if (feedbackEl) {
                feedbackEl.textContent =
                  (result.data && (result.data.error || result.data.message)) ||
                  (lang === 'en' ? 'Could not start trial right now.' : 'Não foi possível liberar o teste agora.');
                feedbackEl.classList.add('text-rose-300');
                feedbackEl.hidden = false;
              }
            }
          })
          .catch(function () {
            if (feedbackEl) {
              feedbackEl.textContent =
                lang === 'en'
                  ? 'Connection error. Please try again.'
                  : 'Erro de conexão. Tente novamente em instantes.';
              feedbackEl.classList.add('text-rose-300');
              feedbackEl.hidden = false;
            }
          })
          .finally(function () {
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = defaultBtnText;
            }
          });
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTrialForms);
  } else {
    initTrialForms();
  }
})();
