import { useCallback, useEffect, useMemo, useState } from 'react';
import { ClipboardList, FilePlus2, Ruler, Wallet } from 'lucide-react';
import { ModalSaidaOS } from './components/ModalSaidaOS';
import { TabFinancas } from './components/TabFinancas';
import { TabInsumosDTF } from './components/TabInsumosDTF';
import { TabOrdemServico } from './components/TabOrdemServico';
import { TabPedidos } from './components/TabPedidos';
import {
  atualizarChecklistPedido,
  avancarStatusPedido,
  carregarDadosEstamparia,
  carregarInsumosConfig,
  criarLancamentoFinanceiro,
  criarPedido,
  excluirLancamentoFinanceiro,
  quitarSaldoPedido,
  resolveEstampariaSlug,
  salvarInsumosConfig,
} from './services/estampariaStore';
import type {
  CategoriaFinanceira,
  ChecklistProducao,
  EstampariaFornecedor,
  EstampariaLancamento,
  EstampariaPedido,
  EstampariaTenant,
  InsumosConfig,
  StatusPedido,
} from './types/estamparia';

type AbaAtiva = 'os' | 'pedidos' | 'insumos' | 'financas';

export function App() {
  const [slug] = useState<string>(() => resolveEstampariaSlug());
  const [aba, setAba] = useState<AbaAtiva>('os');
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
  const [insumos, setInsumos] = useState<InsumosConfig>(() =>
    carregarInsumosConfig(resolveEstampariaSlug())
  );

  const [dtfExterno, setDtfExterno] = useState<{
    largura: number;
    altura: number;
    presetLabel?: string;
  } | null>(null);

  const [saidaModal, setSaidaModal] = useState<{
    pedido: EstampariaPedido;
    aba: 'cliente' | 'producao';
  } | null>(null);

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

  const proximoNumeroOS = useMemo(() => {
    if (pedidos.length === 0) return 101;
    return Math.max(...pedidos.map((p) => Number(p.numero_os) || 100)) + 1;
  }, [pedidos]);

  const handleUpdateInsumos = (novo: InsumosConfig) => {
    setInsumos(novo);
    salvarInsumosConfig(slug, novo);
  };

  const handleSalvarOS = async (
    payload: Omit<EstampariaPedido, 'id' | 'tenant_id' | 'numero_os' | 'created_at'>,
    lancarSinal: boolean
  ): Promise<EstampariaPedido> => {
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
    return pedido;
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

  const handleToggleChecklist = async (
    pedidoId: string,
    checklist: ChecklistProducao
  ) => {
    await atualizarChecklistPedido(slug, source, pedidoId, checklist);
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === pedidoId ? { ...p, checklist_producao: checklist } : p
      )
    );
    setSaidaModal((prev) =>
      prev && prev.pedido.id === pedidoId
        ? { ...prev, pedido: { ...prev.pedido, checklist_producao: checklist } }
        : prev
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
    <div className="min-h-screen bg-[#FFFFFF] text-slate-900 flex flex-col">
      {/* CABEÇALHO LIMPO CONTROL 4 SISTEMAS */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0284C7]">
              Control 4 Sistemas • OS Digital
            </p>
            <h1 className="text-lg font-extrabold text-[#082F49] leading-tight">
              {tenant.nome_empresa}
            </h1>
          </div>
          <span
            title={source === 'supabase' ? 'Conectado ao Supabase' : 'Modo Local'}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#082F49]"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                source === 'supabase' ? 'bg-emerald-500' : 'bg-[#0284C7]'
              }`}
            />
            {source === 'supabase' ? 'Online' : 'Local'}
          </span>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24 no-print">
        {carregando ? (
          <div className="space-y-3 pt-4">
            <div className="h-36 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-44 rounded-2xl bg-slate-100 animate-pulse" />
          </div>
        ) : aba === 'os' ? (
          <TabOrdemServico
            proximoNumeroOS={proximoNumeroOS}
            insumos={insumos}
            dtfExterno={dtfExterno}
            onSalvarOS={handleSalvarOS}
            onAbrirSaidaOS={(pedido) =>
              setSaidaModal({ pedido, aba: 'cliente' })
            }
          />
        ) : aba === 'pedidos' ? (
          <TabPedidos
            pedidos={pedidos}
            onAvancarEtapa={handleAvancarEtapa}
            onQuitarSaldo={handleQuitarSaldo}
            onToggleChecklist={handleToggleChecklist}
            onAbrirSaidaOS={(pedido, abaSaida) =>
              setSaidaModal({ pedido, aba: abaSaida })
            }
          />
        ) : aba === 'insumos' ? (
          <TabInsumosDTF
            insumos={insumos}
            onUpdateInsumos={handleUpdateInsumos}
            onUsarDtfNaOS={(largura, altura, presetLabel) => {
              setDtfExterno({ largura, altura, presetLabel });
              setAba('os');
            }}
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

      {/* NAVEGAÇÃO INFERIOR MOBILE-FIRST (4 ABAS) */}
      <nav className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 no-print">
        <div className="max-w-lg mx-auto grid grid-cols-4">
          <button
            type="button"
            onClick={() => setAba('os')}
            className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold transition ${
              aba === 'os'
                ? 'text-[#0284C7]'
                : 'text-slate-500 hover:text-[#082F49]'
            }`}
          >
            <FilePlus2 className="w-5 h-5" />
            <span>Nova OS</span>
          </button>

          <button
            type="button"
            onClick={() => setAba('pedidos')}
            className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold transition relative ${
              aba === 'pedidos'
                ? 'text-[#0284C7]'
                : 'text-slate-500 hover:text-[#082F49]'
            }`}
          >
            <div className="relative">
              <ClipboardList className="w-5 h-5" />
              {pedidosEmAberto > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#082F49] text-[10px] font-extrabold text-white flex items-center justify-center">
                  {pedidosEmAberto}
                </span>
              )}
            </div>
            <span>Pedidos</span>
          </button>

          <button
            type="button"
            onClick={() => setAba('insumos')}
            className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold transition ${
              aba === 'insumos'
                ? 'text-[#0284C7]'
                : 'text-slate-500 hover:text-[#082F49]'
            }`}
          >
            <Ruler className="w-5 h-5" />
            <span>DTF & Custos</span>
          </button>

          <button
            type="button"
            onClick={() => setAba('financas')}
            className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold transition ${
              aba === 'financas'
                ? 'text-[#0284C7]'
                : 'text-slate-500 hover:text-[#082F49]'
            }`}
          >
            <Wallet className="w-5 h-5" />
            <span>Finanças</span>
          </button>
        </div>
      </nav>

      {/* MODAL DUPLA SAÍDA (COMPROVANTE CLIENTE / FICHA TÉCNICA PRODUÇÃO) */}
      {saidaModal && (
        <ModalSaidaOS
          pedido={saidaModal.pedido}
          nomeEmpresa={tenant.nome_empresa}
          abaInicial={saidaModal.aba}
          onClose={() => setSaidaModal(null)}
          onToggleChecklist={handleToggleChecklist}
        />
      )}
    </div>
  );
}

export default App;
