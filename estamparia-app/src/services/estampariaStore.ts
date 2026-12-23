import { createClient, type Session, type SupabaseClient } from '@supabase/supabase-js';
import type {
  ChecklistProducao,
  EstampariaFornecedor,
  EstampariaLancamento,
  EstampariaPedido,
  EstampariaTenant,
  InsumosConfig,
  StatusPedido,
} from '../types/estamparia';
import { DEFAULT_INSUMOS_CONFIG } from '../utils/estampariaCalc';
import { criarItemCatalogo } from '../utils/catalogoProdutos';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://eyinimyrycqaafupkaaa.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV5aW5pbXlyeWNxYWFmdXBrYWFhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzOTEzNjAsImV4cCI6MjExMDk2NzM2MH0.s8hXWZ7FEg8CF0gccz9_txft-2nui1bEX_NPosdHaZ4';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

export function isDemoMode(): boolean {
  const params = new URLSearchParams(window.location.search);
  return params.get('demo') === '1';
}

export function resolveEstampariaSlug(): string {
  const params = new URLSearchParams(window.location.search);
  const querySlug = params.get('tenant') || params.get('slug');
  if (querySlug) return querySlug.trim().toLowerCase();

  const match = window.location.pathname.match(/\/estamparia\/([^/]+)/i);
  if (match && match[1]) {
    return decodeURIComponent(match[1]).trim().toLowerCase();
  }
  return 'faro';
}

// ---------------------------------------------------------------------------
// Auth helpers (Supabase Magic Link)
// ---------------------------------------------------------------------------

export async function getSessaoEstamparia(): Promise<Session | null> {
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export function onAuthChangeEstamparia(
  callback: (session: Session | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    callback(session);
  });
  return () => data.subscription.unsubscribe();
}

export async function enviarLinkMagicoEstamparia(
  email: string,
  nomeEmpresa?: string
): Promise<{ error: string | null }> {
  const trimmedEmail = email.trim();
  const trimmedName = (nomeEmpresa || '').trim();
  if (trimmedName) {
    try {
      localStorage.setItem('ct4_estamparia_pending_store_name', trimmedName);
    } catch {
      // ignore
    }
  }
  const redirectTo = `${window.location.origin}${window.location.pathname}`;
  const { error } = await supabase.auth.signInWithOtp({
    email: trimmedEmail,
    options: {
      emailRedirectTo: redirectTo,
      data: trimmedName ? { nome_empresa: trimmedName } : undefined,
    },
  });
  return { error: error ? error.message : null };
}

export async function sairEstamparia(): Promise<void> {
  await supabase.auth.signOut();
}

// ---------------------------------------------------------------------------
// Local cache & offline queue helpers
// ---------------------------------------------------------------------------

function formatDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function generateUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function isUuid(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
}

interface LocalSnapshot {
  tenant: EstampariaTenant;
  pedidos: EstampariaPedido[];
  lancamentos: EstampariaLancamento[];
  fornecedores: EstampariaFornecedor[];
  nextOs: number;
}

type PedidoMetaExt = Pick<
  EstampariaPedido,
  | 'data_pedido'
  | 'tecido'
  | 'gola'
  | 'cores_peca'
  | 'tipo_estampa'
  | 'local_estampa'
  | 'cores_estampa'
  | 'obs_costura'
  | 'costureira'
  | 'itens'
  | 'forma_pagamento'
  | 'checklist_producao'
  | 'custo_malha_unit_estimado'
  | 'custo_estampa_unit_estimado'
  | 'dtf_dimensao_cm'
  | 'origem'
  | 'tracking_token'
  | 'vitrine_arte_ref'
  | 'idempotency_key'
>;

type OfflineOp =
  | {
      id: string;
      type: 'upsert_pedido';
      payload: Record<string, unknown>;
      updated_at: string;
    }
  | {
      id: string;
      type: 'update_pedido';
      pedidoId: string;
      patch: Record<string, unknown>;
      updated_at: string;
    }
  | {
      id: string;
      type: 'upsert_lancamento';
      payload: Record<string, unknown>;
      updated_at: string;
    }
  | {
      id: string;
      type: 'delete_lancamento';
      lancamentoId: string;
      updated_at: string;
    }
  | {
      id: string;
      type: 'update_insumos';
      tenantId: string;
      insumos: InsumosConfig;
      updated_at: string;
    };

