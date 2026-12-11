import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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

function createTenantClient(slug: string): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: {
        'x-tenant-slug': slug,
      },
    },
  });
}

function formatDateOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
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
>;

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

function buildSeedSnapshot(slug: string): LocalSnapshot {
  const tenantId = `local-tenant-${slug}`;
  const nomeEmpresa =
    slug === 'faro'
      ? 'Estamparia Faro'
      : `Estamparia ${slug.charAt(0).toUpperCase() + slug.slice(1)}`;

  const pedido1Id = 'seed-pedido-101';
  const pedido2Id = 'seed-pedido-102';

  return {
    tenant: {
      id: tenantId,
      slug,
      nome_empresa: nomeEmpresa,
      whatsapp: '5512999990000',
    },
    pedidos: [
      {
        id: pedido1Id,
        tenant_id: tenantId,
        numero_os: 101,
        cliente_nome: 'Atlética Engenharia Vale',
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
        cores_peca: {
          corpo: 'Azul Marinho',
          manga: 'Branca',
          gola: 'Branca c/ friso Marinho',
        },
        tipo_estampa: 'DTF',
        local_estampa: 'Frente e Costa',
        cores_estampa: ['Dourado', 'Branco', 'Azul Celeste'],
        obs_costura: 'Gola V mais fechada (padrão atletica) e aumentar 2 dedos no comprimento da barra.',
        costureira: 'Dona Sônia',
        itens: [
          criarItemCatalogo({
            id: 'seed-item-1',
            categoria: 'vestuario_adulto',
            modelo: 'Camiseta',
            grade_tamanhos: { P: 1, M: 2, G: 2, G2: 1 },
            valor_unitario: 42.0,
          }),
          criarItemCatalogo({
            id: 'seed-item-2',
            categoria: 'vestuario_infantil',
            modelo: 'Camiseta',
            grade_tamanhos: { '06': 2, '08': 3, '10': 2 },
            valor_unitario: 38.0,
          }),
          criarItemCatalogo({
            id: 'seed-item-3',
            categoria: 'moletom',
            modelo: 'Moletom com Capuz e Bolso Canguru',
            grade_tamanhos: { '12': 1, G2: 1 },
            valor_unitario: 95.0,
          }),
          criarItemCatalogo({
            id: 'seed-item-4',
            categoria: 'brindes_grafica',
            modelo: 'Caneca',
            especificacao: 'Porcelana 325ml',
            quantidade: 10,
            valor_unitario: 28.0,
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
        custo_malha_unit_estimado: 14.0,
        custo_estampa_unit_estimado: 6.98,
        dtf_dimensao_cm: { largura: 21, altura: 30, presetLabel: 'Frente A4 (21x30cm)' },
      },
      {
        id: pedido2Id,
        tenant_id: tenantId,
        numero_os: 102,
        cliente_nome: 'CrossFit Taubaté Box',
        cliente_whatsapp: '5512977445566',
        status: 'pronto',
        data_pedido: formatDateOffset(-5),
        data_entrega: formatDateOffset(1),
        grade: { P: 3, M: 7, G: 6, GG: 4, G1: 0 },
        brindes: [],
        custo_malha_kg: 43.09,
        rendimento_kg: 4.5,
        custo_producao_total: 420.0,
        valor_venda_total: 960.0,
        valor_pago: 480.0,
        created_at: new Date().toISOString(),
        tecido: 'Dry',
        gola: 'Careca',
        cores_peca: {
          corpo: 'Preto Grafite',
          manga: 'Preto Grafite',
          gola: 'Preto Grafite',
        },
        tipo_estampa: 'Silkscreen',
        local_estampa: 'Frente',
        cores_estampa: ['Laranja Neon', 'Branco'],
        obs_costura: 'Manga corte reto tradicional. Conferir costura reforçada no ombro.',
        costureira: 'Dona Maria',
        itens: [
          criarItemCatalogo({
            id: 'seed-item-5',
            categoria: 'vestuario_adulto',
            modelo: 'Regata',
            grade_tamanhos: { P: 3, M: 7, G: 6, GG: 4 },
            valor_unitario: 42.0,
          }),
          criarItemCatalogo({
            id: 'seed-item-6',
            categoria: 'brindes_grafica',
            modelo: 'Banner',
            especificacao: 'Lona 90x120cm',
            quantidade: 1,
            valor_unitario: 120.0,
          }),
        ],
        forma_pagamento: 'Cartão',
        checklist_producao: {
          tecido: true,
          arte: true,
          costureira: true,
          estampa: true,
          embalada: false,
        },
        custo_malha_unit_estimado: 14.0,
        custo_estampa_unit_estimado: 4.5,
        dtf_dimensao_cm: null,
      },
    ],
    lancamentos: [
      {
        id: 'seed-fin-1',
        tenant_id: tenantId,
        pedido_id: null,
        tipo: 'saida',
        categoria: 'Malha / Tecido',
        descricao: 'Rolo 15kg PV + Dry Brás',
        valor: 646.35,
        data_lancamento: formatDateOffset(-4),
        created_at: new Date().toISOString(),
      },
      {
        id: 'seed-fin-2',
        tenant_id: tenantId,
        pedido_id: null,
        tipo: 'saida',
        categoria: 'Tinta / DTF / Insumos',
        descricao: 'Rolo DTF 57cm x 5m',
        valor: 225.0,
        data_lancamento: formatDateOffset(-3),
        created_at: new Date().toISOString(),
      },
      {
        id: 'seed-fin-3',
        tenant_id: tenantId,
        pedido_id: pedido1Id,
        tipo: 'entrada',
        categoria: 'Venda Pedido',
        descricao: 'Sinal OS #101 — Atlética Engenharia Vale',
        valor: 494.0,
        data_lancamento: formatDateOffset(-2),
        created_at: new Date().toISOString(),
      },
      {
        id: 'seed-fin-4',
        tenant_id: tenantId,
        pedido_id: pedido2Id,
        tipo: 'entrada',
        categoria: 'Venda Pedido',
        descricao: 'Sinal OS #102 — CrossFit Taubaté Box',
        valor: 480.0,
        data_lancamento: formatDateOffset(-5),
        created_at: new Date().toISOString(),
      },
    ],
    fornecedores: [
      {
        id: 'seed-forn-1',
        tenant_id: tenantId,
        nome: 'Malharia Brás Sul',
        categoria: 'Camiseta Lisa',
        contato_whatsapp: '5511988881111',
        preco_ref: 14.0,
        unidade: 'un',
        nota_qualidade: 5,
        observacao_curta: 'Camiseta lisa PV / 30.1 pronta entrega',
      },
      {
        id: 'seed-forn-2',
        tenant_id: tenantId,
        nome: 'DTF Express SP',
        categoria: 'DTF / Insumos',
        contato_whatsapp: '5511977772222',
        preco_ref: 45.0,
        unidade: 'm',
        nota_qualidade: 5,
        observacao_curta: 'Rolo DTF 57cm alta cobertura, corte 1cm',
      },
    ],
    nextOs: 103,
  };
}

function getStorageKey(slug: string): string {
  return `ct4_estamparia_v2:${slug}`;
}

function getInsumosKey(slug: string): string {
  return `ct4_estamparia_insumos_v1:${slug}`;
}

function getOsMetaKey(slug: string): string {
  return `ct4_estamparia_os_meta_v1:${slug}`;
}

export function carregarInsumosConfig(slug: string): InsumosConfig {
  try {
    const raw = localStorage.getItem(getInsumosKey(slug));
    if (raw) {
      return { ...DEFAULT_INSUMOS_CONFIG, ...(JSON.parse(raw) as Partial<InsumosConfig>) };
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_INSUMOS_CONFIG };
}

export function salvarInsumosConfig(slug: string, config: InsumosConfig): void {
  try {
    localStorage.setItem(getInsumosKey(slug), JSON.stringify(config));
  } catch {
    // ignore
  }
}

function readOsMetaMap(slug: string): Record<string, PedidoMetaExt> {
  try {
    const raw = localStorage.getItem(getOsMetaKey(slug));
    if (raw) return JSON.parse(raw) as Record<string, PedidoMetaExt>;
  } catch {
    // ignore
  }
  return {};
}

function writeOsMeta(slug: string, pedidoId: string, meta: PedidoMetaExt): void {
  const map = readOsMetaMap(slug);
  map[pedidoId] = meta;
  try {
    localStorage.setItem(getOsMetaKey(slug), JSON.stringify(map));
  } catch {
    // ignore
  }
}

function readLocal(slug: string): LocalSnapshot {
  const key = getStorageKey(slug);
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as LocalSnapshot;
    }
  } catch {
    // ignore storage errors
  }
  const seed = buildSeedSnapshot(slug);
  writeLocal(slug, seed);
  return seed;
}

function writeLocal(slug: string, snapshot: LocalSnapshot): void {
  try {
    localStorage.setItem(getStorageKey(slug), JSON.stringify(snapshot));
  } catch {
    // ignore storage quota errors
  }
}

export interface EstampariaDataBundle {
  tenant: EstampariaTenant;
  pedidos: EstampariaPedido[];
  lancamentos: EstampariaLancamento[];
  fornecedores: EstampariaFornecedor[];
  source: 'supabase' | 'local';
}

export async function carregarDadosEstamparia(slug: string): Promise<EstampariaDataBundle> {
  const client = createTenantClient(slug);
  try {
    const { data: tenantData, error: tenantErr } = await client
      .from('estamparia_tenants')
      .select('id, slug, nome_empresa, whatsapp')
      .eq('slug', slug)
      .maybeSingle();

    if (tenantErr || !tenantData) {
      throw tenantErr || new Error('Tenant not found');
    }

    const [pedidosRes, finRes, fornRes] = await Promise.all([
      client
        .from('estamparia_pedidos')
        .select('*')
        .eq('tenant_id', tenantData.id)
        .order('created_at', { ascending: false }),
      client
        .from('estamparia_financeiro')
        .select('*')
        .eq('tenant_id', tenantData.id)
        .order('data_lancamento', { ascending: false })
        .order('created_at', { ascending: false }),
      client
        .from('estamparia_fornecedores')
        .select('*')
        .eq('tenant_id', tenantData.id)
        .order('preco_ref', { ascending: true }),
    ]);

    if (pedidosRes.error || finRes.error || fornRes.error) {
      throw pedidosRes.error || finRes.error || fornRes.error;
    }

    const metaMap = readOsMetaMap(slug);
    const pedidosMesclados = ((pedidosRes.data || []) as Partial<EstampariaPedido>[]).map(
      (p) => {
        const meta = (p.id && metaMap[p.id]) || buildDefaultMeta(p);
        return {
          ...meta,
          ...p,
        } as EstampariaPedido;
      }
    );

    return {
      tenant: tenantData as EstampariaTenant,
      pedidos: pedidosMesclados,
      lancamentos: (finRes.data || []) as EstampariaLancamento[],
      fornecedores: (fornRes.data || []) as EstampariaFornecedor[],
      source: 'supabase',
    };
  } catch {
    const local = readLocal(slug);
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
  slug: string,
  tenantId: string,
  source: 'supabase' | 'local',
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
    ...corePayload
  } = payload;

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
  };

  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { data, error } = await client
      .from('estamparia_pedidos')
      .insert({ ...corePayload, tenant_id: tenantId })
      .select()
      .single();

    if (!error && data) {
      const pedido = { ...data, ...metaExt } as EstampariaPedido;
      writeOsMeta(slug, pedido.id, metaExt);
      let lancamento: EstampariaLancamento | undefined;
      if (lancarSinalNoCaixa && payload.valor_pago > 0) {
        const { data: finData } = await client
          .from('estamparia_financeiro')
          .insert({
            tenant_id: tenantId,
            pedido_id: pedido.id,
            tipo: 'entrada',
            categoria: 'Venda Pedido',
            descricao: `Sinal OS #${pedido.numero_os} — ${pedido.cliente_nome} (${forma_pagamento})`,
            valor: payload.valor_pago,
            data_lancamento: new Date().toISOString().slice(0, 10),
          })
          .select()
          .single();
        if (finData) lancamento = finData as EstampariaLancamento;
      }
      return { pedido, lancamento };
    }
  }

  const local = readLocal(slug);
  const pedido: EstampariaPedido = {
    ...payload,
    id: crypto.randomUUID ? crypto.randomUUID() : `ped-${Date.now()}`,
    tenant_id: tenantId,
    numero_os: local.nextOs++,
    created_at: new Date().toISOString(),
  };
  local.pedidos.unshift(pedido);

  let lancamento: EstampariaLancamento | undefined;
  if (lancarSinalNoCaixa && payload.valor_pago > 0) {
    lancamento = {
      id: crypto.randomUUID ? crypto.randomUUID() : `fin-${Date.now()}`,
      tenant_id: tenantId,
      pedido_id: pedido.id,
      tipo: 'entrada',
      categoria: 'Venda Pedido',
      descricao: `Sinal OS #${pedido.numero_os} — ${pedido.cliente_nome} (${forma_pagamento})`,
      valor: payload.valor_pago,
      data_lancamento: new Date().toISOString().slice(0, 10),
      created_at: new Date().toISOString(),
    };
    local.lancamentos.unshift(lancamento);
  }
  writeLocal(slug, local);
  return { pedido, lancamento };
}

