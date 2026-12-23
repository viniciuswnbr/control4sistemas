import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Package, Printer, Sparkles, Store } from 'lucide-react';
import { formatBRL, formatDataBR } from '../utils/estampariaCalc';

interface PublicOS {
  numero_os: number;
  status: 'orcamento' | 'producao' | 'pronto' | 'entregue';
  data_pedido: string;
  data_entrega: string | null;
  cliente_nome: string;
  loja_nome: string;
  loja_whatsapp: string | null;
  tipo_estampa: string | null;
  local_estampa: string | null;
  itens: Array<{
    produto_grade: string;
    quantidade: number;
    valor_unitario: number;
    subtotal: number;
  }>;
  checklist_producao: {
    tecido: boolean;
    arte: boolean;
    costureira: boolean;
    estampa: boolean;
    embalada: boolean;
  } | null;
  valor_venda_total: number;
  valor_pago: number;
}

const STATUS_LABEL: Record<PublicOS['status'], string> = {
  orcamento: 'Orçamento recebido',
  producao: 'Em produção',
  pronto: 'Pronto para retirada/entrega',
  entregue: 'Entregue',
};

export function AcompanhamentoOS({ token }: { token: string }) {
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [os, setOs] = useState<PublicOS | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/estamparia/track?token=${encodeURIComponent(token)}`)
      .then(async (r) => {
        const data = await r.json().catch(() => null);
        if (!r.ok || !data?.ok) {
          throw new Error(data?.error || 'Ordem de Serviço não encontrada.');
        }
        return data.os as PublicOS;
      })
      .then((data) => {
        if (active) setOs(data);
      })
      .catch((err: unknown) => {
        if (active) setErro(err instanceof Error ? err.message : 'Erro ao consultar OS.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-2">
          <Clock className="w-6 h-6 text-[#0284C7] mx-auto animate-spin" />
          <p className="text-sm font-bold text-[#082F49]">Carregando acompanhamento da OS...</p>
        </div>
      </div>
    );
  }

  if (erro || !os) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl bg-white border border-rose-200 p-6 text-center space-y-2">
          <p className="text-sm font-extrabold text-rose-700">{erro || 'Link inválido.'}</p>
          <p className="text-xs text-slate-500">
            Solicite um novo link de acompanhamento diretamente com a estamparia.
          </p>
        </div>
      </div>
    );
  }

  const saldo = Math.max(0, os.valor_venda_total - os.valor_pago);
  const waDigits = String(os.loja_whatsapp || '').replace(/\D/g, '');
  const waUrl = waDigits
    ? `https://wa.me/${waDigits.startsWith('55') ? waDigits : `55${waDigits}`}?text=${encodeURIComponent(
        `Olá! Gostaria de falar sobre a OS #${os.numero_os} (${os.cliente_nome}).`
      )}`
    : null;

  const etapas = os.checklist_producao
    ? [
        { label: 'Tecido separado', ok: os.checklist_producao.tecido },
        { label: 'Arte aprovada', ok: os.checklist_producao.arte },
        { label: 'Costura', ok: os.checklist_producao.costureira },
        { label: 'Estampa', ok: os.checklist_producao.estampa },
        { label: 'Embalado', ok: os.checklist_producao.embalada },
      ]
    : [];

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4">
      <div className="max-w-lg mx-auto space-y-4">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0284C7] flex items-center gap-1">
                <Store className="w-3.5 h-3.5" />
                {os.loja_nome}
              </p>
              <h1 className="text-xl font-extrabold text-[#082F49] mt-0.5">
                OS #{os.numero_os}
              </h1>
              <p className="text-xs text-slate-600">Cliente: {os.cliente_nome}</p>
            </div>
            <span className="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-extrabold text-[#0284C7]">
              {STATUS_LABEL[os.status]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-3 border border-slate-200/80">
            <div>
              <span className="text-slate-500 block">Pedido em</span>
              <strong className="text-[#082F49]">{formatDataBR(os.data_pedido)}</strong>
            </div>
            <div>
              <span className="text-slate-500 block">Previsão de entrega</span>
              <strong className="text-[#082F49]">
                {os.data_entrega ? formatDataBR(os.data_entrega) : 'A combinar'}
              </strong>
            </div>
          </div>

          {os.itens.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Package className="w-3.5 h-3.5" />
                Itens do pedido
              </p>
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100">
                {os.itens.map((it, idx) => (
                  <div key={idx} className="p-2.5 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {it.quantidade}x {it.produto_grade}
                    </span>
                    {it.subtotal > 0 && (
                      <span className="font-bold text-[#082F49]">{formatBRL(it.subtotal)}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {etapas.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                <Printer className="w-3.5 h-3.5" />
                Andamento da produção
              </p>
              <div className="flex flex-wrap gap-1.5">
                {etapas.map((e) => (
                  <span
                    key={e.label}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold flex items-center gap-1 border ${
                      e.ok
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    <CheckCircle2 className={`w-3 h-3 ${e.ok ? 'text-emerald-600' : 'text-slate-300'}`} />
                    {e.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {os.valor_venda_total > 0 && (
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between text-xs">
              <div>
                <span className="text-slate-500 block">Total do pedido</span>
                <strong className="text-sm text-[#082F49]">{formatBRL(os.valor_venda_total)}</strong>
              </div>
              <div className="text-right">
                <span className="text-slate-500 block">Saldo restante</span>
                <strong className={`text-sm ${saldo <= 0.01 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {saldo <= 0.01 ? 'Quitado' : formatBRL(saldo)}
                </strong>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2 pt-1">
            {waUrl && (
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 px-3 text-xs font-extrabold text-white text-center transition"
              >
                Falar com a loja no WhatsApp
              </a>
            )}
            <a
              href="https://viniciuswnbr.github.io/loja-vr/lab-teste/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 rounded-xl bg-slate-100 hover:bg-slate-200 py-2.5 px-3 text-xs font-extrabold text-[#082F49] flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#0284C7]" />
              Abrir Vitrine 3D
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
