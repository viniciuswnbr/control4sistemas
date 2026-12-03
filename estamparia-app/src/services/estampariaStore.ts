import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  EstampariaFornecedor,
  EstampariaLancamento,
  EstampariaPedido,
  EstampariaTenant,
  StatusPedido,
} from '../types/estamparia';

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
        data_entrega: formatDateOffset(5),
        grade: { P: 4, M: 8, G: 8, GG: 3, G1: 2 },
        brindes: [
          { nome: 'Caneca Porcelana 325ml', qtd: 10, preco_unit: 28, custo_unit: 8.2 },
        ],
        custo_malha_kg: 43.09,
        rendimento_kg: 4.5,
        custo_producao_total: 542.85,
        valor_venda_total: 900,
        valor_pago: 450,
        created_at: new Date().toISOString(),
      },
      {
        id: pedido2Id,
        tenant_id: tenantId,
        numero_os: 102,
        cliente_nome: 'CrossFit Taubaté',
        cliente_whatsapp: '5512977445566',
        status: 'pronto',
        data_entrega: formatDateOffset(1),
        grade: { P: 2, M: 6, G: 6, GG: 4, G1: 0 },
        brindes: [],
        custo_malha_kg: 43.09,
        rendimento_kg: 4.5,
        custo_producao_total: 310.4,
        valor_venda_total: 630,
        valor_pago: 315,
        created_at: new Date().toISOString(),
      },
    ],
    lancamentos: [
      {
        id: 'seed-fin-1',
        tenant_id: tenantId,
        pedido_id: null,
        tipo: 'saida',
        categoria: 'Malha / Tecido',
        descricao: 'Rolo 15kg PV Brás',
        valor: 646.35,
        data_lancamento: formatDateOffset(-3),
        created_at: new Date().toISOString(),
      },
      {
        id: 'seed-fin-2',
        tenant_id: tenantId,
        pedido_id: null,
        tipo: 'saida',
        categoria: 'Canecas / Brindes',
        descricao: 'Caixa 36 Canecas Resinadas',
        valor: 295.2,
        data_lancamento: formatDateOffset(-2),
        created_at: new Date().toISOString(),
      },
      {
        id: 'seed-fin-3',
        tenant_id: tenantId,
        pedido_id: pedido1Id,
        tipo: 'entrada',
        categoria: 'Venda Pedido',
        descricao: 'Sinal 50% Atlética Engenharia Vale',
        valor: 450,
        data_lancamento: formatDateOffset(-1),
        created_at: new Date().toISOString(),
      },
    ],
    fornecedores: [
      {
        id: 'seed-forn-1',
        tenant_id: tenantId,
        nome: 'Malharia Brás Sul',
        categoria: 'Malha Rolo',
        contato_whatsapp: '5511988881111',
        preco_ref: 43.09,
        unidade: 'kg',
        nota_qualidade: 5,
        observacao_curta: 'PV 67/33 anti-pilling, rolo 15kg',
      },
      {
        id: 'seed-forn-2',
        tenant_id: tenantId,
        nome: 'ImportaBrindes SP',
        categoria: 'Brindes',
        contato_whatsapp: '5511977772222',
        preco_ref: 8.2,
        unidade: 'un',
        nota_qualidade: 4,
        observacao_curta: 'Caixa fechada 36 canecas AAA',
      },
    ],
    nextOs: 103,
  };
}

function getStorageKey(slug: string): string {
  return `ct4_estamparia_v1:${slug}`;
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

    return {
      tenant: tenantData as EstampariaTenant,
      pedidos: (pedidosRes.data || []) as EstampariaPedido[],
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
  if (source === 'supabase') {
    const client = createTenantClient(slug);
    const { data, error } = await client
      .from('estamparia_pedidos')
      .insert({ ...payload, tenant_id: tenantId })
      .select()
      .single();

    if (!error && data) {
      const pedido = data as EstampariaPedido;
      let lancamento: EstampariaLancamento | undefined;
      if (lancarSinalNoCaixa && payload.valor_pago > 0) {
        const { data: finData } = await client
          .from('estamparia_financeiro')
          .insert({
            tenant_id: tenantId,
            pedido_id: pedido.id,
            tipo: 'entrada',
            categoria: 'Venda Pedido',
            descricao: `Sinal OS #${pedido.numero_os} — ${pedido.cliente_nome}`,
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
      descricao: `Sinal OS #${pedido.numero_os} — ${pedido.cliente_nome}`,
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