function buildDefaultMeta(pedido: Partial<EstampariaPedido>): PedidoMetaExt {
  const totalPecas =
    (pedido.grade?.P || 0) +
    (pedido.grade?.M || 0) +
    (pedido.grade?.G || 0) +
    (pedido.grade?.GG || 0) +
    (pedido.grade?.G1 || 0);
  const valorVenda = Number(pedido.valor_venda_total || 0);
  const unit = totalPecas > 0 ? Math.round((valorVenda / totalPecas) * 100) / 100 : valorVenda;
  return {
    data_pedido: pedido.created_at ? pedido.created_at.slice(0, 10) : formatDateOffset(0),
    tecido: 'PV',
    gola: 'Careca',
    cores_peca: { corpo: 'Preto', manga: 'Preto', gola: 'Preto' },
    tipo_estampa: 'DTF',
    local_estampa: 'Frente',
    cores_estampa: ['Branco', 'Azul Royal'],
    obs_costura: '',
    itens:
      totalPecas > 0
        ? [
            {
              id: 'item-1',
              quantidade: totalPecas,
              produto_grade: 'Camiseta Personalizada (Grade)',
              valor_unitario: unit,
              subtotal: valorVenda,
            },
          ]
        : [],
    forma_pagamento: 'Pix',
    checklist_producao: {
      tecido: pedido.status !== 'orcamento',
      arte: pedido.status !== 'orcamento',
      costureira: pedido.status === 'pronto' || pedido.status === 'entregue',
      estampa: pedido.status === 'pronto' || pedido.status === 'entregue',
      embalada: pedido.status === 'entregue',
    },
  };
}

function extractMetaExt(payload: Partial<EstampariaPedido>): PedidoMetaExt {
  return {
    data_pedido: payload.data_pedido || formatDateOffset(0),
    tecido: payload.tecido || 'PV',
    gola: payload.gola || 'Careca',
    cores_peca: payload.cores_peca || { corpo: 'Preto', manga: 'Preto', gola: 'Preto' },
    tipo_estampa: payload.tipo_estampa || 'DTF',
    local_estampa: payload.local_estampa || 'Frente',
    cores_estampa: payload.cores_estampa || [],
    obs_costura: payload.obs_costura || '',
    costureira: payload.costureira,
    itens: payload.itens || [],
    forma_pagamento: payload.forma_pagamento || 'Pix',
    checklist_producao: payload.checklist_producao || {
      tecido: false,
      arte: false,
      costureira: false,
      estampa: false,
      embalada: false,
    },
    custo_malha_unit_estimado: payload.custo_malha_unit_estimado,
    custo_estampa_unit_estimado: payload.custo_estampa_unit_estimado,
    dtf_dimensao_cm: payload.dtf_dimensao_cm,
    origem: payload.origem,
    tracking_token: payload.tracking_token,
    vitrine_arte_ref: payload.vitrine_arte_ref,
    idempotency_key: payload.idempotency_key,
  };
}

function buildEmptySnapshot(userId: string, nomeEmpresa: string): LocalSnapshot {
  return {
    tenant: {
      id: userId,
      slug: `loja-${userId.slice(0, 8)}`,
      nome_empresa: nomeEmpresa || 'Minha Estamparia',
      whatsapp: null,
    },
    pedidos: [],
    lancamentos: [],
    fornecedores: [],
    nextOs: 101,
  };
}

