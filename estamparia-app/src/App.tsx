import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ClipboardList, FilePlus2, LogOut, Ruler, UploadCloud, Wallet } from 'lucide-react';
import { LoginEstamparia } from './components/LoginEstamparia';
import { AcompanhamentoOS } from './components/AcompanhamentoOS';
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
  detectarDadosLocaisParaImportar,
  excluirLancamentoFinanceiro,
  exportarBackupJSON,
  exportarPedidosCSV,
  flushOfflineQueue,
  getPendingQueueCount,
  getSessaoEstamparia,
  importarDadosLocaisParaNuvem,
  isDemoMode,
  marcarImportacaoConcluida,
  onAuthChangeEstamparia,
  quitarSaldoPedido,
  sairEstamparia,
  salvarInsumosConfig,
  type DadosLocaisParaImportar,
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
import { DEFAULT_INSUMOS_CONFIG } from './utils/estampariaCalc';

type AbaAtiva = 'os' | 'pedidos' | 'insumos' | 'financas';

export function App() {
  const trackToken = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('acompanhar') || '').trim();
  }, []);

  const demoMode = isDemoMode();
  const [authReady, setAuthReady] = useState<boolean>(demoMode);
  const [session, setSession] = useState<Session | null>(null);

  const [aba, setAba] = useState<AbaAtiva>('os');
  const [carregando, setCarregando] = useState<boolean>(false);
  const [source, setSource] = useState<'supabase' | 'local'>('local');
  const [pendingQueue, setPendingQueue] = useState<number>(0);

  const [tenant, setTenant] = useState<EstampariaTenant>({
    id: 'local-tenant',
    slug: 'minha-estamparia',
    nome_empresa: demoMode ? 'Estamparia Demo' : 'Minha Estamparia',
    whatsapp: null,
  });
  const [pedidos, setPedidos] = useState<EstampariaPedido[]>([]);
  const [lancamentos, setLancamentos] = useState<EstampariaLancamento[]>([]);
  const [fornecedores, setFornecedores] = useState<EstampariaFornecedor[]>([]);
  const [insumos, setInsumos] = useState<InsumosConfig>(() => ({ ...DEFAULT_INSUMOS_CONFIG }));

  const [dadosParaImportar, setDadosParaImportar] = useState<DadosLocaisParaImportar | null>(null);
  const [importando, setImportando] = useState<boolean>(false);

  const [dtfExterno, setDtfExterno] = useState<{
    largura: number;
    altura: number;
    presetLabel?: string;
  } | null>(null);

  const [saidaModal, setSaidaModal] = useState<{
    pedido: EstampariaPedido;
    aba: 'cliente' | 'producao';
  } | null>(null);

  const activeUserId = demoMode ? 'demo-user' : session?.user?.id || '';

  useEffect(() => {
    if (demoMode) return;
    let active = true;
    void getSessaoEstamparia().then((s) => {
      if (!active) return;
      setSession(s);
      setAuthReady(true);
    });
    const unsubscribe = onAuthChangeEstamparia((s) => {
      if (!active) return;
      setSession(s);
      setAuthReady(true);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [demoMode]);

  const recarregar = useCallback(async () => {
    if (!activeUserId) return;
    setCarregando(true);
    try {
      const metaNome =
        (session?.user?.user_metadata?.nome_empresa as string | undefined) || 'Minha Estamparia';
      setInsumos(carregarInsumosConfig(activeUserId));
      const dados = await carregarDadosEstamparia(activeUserId, metaNome);
      setTenant(dados.tenant);
      setPedidos(dados.pedidos);
      setLancamentos(dados.lancamentos);
      setFornecedores(dados.fornecedores);
      if (dados.insumos) setInsumos(dados.insumos);
      setSource(dados.source);
      setPendingQueue(getPendingQueueCount(activeUserId));

      if (
        !demoMode &&
        dados.source === 'supabase' &&
        dados.pedidos.length === 0 &&
        dados.lancamentos.length === 0
      ) {
        setDadosParaImportar(detectarDadosLocaisParaImportar(activeUserId));
      } else {
        setDadosParaImportar(null);
      }
    } finally {
      setCarregando(false);
    }
  }, [activeUserId, demoMode, session?.user?.user_metadata]);

  useEffect(() => {
    if (!authReady || (!demoMode && !session)) return;
    void recarregar();
  }, [authReady, demoMode, session, recarregar]);

  useEffect(() => {
    if (demoMode || !activeUserId) return;
    const handleOnline = () => {
      void flushOfflineQueue(activeUserId).then((flushed) => {
        setPendingQueue(getPendingQueueCount(activeUserId));
        if (flushed > 0) void recarregar();
      });
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [activeUserId, demoMode, recarregar]);

  const proximoNumeroOS = useMemo(() => {
    if (pedidos.length === 0) return 101;
    return Math.max(...pedidos.map((p) => Number(p.numero_os) || 100)) + 1;
  }, [pedidos]);

  const handleImportarLocais = async () => {
    if (!activeUserId || !dadosParaImportar) return;
    setImportando(true);
    try {
      const res = await importarDadosLocaisParaNuvem(activeUserId, tenant.id, dadosParaImportar);
      setPedidos(res.pedidos);
      setLancamentos(res.lancamentos);
      setDadosParaImportar(null);
    } finally {
      setImportando(false);
    }
  };

  const handleIgnorarImportacao = () => {
    if (activeUserId) marcarImportacaoConcluida(activeUserId);
    setDadosParaImportar(null);
  };

  const handleUpdateInsumos = (novo: InsumosConfig) => {
    setInsumos(novo);
    if (activeUserId) {
      void salvarInsumosConfig(activeUserId, tenant.id, novo).then(() => {
        setPendingQueue(getPendingQueueCount(activeUserId));
      });
    }
  };

  const handleSalvarOS = async (
    payload: Omit<EstampariaPedido, 'id' | 'tenant_id' | 'numero_os' | 'created_at'>,
    lancarSinal: boolean
  ): Promise<EstampariaPedido> => {
    const { pedido, lancamento } = await criarPedido(
      activeUserId,
      tenant.id,
      payload,
      lancarSinal
    );
    setPedidos((prev) => [pedido, ...prev]);
    if (lancamento) {
      setLancamentos((prev) => [lancamento, ...prev]);
    }
    setPendingQueue(getPendingQueueCount(activeUserId));
    return pedido;
  };

  const handleAvancarEtapa = async (
    pedido: EstampariaPedido,
    proximoStatus: StatusPedido
  ) => {
    await avancarStatusPedido(activeUserId, pedido.id, proximoStatus);
    setPedidos((prev) =>
      prev.map((p) => (p.id === pedido.id ? { ...p, status: proximoStatus } : p))
    );
    setPendingQueue(getPendingQueueCount(activeUserId));
  };

  const handleToggleChecklist = async (
    pedidoId: string,
    checklist: ChecklistProducao
  ) => {
    await atualizarChecklistPedido(activeUserId, pedidoId, checklist);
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
    setPendingQueue(getPendingQueueCount(activeUserId));
  };

  const handleQuitarSaldo = async (pedido: EstampariaPedido) => {
    const novoLancamento = await quitarSaldoPedido(activeUserId, tenant.id, pedido);
    setPedidos((prev) =>
      prev.map((p) =>
        p.id === pedido.id ? { ...p, valor_pago: p.valor_venda_total } : p
      )
    );
    if (novoLancamento) {
      setLancamentos((prev) => [novoLancamento, ...prev]);
    }
    setPendingQueue(getPendingQueueCount(activeUserId));
  };

  const handleCriarGasto = async (payload: {
    tipo: 'saida';
    categoria: CategoriaFinanceira;
    descricao: string;
    valor: number;
    data_lancamento: string;
    pedido_id: null;
  }) => {
    const novo = await criarLancamentoFinanceiro(activeUserId, tenant.id, payload);
    setLancamentos((prev) => [novo, ...prev]);
    setPendingQueue(getPendingQueueCount(activeUserId));
  };

  const handleExcluirLancamento = async (id: string) => {
    await excluirLancamentoFinanceiro(activeUserId, id);
    setLancamentos((prev) => prev.filter((l) => l.id !== id));
    setPendingQueue(getPendingQueueCount(activeUserId));
  };

  const handleSair = async () => {
    await sairEstamparia();
    setPedidos([]);
    setLancamentos([]);
    setFornecedores([]);
  };

  if (trackToken) {
    return <AcompanhamentoOS token={trackToken} />;
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-3">
          <div className="h-24 rounded-2xl bg-slate-200 animate-pulse" />
          <div className="h-44 rounded-2xl bg-slate-200 animate-pulse" />
        </div>
      </div>
    );
  }

  if (!demoMode && !session) {
    return <LoginEstamparia />;
  }

  const pedidosEmAberto = pedidos.filter((p) => p.status !== 'entregue').length;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-slate-900 flex flex-col">
      {/* CABEÇALHO LIMPO CONTROL 4 SISTEMAS */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 no-print">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#0284C7]">
              Control 4 Sistemas • OS Digital
            </p>
            <h1 className="text-lg font-extrabold text-[#082F49] leading-tight truncate">
              {tenant.nome_empresa}
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span
              title={
                source === 'supabase'
                  ? 'Conectado ao Supabase'
                  : 'Offline — alterações salvas na fila local'
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-50 border border-slate-200 px-2.5 py-1 text-[11px] font-bold text-[#082F49]"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  source === 'supabase' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              {source === 'supabase'
                ? pendingQueue > 0
                  ? `Sincronizando (${pendingQueue})`
                  : 'Nuvem'
                : 'Offline'}
            </span>
            {!demoMode && (
              <button
                type="button"
                onClick={() => void handleSair()}
                title={session?.user?.email ? `Sair (${session.user.email})` : 'Sair'}
                className="p-1.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-[#082F49] transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-24 no-print">
        {dadosParaImportar && (
          <div className="mb-4 rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <UploadCloud className="w-5 h-5 text-[#0284C7] shrink-0 mt-0.5" />
              <div className="text-xs text-[#082F49]">
                <p className="font-extrabold">Dados locais encontrados neste aparelho</p>
                <p className="text-slate-600 mt-0.5">
                  Encontramos {dadosParaImportar.pedidos.length} pedido(s) e{' '}
                  {dadosParaImportar.lancamentos.length} lançamento(s). Deseja enviar para sua conta na nuvem?
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={importando}
                onClick={() => void handleImportarLocais()}
                className="flex-1 rounded-xl bg-[#0284C7] hover:bg-[#0369a1] py-2 text-xs font-extrabold text-white transition cursor-pointer"
              >
                {importando ? 'Importando...' : 'Importar os dados deste aparelho'}
              </button>
              <button
                type="button"
                disabled={importando}
                onClick={handleIgnorarImportacao}
                className="rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition cursor-pointer"
              >
                Ignorar
              </button>
            </div>
          </div>
        )}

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
            onExportarCSV={() => exportarPedidosCSV(pedidos)}
            onExportarJSON={() =>
              exportarBackupJSON({
                tenant,
                pedidos,
                lancamentos,
                fornecedores,
                insumos,
              })
            }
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