export async function avancarStatusPedido(
  slug: string,
  source: 'supabase' | 'local',
  pedidoId: string,
  novoStatus: StatusPedido
): Promise<void> {
  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { error } = await client
      .from('estamparia_pedidos')
      .update({ status: novoStatus })
      .eq('id', pedidoId);
    if (!error) return;
  }

  const local = readLocal(slug);
  local.pedidos = local.pedidos.map((p) =>
    p.id === pedidoId ? { ...p, status: novoStatus } : p
  );
  writeLocal(slug, local);
}

export async function atualizarChecklistPedido(
  slug: string,
  source: 'supabase' | 'local',
  pedidoId: string,
  checklist: ChecklistProducao
): Promise<void> {
  if (source === 'supabase') {
    const map = readOsMetaMap(slug);
    if (map[pedidoId]) {
      map[pedidoId] = { ...map[pedidoId], checklist_producao: checklist };
      writeOsMeta(slug, pedidoId, map[pedidoId]);
    }
    return;
  }

  const local = readLocal(slug);
  local.pedidos = local.pedidos.map((p) =>
    p.id === pedidoId ? { ...p, checklist_producao: checklist } : p
  );
  writeLocal(slug, local);
}

export async function quitarSaldoPedido(
  slug: string,
  tenantId: string,
  source: 'supabase' | 'local',
  pedido: EstampariaPedido
): Promise<EstampariaLancamento | null> {
  const saldoRestante = Math.max(0, Number(pedido.valor_venda_total) - Number(pedido.valor_pago));
  if (saldoRestante <= 0) return null;

  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { error: upErr } = await client
      .from('estamparia_pedidos')
      .update({ valor_pago: pedido.valor_venda_total })
      .eq('id', pedido.id);

    if (!upErr) {
      const { data: finData } = await client
        .from('estamparia_financeiro')
        .insert({
          tenant_id: tenantId,
          pedido_id: pedido.id,
          tipo: 'entrada',
          categoria: 'Venda Pedido',
          descricao: `Quitação OS #${pedido.numero_os} — ${pedido.cliente_nome}`,
          valor: saldoRestante,
          data_lancamento: new Date().toISOString().slice(0, 10),
        })
        .select()
        .single();
      return (finData as EstampariaLancamento) || null;
    }
  }

  const local = readLocal(slug);
  local.pedidos = local.pedidos.map((p) =>
    p.id === pedido.id ? { ...p, valor_pago: p.valor_venda_total } : p
  );
  const lancamento: EstampariaLancamento = {
    id: crypto.randomUUID ? crypto.randomUUID() : `fin-${Date.now()}`,
    tenant_id: tenantId,
    pedido_id: pedido.id,
    tipo: 'entrada',
    categoria: 'Venda Pedido',
    descricao: `Quitação OS #${pedido.numero_os} — ${pedido.cliente_nome}`,
    valor: saldoRestante,
    data_lancamento: new Date().toISOString().slice(0, 10),
    created_at: new Date().toISOString(),
  };
  local.lancamentos.unshift(lancamento);
  writeLocal(slug, local);
  return lancamento;
}