export function buildDemoSeedSnapshot(slug: string): LocalSnapshot {
  const tenantId = `demo-tenant-${slug}`;
  const pedido1Id = 'seed-pedido-101';
  return {
    tenant: {
      id: tenantId,
      slug,
      nome_empresa: 'Estamparia Demo',
      whatsapp: '5512999990000',
    },
    pedidos: [
      {
        id: pedido1Id,
        tenant_id: tenantId,
        numero_os: 101,
        cliente_nome: 'Atlética Engenharia (Demo)',
        cliente_whatsapp: '5512988112233',
        status: 'producao',
        data_pedido: formatDateOffset(-2),
        data_entrega: formatDateOffset(4),
        grade: { P: 1, M: 2, G: 2, GG: 0, G1: 0 },
        brindes: [],
        custo_malha_kg: 43.09,
        rendimento_kg: 4.5,
        custo_producao_total: 495.0,
        valor_venda_total: 988.0,
        valor_pago: 494.0,
        created_at: new Date().toISOString(),
        tecido: 'PV',
        gola: 'Careca',
        cores_peca: { corpo: 'Azul Marinho', manga: 'Branca', gola: 'Branca' },
        tipo_estampa: 'DTF',
        local_estampa: 'Frente e Costa',
        cores_estampa: ['Dourado', 'Branco'],
        obs_costura: '',
        itens: [
          criarItemCatalogo({
            id: 'seed-item-1',
            categoria: 'vestuario_adulto',
            modelo: 'Camiseta',
            grade_tamanhos: { P: 1, M: 2, G: 2 },
            valor_unitario: 42.0,
          }),
        ],
        forma_pagamento: 'Pix',
        checklist_producao: {
          tecido: true,
          arte: true,
          costureira: true,
          estampa: false,
          embalada: false,
        },
        dtf_dimensao_cm: { largura: 21, altura: 30, presetLabel: 'Frente A4 (21x30cm)' },
      },
    ],
    lancamentos: [],
    fornecedores: [],
    nextOs: 102,
  };
}

function getCacheKey(userId: string): string {
  return `ct4_estamparia_v3:${userId}`;
}

function getQueueKey(userId: string): string {
  return `ct4_estamparia_queue_v1:${userId}`;
}

function getImportedKey(userId: string): string {
  return `ct4_estamparia_imported_v1:${userId}`;
}

function getInsumosKey(userId: string): string {
  return `ct4_estamparia_insumos_v2:${userId}`;
}

function readCache(userId: string, fallbackNome = 'Minha Estamparia'): LocalSnapshot {
  try {
    const raw = localStorage.getItem(getCacheKey(userId));
    if (raw) {
      const parsed = JSON.parse(raw) as LocalSnapshot;
      return {
        ...parsed,
        pedidos: (parsed.pedidos || []).filter((p) => !String(p.id).startsWith('seed-')),
        lancamentos: (parsed.lancamentos || []).filter((l) => !String(l.id).startsWith('seed-')),
        fornecedores: (parsed.fornecedores || []).filter((f) => !String(f.id).startsWith('seed-')),
      };
    }
  } catch {
    // ignore
  }
  return buildEmptySnapshot(userId, fallbackNome);
}

