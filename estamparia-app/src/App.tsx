import { useCallback, useEffect, useState } from 'react';
import { Calculator, ClipboardList, Wallet } from 'lucide-react';
import { TabCalculadora } from './components/TabCalculadora';
import { TabFinancas } from './components/TabFinancas';
import { TabPedidos } from './components/TabPedidos';
import {
  avancarStatusPedido,
  carregarDadosEstamparia,
  criarLancamentoFinanceiro,
  criarPedido,
  excluirLancamentoFinanceiro,
  quitarSaldoPedido,
  resolveEstampariaSlug,
} from './services/estampariaStore';
import type {
  BrindeItem,
  CategoriaFinanceira,
  EstampariaFornecedor,
  EstampariaLancamento,
  EstampariaPedido,
  EstampariaTenant,
  GradeCamisetas,
  StatusPedido,
} from './types/estamparia';

type AbaAtiva = 'calculadora' | 'pedidos' | 'financas';

export function App() {
  const [slug] = useState<string>(() => resolveEstampariaSlug());
  const [aba, setAba] = useState<AbaAtiva>('calculadora');
  const [carregando, setCarregando] = useState<boolean>(true);
  const [source, setSource] = useState<'supabase' | 'local'>('local');

  const [tenant, setTenant] = useState<EstampariaTenant>({
    id: `local-tenant-${slug}`,
    slug,
    nome_empresa: slug === 'faro' ? 'Estamparia Faro' : `Estamparia ${slug}`,
    whatsapp: null,
  });
  const [pedidos, setPedidos] = useState<EstampariaPedido[]>([]);
  const [lancamentos, setLancamentos] = useState<EstampariaLancamento[]>([]);
  const [fornecedores, setFornecedores] = useState<EstampariaFornecedor[]>([]);

  const recarregar = useCallback(async () => {
    setCarregando(true);
    try {
      const dados = await carregarDadosEstamparia(slug);
      setTenant(dados.tenant);
      setPedidos(dados.pedidos);
      setLancamentos(dados.lancamentos);
      setFornecedores(dados.fornecedores);
      setSource(dados.source);
    } finally {
      setCarregando(false);
    }
  }, [slug]);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  const handleSalvarPedido = async (params: {
    cliente_nome: string;
    cliente_whatsapp: string | null;
    status: StatusPedido;
    data_entrega: string | null;
    grade: GradeCamisetas;
    brindes: Omit<BrindeItem, 'id'>[];
    custo_malha_kg: number;
    rendimento_kg: number;
    custo_producao_total: number;
    valor_venda_total: number;
    valor_pago: number;
    lancarSinal: boolean;
  }) => {
    const { lancarSinal, ...payload } = params;
    const { pedido, lancamento } = await criarPedido(
      slug,
      tenant.id,
      source,
      payload,
      lancarSinal
    );
    setPedidos((prev) => [pedido, ...prev]);
    if (lancamento) {
      setLancamentos((prev) => [lancamento, ...prev]);
    }
  };

  const handleAvancarEtapa = async (
    pedido: EstampariaPedido,
    proximoStatus: StatusPedido
  ) => {
    await avancarStatusPedido(slug, source, pedido.id, proximoStatus);
    setPedidos((prev) =>
      prev.map((p) => (p.id === pedido.id ? { ...p, status: proximoStatus } : p))
    );
  };

  const handleQuitarSaldo = async (pedido: EstampariaPedido) => {
    const novoLancamento = await quitarSaldoPedido(slug, tenant.id, source, pedido);
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === pedido.id ? { ...p, valor_pago: p.valor_venda_total } : p
      )
    );
    if (novoLancamento) {
      setLancamentos((prev) => [novoLancamento, ...prev]);
    }
  };

  const handleCriarGasto = async (payload: {
    tipo: 'saida';
    categoria: CategoriaFinanceira;
    descricao: string;
    valor: number;
    data_lancamento: string;
    pedido_id: null;
  }) => {
    const novo = await criarLancamentoFinanceiro(slug, tenant.id, source, payload);
    setLancamentos((prev) => [novo, ...prev]);
  };

  const handleExcluirLancamento = async (id: string) => {
    await excluirLancamentoFinanceiro(slug, source, id);
    setLancamentos((prev) => prev.filter((l) => l.id !== id));
  };

  const pedidosEmAberto = pedidos.filter((p) => p.status !== 'entregue').length;

  return (
    <div className="min-h-screen bg-[#080c16] text-slate-100 flex flex-col">
      {/* CABEÇALHO LIMPO */}
      <header className="sticky top-0 z-30 bg-[#080c16]/90 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-lg mx-auto px-4 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#38bdf8]">
              CT4 Estamparia
            </p>
            <h1 className="text-lg font-extrabold text-white leading-tight">
              {tenant.nome_empresa}
            </h1>
          </div>
          <span
            title={source === 'supabase' ? 'Conectado ao Supabase' : 'Modo Local'}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] border border-slate-800 px-2.5 py-1 text-[11px] font-medium text-slate-300"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                source === 'supabase' ? 'bg-[#10b981]' : 'bg-[#0284c7]'
              }`}
            />
            {source === 'supabase' ? 'Online' : 'Local'}
          </span>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24">
        {carregando ? (
          <div className="space-y-3 pt-4">
            <div className="h-36 rounded-2xl bg-[#0f172a] animate-pulse" />
            <div className="h-28 rounded-2xl bg-[#0f172a] animate-pulse" />
            <div className="h-44 rounded-2xl bg-[#0f172a] animate-pulse" />
          </div>
        ) : aba === 'calculadora' ? (
          <TabCalculadora
            nomeEmpresa={tenant.nome_empresa}
            onSalvarPedido={handleSalvarPedido}
          />
        ) : aba === 'pedidos' ? (
          <TabPedidos
            pedidos={pedidos}
            onAvancarEtapa={handleAvancarEtapa}
            onQuitarSaldo={handleQuitarSaldo}
          />
        ) : (
          <TabFinancas
            lancamentos={lancamentos}
            fornecedores={fornecedores}
            onCriarGasto={handleCriarGasto}
            onExcluirLancamento={handleExcluirLancamento}
          />
        )}
      </main>

      {/* NAVEGAÇÃO INFERIOR (3 ABAS MOBILE-FIRST) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-[#0f172a]/95 backdrop-blur-md border-t border-slate-800">
        <div className="max-w-lg mx-auto grid grid-cols-3">
          <button
            type="button"
            onClick={() => setAba('calculadora')}
            className={`py-3 flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
              aba === 'calculadora' ? 'text-[#38bdf8]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calculator className="w-5 h-5" />
            <span>Calculadora</span>
          </button>

          <button
            type="button"
            onClick={() => setAba('pedidos')}
            className={`py-3 flex flex-col items-center gap-1 text-[11px] font-semibold transition relative ${
              aba === 'pedidos' ? 'text-[#38bdf8]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <ClipboardList className="w-5 h-5" />
              {pedidosEmAberto > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#0284c7] text-[10px] font-bold text-white flex items-center justify-center">
                  {pedidosEmAberto}
                </span>
              )}
            </div>
            <span>Pedidos</span>
          </button>

          <button
            type="button"
            onClick={() => setAba('financas')}
            className={`py-3 flex flex-col items-center gap-1 text-[11px] font-semibold transition ${
              aba === 'financas' ? 'text-[#38bdf8]' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>Finanças</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