export async function criarLancamentoFinanceiro(
  slug: string,
  tenantId: string,
  source: 'supabase' | 'local',
  payload: Omit<EstampariaLancamento, 'id' | 'tenant_id' | 'created_at'>
): Promise<EstampariaLancamento> {
  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { data, error } = await client
      .from('estamparia_financeiro')
      .insert({ ...payload, tenant_id: tenantId })
      .select()
      .single();
    if (!error && data) return data as EstampariaLancamento;
  }

  const local = readLocal(slug);
  const novo: EstampariaLancamento = {
    ...payload,
    id: crypto.randomUUID ? crypto.randomUUID() : `fin-${Date.now()}`,
    tenant_id: tenantId,
    created_at: new Date().toISOString(),
  };
  local.lancamentos.unshift(novo);
  writeLocal(slug, local);
  return novo;
}

export async function excluirLancamentoFinanceiro(
  slug: string,
  source: 'supabase' | 'local',
  lancamentoId: string
): Promise<void> {
  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { error } = await client
      .from('estamparia_financeiro')
      .delete()
      .eq('id', lancamentoId);
    if (!error) return;
  }

  const local = readLocal(slug);
  local.lancamentos = local.lancamentos.filter((l) => l.id !== lancamentoId);
  writeLocal(slug, local);
}