function writeCache(userId: string, snapshot: LocalSnapshot): void {
  try {
    localStorage.setItem(getCacheKey(userId), JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

function readQueue(userId: string): OfflineOp[] {
  try {
    const raw = localStorage.getItem(getQueueKey(userId));
    return raw ? (JSON.parse(raw) as OfflineOp[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(userId: string, queue: OfflineOp[]): void {
  try {
    localStorage.setItem(getQueueKey(userId), JSON.stringify(queue));
  } catch {
    // ignore
  }
}

function enqueueOp(userId: string, op: OfflineOp): void {
  const q = readQueue(userId);
  q.push(op);
  writeQueue(userId, q);
}

export function getPendingQueueCount(userId: string): number {
  return readQueue(userId).length;
}

export function carregarInsumosConfig(userId: string): InsumosConfig {
  try {
    const raw = localStorage.getItem(getInsumosKey(userId));
    if (raw) {
      return { ...DEFAULT_INSUMOS_CONFIG, ...(JSON.parse(raw) as Partial<InsumosConfig>) };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_INSUMOS_CONFIG };
}

export async function salvarInsumosConfig(
  userId: string,
  tenantId: string,
  config: InsumosConfig
): Promise<void> {
  try {
    localStorage.setItem(getInsumosKey(userId), JSON.stringify(config));
  } catch {
    // ignore
  }

  const nowIso = new Date().toISOString();
  try {
    const { error } = await supabase
      .from('estamparia_tenants')
      .update({ insumos_config: config, updated_at: nowIso })
      .eq('id', tenantId);
    if (error) throw error;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'update_insumos',
      tenantId,
      insumos: config,
      updated_at: nowIso,
    });
  }
}

export async function flushOfflineQueue(userId: string): Promise<number> {
  const queue = readQueue(userId);
  if (queue.length === 0) return 0;

  const remaining: OfflineOp[] = [];
  for (let i = 0; i < queue.length; i++) {
    const op = queue[i];
    try {
      if (op.type === 'upsert_pedido') {
        const { error } = await supabase
          .from('estamparia_pedidos')
          .upsert(op.payload, { onConflict: 'id' });
        if (error) throw error;
      } else if (op.type === 'update_pedido') {
        const { error } = await supabase
          .from('estamparia_pedidos')
          .update({ ...op.patch, updated_at: op.updated_at })
          .eq('id', op.pedidoId);
        if (error) throw error;
      } else if (op.type === 'upsert_lancamento') {
        const { error } = await supabase
          .from('estamparia_financeiro')
          .upsert(op.payload, { onConflict: 'id' });
        if (error) throw error;
      } else if (op.type === 'delete_lancamento') {
        const { error } = await supabase
          .from('estamparia_financeiro')
          .delete()
          .eq('id', op.lancamentoId);
        if (error) throw error;
      } else if (op.type === 'update_insumos') {
        const { error } = await supabase
          .from('estamparia_tenants')
          .update({ insumos_config: op.insumos, updated_at: op.updated_at })
          .eq('id', op.tenantId);
        if (error) throw error;
      }
    } catch {
      remaining.push(op);
    }
  }

  writeQueue(userId, remaining);
  return queue.length - remaining.length;
}

// ---------------------------------------------------------------------------
// Detectar e importar dados locais (migração sem perda no primeiro login)
// ---------------------------------------------------------------------------

export interface DadosLocaisParaImportar {
  pedidos: EstampariaPedido[];
  lancamentos: EstampariaLancamento[];
}

export function detectarDadosLocaisParaImportar(userId: string): DadosLocaisParaImportar | null {
  try {
    if (localStorage.getItem(getImportedKey(userId)) === '1') return null;
  } catch {
    // ignore
  }

  const pedidosMap = new Map<string, EstampariaPedido>();
  const lancamentosMap = new Map<string, EstampariaLancamento>();

  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (!key.startsWith('ct4_estamparia_v2:') && key !== getCacheKey(userId)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Partial<LocalSnapshot>;
      for (const p of parsed.pedidos || []) {
        if (p && p.id && !String(p.id).startsWith('seed-')) {
          pedidosMap.set(p.id, p);
        }
      }
      for (const l of parsed.lancamentos || []) {
        if (l && l.id && !String(l.id).startsWith('seed-')) {
          lancamentosMap.set(l.id, l);
        }
      }
    }
  } catch {
    // ignore
  }

  const pedidos = Array.from(pedidosMap.values());
  const lancamentos = Array.from(lancamentosMap.values());
  if (pedidos.length === 0 && lancamentos.length === 0) return null;
  return { pedidos, lancamentos };
}

export function marcarImportacaoConcluida(userId: string): void {
  try {
    localStorage.setItem(getImportedKey(userId), '1');
  } catch {
    // ignore
  }
}

export async function importarDadosLocaisParaNuvem(
  userId: string,
  tenantId: string,
  dados: DadosLocaisParaImportar
): Promise<{ pedidos: EstampariaPedido[]; lancamentos: EstampariaLancamento[] }> {
  const idMap = new Map<string, string>();
  const nowIso = new Date().toISOString();

  const pedidosRows = dados.pedidos.map((p) => {
    const newId = isUuid(p.id) ? p.id : generateUuid();
    idMap.set(p.id, newId);
    const metaExt = extractMetaExt(p);
    return {
      id: newId,
      tenant_id: tenantId,
      user_id: userId,
      cliente_nome: p.cliente_nome,
      cliente_whatsapp: p.cliente_whatsapp,
      status: p.status,
      data_entrega: p.data_entrega,
      grade: p.grade,
      brindes: p.brindes || [],
      custo_malha_kg: p.custo_malha_kg,
      rendimento_kg: p.rendimento_kg,
      custo_producao_total: p.custo_producao_total,
      valor_venda_total: p.valor_venda_total,
      valor_pago: p.valor_pago,
      os_meta: metaExt,
      updated_at: nowIso,
    };
  });

  if (pedidosRows.length > 0) {
    const { error } = await supabase
      .from('estamparia_pedidos')
      .upsert(pedidosRows, { onConflict: 'id' });
    if (error) throw error;
  }

  const lancRows = dados.lancamentos.map((l) => {
    const newId = isUuid(l.id) ? l.id : generateUuid();
    const mappedPedidoId = l.pedido_id ? idMap.get(l.pedido_id) || (isUuid(l.pedido_id) ? l.pedido_id : null) : null;
    return {
      id: newId,
      tenant_id: tenantId,
      user_id: userId,
      pedido_id: mappedPedidoId,
      tipo: l.tipo,
      categoria: l.categoria,
      descricao: l.descricao,
      valor: l.valor,
      data_lancamento: l.data_lancamento,
      updated_at: nowIso,
    };
  });

  if (lancRows.length > 0) {
    const { error } = await supabase
      .from('estamparia_financeiro')
      .upsert(lancRows, { onConflict: 'id' });
    if (error) throw error;
  }

  marcarImportacaoConcluida(userId);

  const [pedRes, finRes] = await Promise.all([
    supabase
      .from('estamparia_pedidos')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('estamparia_financeiro')
      .select('*')
      .order('data_lancamento', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  const pedidosMesclados = ((pedRes.data || []) as Array<Partial<EstampariaPedido> & { os_meta?: PedidoMetaExt }>).map(
    (p) => ({
      ...buildDefaultMeta(p),
      ...(p.os_meta || {}),
      ...p,
    }) as EstampariaPedido
  );

  return {
    pedidos: pedidosMesclados,
    lancamentos: (finRes.data || []) as EstampariaLancamento[],
  };
}

// ---------------------------------------------------------------------------
// Load & Mutations (Supabase + cache local + fila offline)
// ---------------------------------------------------------------------------

export interface EstampariaDataBundle {
  tenant: EstampariaTenant;
  pedidos: EstampariaPedido[];
  lancamentos: EstampariaLancamento[];
  fornecedores: EstampariaFornecedor[];
  insumos?: InsumosConfig;
  source: 'supabase' | 'local';
}

export async function carregarDadosEstamparia(
  userId: string,
  nomeEmpresaFallback = 'Minha Estamparia'
): Promise<EstampariaDataBundle> {
  if (isDemoMode()) {
    const demo = buildDemoSeedSnapshot('demo');
    return {
      tenant: demo.tenant,
      pedidos: demo.pedidos,
      lancamentos: demo.lancamentos,
      fornecedores: demo.fornecedores,
      source: 'local',
    };
  }

  let pendingName = nomeEmpresaFallback;
  try {
    pendingName = localStorage.getItem('ct4_estamparia_pending_store_name') || nomeEmpresaFallback;
  } catch {
    // ignore
  }

  try {
    await flushOfflineQueue(userId);

    const { data: existingTenant, error: tenantErr } = await supabase
      .from('estamparia_tenants')
      .select('id, slug, nome_empresa, whatsapp, insumos_config')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (tenantErr) throw tenantErr;

    let tenantRow = existingTenant;
    if (!tenantRow) {
      const newTenantPayload = {
        user_id: userId,
        slug: `loja-${userId.slice(0, 8)}`,
        nome_empresa: pendingName || 'Minha Estamparia',
        whatsapp: null,
        insumos_config: carregarInsumosConfig(userId),
      };
      const { data: createdTenant, error: createErr } = await supabase
        .from('estamparia_tenants')
        .insert(newTenantPayload)
        .select('id, slug, nome_empresa, whatsapp, insumos_config')
        .single();
      if (createErr || !createdTenant) throw createErr || new Error('Falha ao criar loja');
      tenantRow = createdTenant;
      try {
        localStorage.removeItem('ct4_estamparia_pending_store_name');
      } catch {
        // ignore
      }
    }

    const [pedidosRes, finRes, fornRes] = await Promise.all([
      supabase
        .from('estamparia_pedidos')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('estamparia_financeiro')
        .select('*')
        .order('data_lancamento', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase
        .from('estamparia_fornecedores')
        .select('*')
        .order('preco_ref', { ascending: true }),
    ]);

    if (pedidosRes.error || finRes.error || fornRes.error) {
      throw pedidosRes.error || finRes.error || fornRes.error;
    }

    const pedidosMesclados = (
      (pedidosRes.data || []) as Array<Partial<EstampariaPedido> & { os_meta?: PedidoMetaExt }>
    ).map((p) => ({
      ...buildDefaultMeta(p),
      ...(p.os_meta || {}),
      ...p,
    }) as EstampariaPedido);

    const lancamentos = (finRes.data || []) as EstampariaLancamento[];
    const fornecedores = (fornRes.data || []) as EstampariaFornecedor[];
    const tenant: EstampariaTenant = {
      id: tenantRow.id,
      slug: tenantRow.slug,
      nome_empresa: tenantRow.nome_empresa,
      whatsapp: tenantRow.whatsapp,
    };

    const maxOs = pedidosMesclados.reduce((m, p) => Math.max(m, Number(p.numero_os) || 100), 100);
    writeCache(userId, {
      tenant,
      pedidos: pedidosMesclados,
      lancamentos,
      fornecedores,
      nextOs: maxOs + 1,
    });

    const cloudInsumos = (tenantRow as { insumos_config?: Partial<InsumosConfig> }).insumos_config;
    const mergedInsumos: InsumosConfig | undefined =
      cloudInsumos && Object.keys(cloudInsumos).length > 0
        ? { ...DEFAULT_INSUMOS_CONFIG, ...cloudInsumos }
        : undefined;
    if (mergedInsumos) {
      try {
        localStorage.setItem(getInsumosKey(userId), JSON.stringify(mergedInsumos));
      } catch {
        // ignore
      }
    }

    return {
      tenant,
      pedidos: pedidosMesclados,
      lancamentos,
      fornecedores,
      insumos: mergedInsumos,
      source: 'supabase',
    };
  } catch {
    const local = readCache(userId, pendingName);
    return {
      tenant: local.tenant,
      pedidos: local.pedidos,
      lancamentos: local.lancamentos,
      fornecedores: local.fornecedores,
      source: 'local',
    };
  }
}

export async function criarPedido(
  userId: string,
  tenantId: string,
  payload: Omit<EstampariaPedido, 'id' | 'tenant_id' | 'numero_os' | 'created_at'>,
  lancarSinalNoCaixa: boolean
): Promise<{ pedido: EstampariaPedido; lancamento?: EstampariaLancamento }> {
  const {
    data_pedido,
    tecido,
    gola,
    cores_peca,
    tipo_estampa,
    local_estampa,
    cores_estampa,
    obs_costura,
    costureira,
    itens,
    forma_pagamento,
    checklist_producao,
    custo_malha_unit_estimado,
    custo_estampa_unit_estimado,
    dtf_dimensao_cm,
    origem,
    tracking_token,
    vitrine_arte_ref,
    idempotency_key,
    ...corePayload
  } = payload;

  const generatedToken =
    tracking_token || generateUuid().replace(/-/g, '').slice(0, 24);

  const metaExt: PedidoMetaExt = {
    data_pedido,
    tecido,
    gola,
    cores_peca,
    tipo_estampa,
    local_estampa,
    cores_estampa,
    obs_costura,
    costureira,
    itens,
    forma_pagamento,
    checklist_producao,
    custo_malha_unit_estimado,
    custo_estampa_unit_estimado,
    dtf_dimensao_cm,
    origem: origem || 'crm',
    tracking_token: generatedToken,
    vitrine_arte_ref,
    idempotency_key,
  };

  const nowIso = new Date().toISOString();
  const pedidoId = generateUuid();
  const local = readCache(userId);
  const nextOs = local.nextOs || 101;

  const dbPayload = {
    id: pedidoId,
    tenant_id: tenantId,
    user_id: userId,
    ...corePayload,
    os_meta: metaExt,
    updated_at: nowIso,
  };

  let pedido: EstampariaPedido = {
    ...payload,
    id: pedidoId,
    tenant_id: tenantId,
    numero_os: nextOs,
    created_at: nowIso,
  };

  try {
    const { data, error } = await supabase
      .from('estamparia_pedidos')
      .insert(dbPayload)
      .select()
      .single();
    if (error || !data) throw error || new Error('Insert failed');
    pedido = { ...data, ...metaExt } as EstampariaPedido;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'upsert_pedido',
      payload: dbPayload,
      updated_at: nowIso,
    });
  }

  local.pedidos.unshift(pedido);
  local.nextOs = Math.max(nextOs + 1, (pedido.numero_os || nextOs) + 1);

  let lancamento: EstampariaLancamento | undefined;
  if (lancarSinalNoCaixa && payload.valor_pago > 0) {
    const finId = generateUuid();
    const finPayload = {
      id: finId,
      tenant_id: tenantId,
      user_id: userId,
      pedido_id: pedido.id,
      tipo: 'entrada' as const,
      categoria: 'Venda Pedido' as const,
      descricao: `Sinal OS #${pedido.numero_os} — ${pedido.cliente_nome} (${forma_pagamento})`,
      valor: payload.valor_pago,
      data_lancamento: nowIso.slice(0, 10),
      updated_at: nowIso,
    };

    lancamento = {
      ...finPayload,
      created_at: nowIso,
    };

    try {
      const { data: finData, error: finErr } = await supabase
        .from('estamparia_financeiro')
        .insert(finPayload)
        .select()
        .single();
      if (finErr || !finData) throw finErr || new Error('Insert fin failed');
      lancamento = finData as EstampariaLancamento;
    } catch {
      enqueueOp(userId, {
        id: generateUuid(),
        type: 'upsert_lancamento',
        payload: finPayload,
        updated_at: nowIso,
      });
    }

    local.lancamentos.unshift(lancamento);
  }

  writeCache(userId, local);
  return { pedido, lancamento };
}

export async function avancarStatusPedido(
  userId: string,
  pedidoId: string,
  novoStatus: StatusPedido
): Promise<void> {
  const nowIso = new Date().toISOString();
  const local = readCache(userId);
  local.pedidos = local.pedidos.map((p) =>
    p.id === pedidoId ? { ...p, status: novoStatus } : p
  );
  writeCache(userId, local);

  try {
    const { error } = await supabase
      .from('estamparia_pedidos')
      .update({ status: novoStatus, updated_at: nowIso })
      .eq('id', pedidoId);
    if (error) throw error;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'update_pedido',
      pedidoId,
      patch: { status: novoStatus },
      updated_at: nowIso,
    });
  }
}

export async function atualizarChecklistPedido(
  userId: string,
  pedidoId: string,
  checklist: ChecklistProducao
): Promise<void> {
  const nowIso = new Date().toISOString();
  const local = readCache(userId);
  let updatedMeta: PedidoMetaExt | null = null;
  local.pedidos = local.pedidos.map((p) => {
    if (p.id === pedidoId) {
      const updated = { ...p, checklist_producao: checklist };
      updatedMeta = extractMetaExt(updated);
      return updated;
    }
    return p;
  });
  writeCache(userId, local);

  if (!updatedMeta) return;
  try {
    const { error } = await supabase
      .from('estamparia_pedidos')
      .update({ os_meta: updatedMeta, updated_at: nowIso })
      .eq('id', pedidoId);
    if (error) throw error;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'update_pedido',
      pedidoId,
      patch: { os_meta: updatedMeta },
      updated_at: nowIso,
    });
  }
}

export async function quitarSaldoPedido(
  userId: string,
  tenantId: string,
  pedido: EstampariaPedido
): Promise<EstampariaLancamento | null> {
  const saldoRestante = Math.max(0, Number(pedido.valor_venda_total) - Number(pedido.valor_pago));
  if (saldoRestante <= 0) return null;

  const nowIso = new Date().toISOString();
  const local = readCache(userId);
  local.pedidos = local.pedidos.map((p) =>
    p.id === pedido.id ? { ...p, valor_pago: p.valor_venda_total } : p
  );

  try {
    const { error } = await supabase
      .from('estamparia_pedidos')
      .update({ valor_pago: pedido.valor_venda_total, updated_at: nowIso })
      .eq('id', pedido.id);
    if (error) throw error;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'update_pedido',
      pedidoId: pedido.id,
      patch: { valor_pago: pedido.valor_venda_total },
      updated_at: nowIso,
    });
  }

  const finId = generateUuid();
  const finPayload = {
    id: finId,
    tenant_id: tenantId,
    user_id: userId,
    pedido_id: pedido.id,
    tipo: 'entrada' as const,
    categoria: 'Venda Pedido' as const,
    descricao: `Quitação OS #${pedido.numero_os} — ${pedido.cliente_nome}`,
    valor: saldoRestante,
    data_lancamento: nowIso.slice(0, 10),
    updated_at: nowIso,
  };

  let lancamento: EstampariaLancamento = { ...finPayload, created_at: nowIso };
  try {
    const { data: finData, error: finErr } = await supabase
      .from('estamparia_financeiro')
      .insert(finPayload)
      .select()
      .single();
    if (finErr || !finData) throw finErr || new Error('Insert fin failed');
    lancamento = finData as EstampariaLancamento;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'upsert_lancamento',
      payload: finPayload,
      updated_at: nowIso,
    });
  }

  local.lancamentos.unshift(lancamento);
  writeCache(userId, local);
  return lancamento;
}

