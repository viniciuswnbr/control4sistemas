import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  Copy,
  ExternalLink,
  FileText,
  MessageCircle,
  Scissors,
  Share2,
  Sparkles,
  Square,
} from 'lucide-react';
import type {
  ChecklistProducao,
  EstampariaPedido,
  StatusPedido,
} from '../types/estamparia';
import { formatBRL, formatDataBR } from '../utils/estampariaCalc';
import { formatarDescricaoItemOS } from '../utils/catalogoProdutos';

interface TabPedidosProps {
  pedidos: EstampariaPedido[];
  onAvancarEtapa: (pedido: EstampariaPedido, proximoStatus: StatusPedido) => Promise<void>;
  onQuitarSaldo: (pedido: EstampariaPedido) => Promise<void>;
  onToggleChecklist: (pedidoId: string, checklist: ChecklistProducao) => Promise<void>;
  onAbrirSaidaOS: (pedido: EstampariaPedido, aba: 'cliente' | 'producao') => void;
}

const FILTROS: Array<{ id: StatusPedido; label: string }> = [
  { id: 'orcamento', label: 'Orçamentos' },
  { id: 'producao', label: 'Em Produção' },
  { id: 'pronto', label: 'Prontos' },
  { id: 'entregue', label: 'Entregues' },
];

const PROXIMO_STATUS: Record<StatusPedido, StatusPedido | null> = {
  orcamento: 'producao',
  producao: 'pronto',
  pronto: 'entregue',
  entregue: null,
};

const LABEL_AVANCAR: Record<StatusPedido, string> = {
  orcamento: 'Iniciar Produção',
  producao: 'Marcar Pronto',
  pronto: 'Entregar Pedido',
  entregue: 'Concluído',
};

const ETAPAS_PREPARACAO: Array<{ key: keyof ChecklistProducao; label: string }> = [
  { key: 'tecido', label: 'Tecido' },
  { key: 'arte', label: 'Arte' },
];

const ETAPAS_CONFERENCIA: Array<{ key: keyof ChecklistProducao; label: string }> = [
  { key: 'costureira', label: 'Costureira' },
  { key: 'estampa', label: 'Estampa' },
  { key: 'embalada', label: 'Embalada' },
];

