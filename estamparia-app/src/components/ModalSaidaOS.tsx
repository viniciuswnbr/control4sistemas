import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Copy,
  FileText,
  MessageCircle,
  Printer,
  Scissors,
  Square,
  X,
} from 'lucide-react';
import type { ChecklistProducao, EstampariaPedido } from '../types/estamparia';
import {
  CLAUSULA_LEGAL_SINAL,
  formatBRL,
  formatDataBR,
  gerarComprovanteWhatsAppOS,
} from '../utils/estampariaCalc';
import { CamisetaLocalVisual } from './CamisetaLocalVisual';
import {
  CATALOGO_PRODUTOS,
  GRADE_TODAS_ORDENADAS,
  formatarDescricaoItemOS,
  getNomeProdutoItem,
} from '../utils/catalogoProdutos';

interface ModalSaidaOSProps {
  pedido: EstampariaPedido;
  nomeEmpresa: string;
  abaInicial?: 'cliente' | 'producao';
  onClose: () => void;
  onToggleChecklist?: (pedidoId: string, checklist: ChecklistProducao) => Promise<void>;
}

const CHECKLIST_PREPARACAO: Array<{ key: keyof ChecklistProducao; label: string }> = [
  { key: 'tecido', label: 'Tecido' },
  { key: 'arte', label: 'Arte' },
];

const CHECKLIST_CONFERENCIA: Array<{ key: keyof ChecklistProducao; label: string }> = [
  { key: 'costureira', label: 'Costureira' },
  { key: 'estampa', label: 'Estampa' },
  { key: 'embalada', label: 'Embalada' },
];

