import { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2 } from 'lucide-react';
import type { EstampariaPedido, StatusPedido } from '../types/estamparia';
import { formatBRL, gerarResumoGrade } from '../utils/estampariaCalc';

interface TabPedidosProps {
  pedidos: EstampariaPedido[];
  onAvancarEtapa: (pedido: EstampariaPedido, proximoStatus: StatusPedido) => Promise<void>;
  onQuitarSaldo: (pedido: EstampariaPedido) => Promise<void>;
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
  pronto: 'Entregar',
  entregue: 'Concluído',
};

export function TabPedidos({
  pedidos,
  onAvancarEtapa,
  onQuitarSaldo,
}: TabPedidosProps) {
  const [statusAtivo, setStatusAtivo] = useState<StatusPedido>('producao');
  const [processandoId, setProcessandoId] = useState<string | null>(null);

  const filtrados = pedidos.filter((p) => p.status === statusAtivo);

  const formatData = (iso: string | null) => {
    if (!iso) return 'Sem prazo';
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano?.slice(2)}`;
  };

  return (
    <div className="space-y-4 pb-6">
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
              className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold border transition ${
                ativo
                  ? 'bg-[#0284c7] border-[#0284c7] text-white'
                  : 'bg-[#0f172a] border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {f.label} ({count})
            </button>
          );
        })}
      </div>

      {filtrados.length === 0 ? (
        <div className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-8 text-center">
          <p className="text-sm text-slate-400">
            Nenhum pedido em <span className="text-slate-200 font-medium">{FILTROS.find((f) => f.id === statusAtivo)?.label}</span>.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((pedido) => {
            const saldo = Math.max(0, Number(pedido.valor_venda_total) - Number(pedido.valor_pago));
            const proximo = PROXIMO_STATUS[pedido.status];
            const quitado = saldo <= 0.01;

            return (
              <article
                key={pedido.id}
                className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-bold text-[#38bdf8]">
                      OS #{pedido.numero_os}
                    </span>
                    <h3 className="text-base font-bold text-white leading-tight">
                      {pedido.cliente_nome}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Saldo a Receber</span>
                    <span
                      className={`text-sm font-extrabold ${
                        quitado ? 'text-[#10b981]' : 'text-amber-400'
                      }`}
                    >
                      {quitado ? 'Quitado' : formatBRL(saldo)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1 font-medium">
                    {gerarResumoGrade(pedido.grade)}
                    {pedido.brindes?.length > 0 && ` + ${pedido.brindes.length} brinde(s)`}
                  </span>
                  <span className="flex items-center gap-1 text-slate-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatData(pedido.data_entrega)}
                  </span>
                </div>

                {/* 1 Botão de Ação Rápida: Quitar Saldo se pendente, ou Avançar Etapa */}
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
                    className="w-full rounded-xl bg-[#10b981]/15 hover:bg-[#10b981]/25 border border-[#10b981]/30 py-2.5 px-3 text-xs font-bold text-[#10b981] flex items-center justify-center gap-1.5 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" />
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
                    className="w-full rounded-xl bg-[#0284c7] hover:bg-[#0369a1] py-2.5 px-3 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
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