export function TabPedidos({
  pedidos,
  onAvancarEtapa,
  onQuitarSaldo,
  onToggleChecklist,
  onAbrirSaidaOS,
}: TabPedidosProps) {
  const [statusAtivo, setStatusAtivo] = useState<StatusPedido>('producao');
  const [processandoId, setProcessandoId] = useState<string | null>(null);
  const [copiadoMsg, setCopiadoMsg] = useState<string | null>(null);

  const VITRINE_URL = 'https://viniciuswnbr.github.io/loja-vr/lab-teste/';

  const copiarTexto = async (chave: string, texto: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoMsg(chave);
      setTimeout(() => setCopiadoMsg((prev) => (prev === chave ? null : prev)), 2200);
    } catch {
      // fallback
    }
  };

  const filtrados = pedidos.filter((p) => p.status === statusAtivo);

  return (
    <div className="space-y-4 pb-6">
      {/* Barra rápida Vitrine 3D */}
      <div className="rounded-2xl bg-sky-50/70 border border-sky-200 p-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#082F49]">
          <Sparkles className="w-4 h-4 text-[#0284C7] shrink-0" />
          <span>Vitrine 3D para clientes</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => copiarTexto('vitrine-link', VITRINE_URL)}
            className="rounded-lg bg-white hover:bg-sky-100 border border-sky-200 px-2.5 py-1.5 text-[11px] font-bold text-[#082F49] flex items-center gap-1 transition"
          >
            {copiadoMsg === 'vitrine-link' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-[#0284C7]" />}
            {copiadoMsg === 'vitrine-link' ? 'Link copiado!' : 'Copiar link vitrine'}
          </button>
          <button
            type="button"
            onClick={() =>
              copiarTexto(
                'vitrine-msg',
                `Olá! Monte sua camiseta personalizada em 3D e peça seu orçamento na nossa Vitrine: ${VITRINE_URL}`
              )
            }
            className="rounded-lg bg-[#0284C7] hover:bg-[#0369a1] px-2.5 py-1.5 text-[11px] font-bold text-white flex items-center gap-1 transition"
          >
            {copiadoMsg === 'vitrine-msg' ? <Check className="w-3 h-3" /> : <Share2 className="w-3 h-3" />}
            {copiadoMsg === 'vitrine-msg' ? 'Mensagem copiada!' : 'Mensagem pronta'}
          </button>
          <a
            href={VITRINE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-white hover:bg-slate-100 border border-slate-200 px-2 py-1.5 text-[11px] font-bold text-slate-700 flex items-center gap-1 transition"
            title="Abrir Vitrine 3D"
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
      {/* Pílulas de filtro por status */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTROS.map((f) => {
          const count = pedidos.filter((p) => p.status === f.id).length;
          const ativo = statusAtivo === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusAtivo(f.id)}
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold border transition ${
                ativo
                  ? 'bg-[#082F49] border-[#082F49] text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-[#0284C7]'
              }`}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      {pedidos.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center space-y-1.5">
          <p className="text-sm font-bold text-[#082F49]">
            Nenhum pedido ainda — toque em Nova OS para criar o primeiro
          </p>
          <p className="text-xs text-slate-500">
            Assim que você salvar a primeira Ordem de Serviço, ela aparece aqui com grade, checklist e saldo.
          </p>
        </div>
      ) : filtrados.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200 p-8 text-center">
          <p className="text-sm text-slate-500">
            Nenhuma OS em{' '}
            <span className="text-[#082F49] font-bold">
              {FILTROS.find((f) => f.id === statusAtivo)?.label}
            </span>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtrados.map((pedido) => {
            const saldo = Math.max(
              0,
              Number(pedido.valor_venda_total) - Number(pedido.valor_pago)
            );
            const proximo = PROXIMO_STATUS[pedido.status];
            const quitado = saldo <= 0.01;
            const totalPecas =
              pedido.itens?.reduce((acc, it) => acc + it.quantidade, 0) ||
              (pedido.grade?.P || 0) +
                (pedido.grade?.M || 0) +
                (pedido.grade?.G || 0) +
                (pedido.grade?.GG || 0) +
                (pedido.grade?.G1 || 0);

            const checklist = pedido.checklist_producao || {
              tecido: false,
              arte: false,
              costureira: false,
              estampa: false,
              embalada: false,
            };

            return (
              <article
                key={pedido.id}
                className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3"
              >
                {/* TOPO DA OS */}
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#0284C7]">
                        OS #{pedido.numero_os}
                      </span>
                      {pedido.origem === 'vitrine' && (
                        <span className="rounded-full bg-violet-50 border border-violet-200 px-2 py-0.5 text-[10px] font-extrabold text-violet-700">
                          Vitrine 3D
                        </span>
                      )}
                      <span className="text-[11px] font-semibold text-slate-400">
                        • {totalPecas} pçs
                      </span>
                    </div>
                    <h3 className="text-base font-extrabold text-[#082F49] leading-tight">
                      {pedido.cliente_nome}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-semibold text-slate-500 block">
                      Falta Pagar
                    </span>
                    <span
                      className={`text-sm font-extrabold ${
                        quitado ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    >
                      {quitado ? 'Quitado' : formatBRL(saldo)}
                    </span>
                  </div>
                </div>

                {/* RESUMO TÉCNICO RÁPIDO */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <span className="rounded-lg bg-slate-100 border border-slate-200 px-2 py-0.5 font-bold text-[#082F49]">
                      {pedido.tecido} • {pedido.gola}
                    </span>
                    <span className="rounded-lg bg-sky-50 border border-sky-200 px-2 py-0.5 font-bold text-[#0284C7]">
                      {pedido.tipo_estampa} ({pedido.local_estampa})
                    </span>
                  </div>
                  <span className="flex items-center gap-1 text-slate-500 font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-[#0284C7]" />
                    {formatDataBR(pedido.data_entrega)}
                  </span>
                </div>

                {/* ITENS DO PEDIDO */}
                {pedido.itens && pedido.itens.length > 0 && (
                  <div className="rounded-xl bg-slate-50/80 border border-slate-200/80 px-3 py-2 space-y-1">
                    {pedido.itens.map((item) => (
                      <p
                        key={item.id}
                        className="text-[11px] font-semibold text-slate-700 leading-snug"
                      >
                        • {item.categoria ? formatarDescricaoItemOS(item) : `${item.quantidade}x ${item.produto_grade}`}
                      </p>
                    ))}
                  </div>
                )}

                {/* ALERTA DE COSTURA SE HOUVER */}
                {pedido.obs_costura && pedido.obs_costura.trim() !== '' && (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-start gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <p className="text-[11px] font-semibold text-amber-950 leading-snug">
                      {pedido.obs_costura}
                    </p>
                  </div>
                )}

                {/* CHECKLIST CHÃO DE FÁBRICA */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Preparação
                    </span>
                    <div className="flex gap-1.5">
                      {ETAPAS_PREPARACAO.map((e) => {
                        const ok = checklist[e.key];
                        return (
                          <button
                            key={e.key}
                            type="button"
                            onClick={() =>
                              onToggleChecklist(pedido.id, {
                                ...checklist,
                                [e.key]: !ok,
                              })
                            }
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold flex items-center gap-1 border transition ${
                              ok
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {ok ? (
                              <CheckSquare className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Square className="w-3 h-3 text-slate-400" />
                            )}
                            {e.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200/70">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                      Conferência
                    </span>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {ETAPAS_CONFERENCIA.map((e) => {
                        const ok = checklist[e.key];
                        return (
                          <button
                            key={e.key}
                            type="button"
                            onClick={() =>
                              onToggleChecklist(pedido.id, {
                                ...checklist,
                                [e.key]: !ok,
                              })
                            }
                            className={`rounded-lg px-2 py-1 text-[11px] font-bold flex items-center gap-1 border transition ${
                              ok
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            {ok ? (
                              <CheckSquare className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Square className="w-3 h-3 text-slate-400" />
                            )}
                            {e.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* BOTÕES DUPLA SAÍDA (COMPROVANTE CLIENTE + FICHA TÉCNICA) */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onAbrirSaidaOS(pedido, 'cliente')}
                    className="rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2 px-2.5 text-xs font-bold text-[#082F49] flex items-center justify-center gap-1.5 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#0284C7]" />
                    Comprovante
                  </button>
                  <button
                    type="button"
                    onClick={() => onAbrirSaidaOS(pedido, 'producao')}
                    className="rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 py-2 px-2.5 text-xs font-bold text-[#082F49] flex items-center justify-center gap-1.5 transition"
                  >
                    <Scissors className="w-3.5 h-3.5 text-[#082F49]" />
                    Ficha Técnica
                  </button>
                </div>

                {/* WHATSAPP CLIENTE + LINK ACOMPANHAMENTO */}
                {(pedido.cliente_whatsapp || pedido.tracking_token) && (
                  <div className="flex flex-wrap gap-2">
                    {pedido.cliente_whatsapp && (
                      <a
                        href={`https://wa.me/${(() => {
                          const d = String(pedido.cliente_whatsapp).replace(/\D/g, '');
                          return d.startsWith('55') ? d : `55${d}`;
                        })()}?text=${encodeURIComponent(
                          `Olá ${pedido.cliente_nome}! Aqui é da estamparia sobre a OS #${pedido.numero_os}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 py-2 px-2.5 text-xs font-bold text-emerald-800 flex items-center justify-center gap-1.5 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        WhatsApp Cliente
                      </a>
                    )}
                    {pedido.tracking_token && (
                      <button
                        type="button"
                        onClick={() =>
                          copiarTexto(
                            `track-${pedido.id}`,
                            `https://control4sistemas.com.br/estamparia?acompanhar=${pedido.tracking_token}`
                          )
                        }
                        className="flex-1 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 py-2 px-2.5 text-xs font-bold text-[#0284C7] flex items-center justify-center gap-1.5 transition"
                      >
                        {copiadoMsg === `track-${pedido.id}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Share2 className="w-3.5 h-3.5" />
                        )}
                        {copiadoMsg === `track-${pedido.id}` ? 'Link copiado!' : 'Link acompanhamento'}
                      </button>
                    )}
                  </div>
                )}

                {/* AÇÃO RÁPIDA: QUITAR SALDO OU AVANÇAR ETAPA */}
                {!quitado ? (
                  <button
                    type="button"
                    disabled={processandoId === pedido.id}
                    onClick={async () => {
                      setProcessandoId(pedido.id);
                      try {
                        await onQuitarSaldo(pedido);
                      } finally {
                        setProcessandoId(null);
                      }
                    }}
                    className="w-full rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 py-2.5 px-3 text-xs font-extrabold text-emerald-800 flex items-center justify-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Quitar Saldo ({formatBRL(saldo)})
                  </button>
                ) : proximo ? (
                  <button
                    type="button"
                    disabled={processandoId === pedido.id}
                    onClick={async () => {
                      setProcessandoId(pedido.id);
                      try {
                        await onAvancarEtapa(pedido, proximo);
                      } finally {
                        setProcessandoId(null);
                      }
                    }}
                    className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369a1] py-2.5 px-3 text-xs font-extrabold text-white flex items-center justify-center gap-1.5 transition"
                  >
                    {LABEL_AVANCAR[pedido.status]}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