export function ModalSaidaOS({
  pedido,
  nomeEmpresa,
  abaInicial = 'cliente',
  onClose,
  onToggleChecklist,
}: ModalSaidaOSProps) {
  const [aba, setAba] = useState<'cliente' | 'producao'>(abaInicial);
  const [copiado, setCopiado] = useState<boolean>(false);

  const faltaPagar = Math.max(
    0,
    Number(pedido.valor_venda_total) - Number(pedido.valor_pago)
  );

  const handleCopiarWhatsApp = async () => {
    const texto = gerarComprovanteWhatsAppOS(pedido, nomeEmpresa);
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2400);
    } catch {
      window.prompt('Copie o comprovante abaixo:', texto);
    }
  };

  const handleAbrirWhatsApp = () => {
    const texto = gerarComprovanteWhatsAppOS(pedido, nomeEmpresa);
    const foneLimpo = (pedido.cliente_whatsapp || '').replace(/\D/g, '');
    const foneComDDI =
      foneLimpo.length >= 10 && !foneLimpo.startsWith('55')
        ? `55${foneLimpo}`
        : foneLimpo;
    const url = foneComDDI
      ? `https://wa.me/${foneComDDI}?text=${encodeURIComponent(texto)}`
      : `https://wa.me/?text=${encodeURIComponent(texto)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleToggleItem = async (key: keyof ChecklistProducao) => {
    if (!onToggleChecklist) return;
    const novo: ChecklistProducao = {
      ...pedido.checklist_producao,
      [key]: !pedido.checklist_producao[key],
    };
    await onToggleChecklist(pedido.id, novo);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92vh] bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden">
        {/* TOPO MODAL */}
        <div className="px-4 py-3.5 bg-[#082F49] text-white flex items-center justify-between no-print">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-sky-300">
              Dupla Saída — OS #{pedido.numero_os}
            </p>
            <h3 className="text-base font-bold leading-tight">{pedido.cliente_nome}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* SELETOR DE SAÍDA */}
        <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 border-b border-slate-200 no-print">
          <button
            type="button"
            onClick={() => setAba('cliente')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
              aba === 'cliente'
                ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            Comprovante Cliente
          </button>
          <button
            type="button"
            onClick={() => setAba('producao')}
            className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition border ${
              aba === 'producao'
                ? 'bg-[#082F49] border-[#082F49] text-white shadow-xs'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Scissors className="w-4 h-4" />
            Ficha Técnica (Fábrica)
          </button>
        </div>

        {/* CORPO SCROLLÁVEL */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {aba === 'cliente' ? (
            <div className="space-y-4">
              {/* CABEÇALHO DO COMPROVANTE (SEM CUSTOS INTERNOS) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                      {nomeEmpresa}
                    </p>
                    <h4 className="text-lg font-extrabold text-[#082F49]">
                      Ordem de Serviço #{pedido.numero_os}
                    </h4>
                  </div>
                  <div className="text-right text-xs text-slate-600">
                    <p>Pedido: {formatDataBR(pedido.data_pedido)}</p>
                    <p className="font-bold text-[#082F49]">
                      Entrega: {formatDataBR(pedido.data_entrega)}
                    </p>
                  </div>
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  <p>
                    <span className="font-semibold text-slate-500">Cliente:</span>{' '}
                    <span className="font-bold text-slate-900">{pedido.cliente_nome}</span>
                  </p>
                  {pedido.cliente_whatsapp && (
                    <p>
                      <span className="font-semibold text-slate-500">WhatsApp:</span>{' '}
                      {pedido.cliente_whatsapp}
                    </p>
                  )}
                  <p>
                    <span className="font-semibold text-slate-500">Especificação:</span>{' '}
                    Tecido {pedido.tecido} • Gola {pedido.gola} • Estampa {pedido.tipo_estampa} (
                    {pedido.local_estampa})
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Cores da Peça:</span> Corpo{' '}
                    {pedido.cores_peca.corpo || '-'} | Manga {pedido.cores_peca.manga || '-'} | Gola{' '}
                    {pedido.cores_peca.gola || '-'}
                  </p>
                </div>

                {/* ITENS */}
                <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                  <table className="w-full text-xs">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="text-left py-2 px-2.5 font-semibold">Qtd</th>
                        <th className="text-left py-2 px-2 font-semibold">Produto / Grade</th>
                        <th className="text-right py-2 px-2 font-semibold">Unit.</th>
                        <th className="text-right py-2 px-2.5 font-semibold">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pedido.itens.map((item) => {
                        const temCat = Boolean(item.categoria);
                        const cfg = item.categoria ? CATALOGO_PRODUTOS[item.categoria] : null;
                        const descFormatada = temCat
                          ? formatarDescricaoItemOS(item)
                          : item.produto_grade;
                        return (
                          <tr key={item.id}>
                            <td className="py-2 px-2.5 font-bold text-slate-900 align-top">
                              {item.quantidade}
                            </td>
                            <td className="py-2 px-2 text-slate-700">
                              <span className="font-semibold text-slate-900 block">
                                {descFormatada}
                              </span>
                              {cfg && (
                                <span className="text-[10px] font-medium text-slate-400">
                                  {cfg.label}
                                </span>
                              )}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-600 align-top">
                              {formatBRL(item.valor_unitario)}
                            </td>
                            <td className="py-2 px-2.5 text-right font-bold text-slate-900 align-top">
                              {formatBRL(item.subtotal)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* RESUMO FINANCEIRO DO CLIENTE */}
                <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Geral</span>
                    <span className="font-extrabold text-sm text-[#082F49]">
                      {formatBRL(pedido.valor_venda_total)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Entrada / Sinal ({pedido.forma_pagamento})</span>
                    <span className="font-bold text-emerald-700">
                      - {formatBRL(pedido.valor_pago)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-slate-100">
                    <span className="font-bold text-slate-900">Falta Pagar</span>
                    <span
                      className={`text-sm font-extrabold ${
                        faltaPagar <= 0.01 ? 'text-emerald-700' : 'text-amber-600'
                      }`}
                    >
                      {faltaPagar <= 0.01 ? 'Quitado' : formatBRL(faltaPagar)}
                    </span>
                  </div>
                </div>

                {/* CLÁUSULA LEGAL OBRIGATÓRIA */}
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11px] text-amber-900 font-medium leading-relaxed">
                  {CLAUSULA_LEGAL_SINAL}
                </div>
              </div>

              {/* AÇÕES WHATSAPP */}
              <div className="grid grid-cols-2 gap-2.5 no-print">
                <button
                  type="button"
                  onClick={handleCopiarWhatsApp}
                  className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 py-3 px-3 text-xs font-bold text-[#082F49] flex items-center justify-center gap-1.5 transition"
                >
                  {copiado ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#0284C7]" />
                      Copiar Texto
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAbrirWhatsApp}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 px-3 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar WhatsApp
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* FICHA TÉCNICA DE PRODUÇÃO (SEM VALORES FINANCEIROS) */}
              <div className="rounded-2xl border-2 border-[#082F49] bg-white p-4 space-y-4">
                <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="inline-block rounded-md bg-[#082F49] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 mb-1">
                      Ficha Técnica de Produção
                    </span>
                    <h4 className="text-lg font-extrabold text-[#082F49]">
                      OS #{pedido.numero_os} — {pedido.cliente_nome}
                    </h4>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-slate-500 block">Entrega</span>
                    <span className="font-extrabold text-[#0284C7] text-sm">
                      {formatDataBR(pedido.data_entrega)}
                    </span>
                  </div>
                </div>

                {/* ESPECIFICAÇÃO DA PEÇA */}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">
                      Tecido
                    </span>
                    <span className="text-sm font-extrabold text-[#082F49]">
                      {pedido.tecido}
                    </span>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5">
                    <span className="text-[10px] font-bold uppercase text-slate-500 block">
                      Gola
                    </span>
                    <span className="text-sm font-extrabold text-[#082F49]">
                      {pedido.gola}
                    </span>
                  </div>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-500 block">
                    Cores por Parte
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-slate-500 block text-[11px]">Corpo</span>
                      <span className="font-bold text-slate-900">
                        {pedido.cores_peca.corpo || '-'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Manga</span>
                      <span className="font-bold text-slate-900">
                        {pedido.cores_peca.manga || '-'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[11px]">Gola</span>
                      <span className="font-bold text-slate-900">
                        {pedido.cores_peca.gola || '-'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* PERSONALIZAÇÃO / ESTAMPA */}
                <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3 flex items-center justify-between gap-3">
                  <div className="space-y-1 text-xs min-w-0">
                    <span className="text-[10px] font-bold uppercase text-[#0284C7] block">
                      Personalização / Estampa
                    </span>
                    <p className="font-extrabold text-[#082F49] text-sm">
                      {pedido.tipo_estampa} • {pedido.local_estampa}
                    </p>
                    {pedido.dtf_dimensao_cm && pedido.tipo_estampa === 'DTF' && (
                      <p className="text-[11px] text-slate-600">
                        Medida DTF: {pedido.dtf_dimensao_cm.largura} ×{' '}
                        {pedido.dtf_dimensao_cm.altura} cm
                      </p>
                    )}
                    {pedido.cores_estampa.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {pedido.cores_estampa.map((cor, i) => (
                          <span
                            key={`${cor}-${i}`}
                            className="rounded-full bg-white border border-sky-200 px-2 py-0.5 text-[11px] font-semibold text-[#082F49]"
                          >
                            {cor}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <CamisetaLocalVisual local={pedido.local_estampa} size="sm" />
                </div>

                {/* OBSERVAÇÕES DE COSTURA (DESTAQUE ÂMBAR CRÍTICO) */}
                <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-amber-800">
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                      <span className="text-xs font-extrabold uppercase tracking-wide">
                        Observações de Costura
                      </span>
                    </div>
                    {pedido.costureira && (
                      <span className="rounded-md bg-amber-200/70 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">
                        Costureira: {pedido.costureira}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                    {pedido.obs_costura.trim()
                      ? pedido.obs_costura
                      : 'Nenhuma alteração sob medida informada.'}
                  </p>
                </div>

                {/* GRADE / ITENS (SEM VALORES) */}
                <div className="rounded-xl border border-slate-200 overflow-hidden">
                  <div className="bg-slate-100 px-3 py-1.5 text-[11px] font-bold uppercase text-slate-600">
                    Quantidades & Grade Discriminada
                  </div>
                  <div className="divide-y divide-slate-100">
                    {pedido.itens.map((item) => {
                      const cfg = item.categoria ? CATALOGO_PRODUTOS[item.categoria] : null;
                      const tamanhosAtivos =
                        cfg?.temGrade && item.grade_tamanhos
                          ? GRADE_TODAS_ORDENADAS.filter(
                              (t) => (item.grade_tamanhos?.[t] || 0) > 0
                            )
                          : [];

                      return (
                        <div key={item.id} className="px-3 py-2.5 space-y-1.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              {cfg && (
                                <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-500 mr-1.5">
                                  {cfg.label}
                                </span>
                              )}
                              <span className="font-bold text-slate-900">
                                {cfg ? getNomeProdutoItem(item) : item.produto_grade}
                              </span>
                              {cfg && !cfg.temGrade && item.especificacao?.trim() && (
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                  Espec.: {item.especificacao}
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 font-extrabold text-[#082F49] bg-sky-50 border border-sky-200 rounded-lg px-2.5 py-0.5">
                              {item.quantidade} un.
                            </span>
                          </div>

                          {tamanhosAtivos.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {tamanhosAtivos.map((tam) => (
                                <span
                                  key={tam}
                                  className="inline-flex items-center gap-1 rounded-md bg-slate-50 border border-slate-200 px-2 py-0.5 text-[11px] font-bold text-[#082F49]"
                                >
                                  <span className="text-slate-500">{tam}:</span>
                                  <span>{item.grade_tamanhos?.[tam]}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* CHECKLIST DE PRODUÇÃO & CONFERÊNCIA */}
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600 block">
                    Checklist de Chão de Fábrica
                  </span>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500">Preparação</p>
                    <div className="flex flex-wrap gap-2">
                      {CHECKLIST_PREPARACAO.map((c) => {
                        const marcado = pedido.checklist_producao[c.key];
                        return (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => handleToggleItem(c.key)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 border transition ${
                              marcado
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-300 text-slate-600'
                            }`}
                          >
                            {marcado ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500">Conferência Final</p>
                    <div className="flex flex-wrap gap-2">
                      {CHECKLIST_CONFERENCIA.map((c) => {
                        const marcado = pedido.checklist_producao[c.key];
                        return (
                          <button
                            key={c.key}
                            type="button"
                            onClick={() => handleToggleItem(c.key)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center gap-1.5 border transition ${
                              marcado
                                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                                : 'bg-white border-slate-300 text-slate-600'
                            }`}
                          >
                            {marcado ? (
                              <CheckSquare className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-slate-400" />
                            )}
                            {c.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full rounded-xl bg-[#082F49] hover:bg-[#0c4a6e] py-3 px-4 text-xs font-bold text-white flex items-center justify-center gap-2 transition no-print"
              >
                <Printer className="w-4 h-4" />
                Imprimir / Salvar PDF da Ficha Técnica
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