export async function criarLancamentoFinanceiro(
  userId: string,
  tenantId: string,
  payload: Omit<EstampariaLancamento, 'id' | 'tenant_id' | 'created_at'>
): Promise<EstampariaLancamento> {
  const nowIso = new Date().toISOString();
  const finId = generateUuid();
  const finPayload = {
    id: finId,
    tenant_id: tenantId,
    user_id: userId,
    ...payload,
    updated_at: nowIso,
  };

  let novo: EstampariaLancamento = { ...finPayload, created_at: nowIso };
  try {
    const { data, error } = await supabase
      .from('estamparia_financeiro')
      .insert(finPayload)
      .select()
      .single();
    if (error || !data) throw error || new Error('Insert fin failed');
    novo = data as EstampariaLancamento;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'upsert_lancamento',
      payload: finPayload,
      updated_at: nowIso,
    });
  }

  const local = readCache(userId);
  local.lancamentos.unshift(novo);
  writeCache(userId, local);
  return novo;
}

export async function excluirLancamentoFinanceiro(
  userId: string,
  lancamentoId: string
): Promise<void> {
  const nowIso = new Date().toISOString();
  const local = readCache(userId);
  local.lancamentos = local.lancamentos.filter((l) => l.id !== lancamentoId);
  writeCache(userId, local);

  try {
    const { error } = await supabase
      .from('estamparia_financeiro')
      .delete()
      .eq('id', lancamentoId);
    if (error) throw error;
  } catch {
    enqueueOp(userId, {
      id: generateUuid(),
      type: 'delete_lancamento',
      lancamentoId,
      updated_at: nowIso,
    });
  }
}

// ---------------------------------------------------------------------------
// Exportação CSV & Backup JSON
// ---------------------------------------------------------------------------

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportarPedidosCSV(pedidos: EstampariaPedido[]): void {
  const header = [
    'OS',
    'Cliente',
    'WhatsApp',
    'Status',
    'Data Pedido',
    'Data Entrega',
    'Tipo Estampa',
    'Venda Total (R$)',
    'Valor Pago (R$)',
    'Falta Pagar (R$)',
  ];
  const escapeCsv = (val: unknown) => {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  };
  const rows = pedidos.map((p) => {
    const falta = Math.max(0, Number(p.valor_venda_total) - Number(p.valor_pago));
    return [
      p.numero_os,
      p.cliente_nome,
      p.cliente_whatsapp || '',
      p.status,
      p.data_pedido || '',
      p.data_entrega || '',
      p.tipo_estampa || '',
      Number(p.valor_venda_total).toFixed(2),
      Number(p.valor_pago).toFixed(2),
      falta.toFixed(2),
    ]
      .map(escapeCsv)
      .join(';');
  });
  const csv = '\uFEFF' + [header.map(escapeCsv).join(';'), ...rows].join('\n');
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerDownload(`estamparia-pedidos-${dateTag}.csv`, csv, 'text/csv;charset=utf-8;');
}

export function exportarBackupJSON(dados: {
  tenant: EstampariaTenant;
  pedidos: EstampariaPedido[];
  lancamentos: EstampariaLancamento[];
  fornecedores: EstampariaFornecedor[];
  insumos: InsumosConfig;
}): void {
  const payload = {
    exported_at: new Date().toISOString(),
    ...dados,
  };
  const dateTag = new Date().toISOString().slice(0, 10);
  triggerDownload(
    `estamparia-backup-${dateTag}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8;'
  );
}
