import { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Gift,
  Minus,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import type {
  BrindeItem,
  GradeCamisetas,
  StatusPedido,
  TamanhoGrade,
} from '../types/estamparia';
import {
  calcularOrcamentoEstamparia,
  formatBRL,
  gerarMensagemWhatsApp,
} from '../utils/estampariaCalc';

interface TabCalculadoraProps {
  nomeEmpresa: string;
  onSalvarPedido: (params: {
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
  }) => Promise<void>;
}

const TAMANHOS: TamanhoGrade[] = ['P', 'M', 'G', 'GG', 'G1'];

const PRESETS_BRINDES: Array<{ nome: string; custo_unit: number; preco_unit: number }> = [
  { nome: 'Caneca Porcelana 325ml', custo_unit: 8.2, preco_unit: 28 },
  { nome: 'Garrafa Squeeze 1L', custo_unit: 14.5, preco_unit: 42 },
  { nome: 'Chaveiro Acrílico', custo_unit: 2.1, preco_unit: 9 },
];

export function TabCalculadora({ nomeEmpresa, onSalvarPedido }: TabCalculadoraProps) {
  const [grade, setGrade] = useState<GradeCamisetas>({
    P: 2,
    M: 6,
    G: 6,
    GG: 3,
    G1: 1,
  });
  const [custoMalhaKg, setCustoMalhaKg] = useState<number>(43.09);
  const [rendimentoKg, setRendimentoKg] = useState<number>(4.5);
  const [custoEstampaCostura, setCustoEstampaCostura] = useState<number>(8.5);
  const [precoFechadoManual, setPrecoFechadoManual] = useState<string>('');

  const [brindesAberto, setBrindesAberto] = useState<boolean>(false);
  const [brindes, setBrindes] = useState<BrindeItem[]>([]);

  const [clienteNome, setClienteNome] = useState<string>('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState<string>('');
  const [dataEntrega, setDataEntrega] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [lancarSinal50, setLancarSinal50] = useState<boolean>(true);

  const [copiado, setCopiado] = useState<boolean>(false);
  const [salvando, setSalvando] = useState<boolean>(false);
  const [salvoMsg, setSalvoMsg] = useState<string | null>(null);

  const calc = useMemo(
    () =>
      calcularOrcamentoEstamparia({
        grade,
        custo_malha_kg: custoMalhaKg,
        rendimento_kg: rendimentoKg,
        custo_estampa_costura_unit: custoEstampaCostura,
        brindes,
        valor_venda_informado: precoFechadoManual
          ? Number(precoFechadoManual.replace(',', '.'))
          : null,
      }),
    [grade, custoMalhaKg, rendimentoKg, custoEstampaCostura, brindes, precoFechadoManual]
  );

  const ajustarTamanho = (tam: TamanhoGrade, delta: number) => {
    setGrade((prev) => ({
      ...prev,
      [tam]: Math.max(0, (prev[tam] || 0) + delta),
    }));
  };

  const adicionarBrinde = (preset?: (typeof PRESETS_BRINDES)[number]) => {
    setBrindesAberto(true);
    setBrindes((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        nome: preset ? preset.nome : 'Brinde Personalizado',
        qtd: 10,
        custo_unit: preset ? preset.custo_unit : 8,
        preco_unit: preset ? preset.preco_unit : 25,
      },
    ]);
  };

  const atualizarBrinde = (
    id: string,
    campo: keyof Omit<BrindeItem, 'id'>,
    valor: string | number
  ) => {
    setBrindes((prev) =>
      prev.map((b) => (b.id === id ? { ...b, [campo]: valor } : b))
    );
  };

  const removerBrinde = (id: string) => {
    setBrindes((prev) => prev.filter((b) => b.id !== id));
  };

  const handleCopiarWhatsApp = async () => {
    const msg = gerarMensagemWhatsApp({
      nomeEmpresa,
      clienteNome: clienteNome.trim(),
      grade,
      brindes,
      calc,
    });
    try {
      await navigator.clipboard.writeText(msg);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2400);
    } catch {
      window.prompt('Copie a mensagem abaixo:', msg);
    }
  };

  const handleSalvar = async () => {
    if (calc.total_pecas === 0 && brindes.length === 0) return;
    setSalvando(true);
    try {
      const sinal = lancarSinal50 ? Math.round(calc.valor_venda_final * 50) / 100 : 0;
      await onSalvarPedido({
        cliente_nome: clienteNome.trim() || 'Cliente Balcão',
        cliente_whatsapp: clienteWhatsapp.trim() || null,
        status: lancarSinal50 ? 'producao' : 'orcamento',
        data_entrega: dataEntrega || null,
        grade,
        brindes: brindes.map(({ nome, qtd, custo_unit, preco_unit }) => ({
          nome,
          qtd,
          custo_unit,
          preco_unit,
        })),
        custo_malha_kg: custoMalhaKg,
        rendimento_kg: rendimentoKg,
        custo_producao_total: calc.custo_total_producao,
        valor_venda_total: calc.valor_venda_final,
        valor_pago: sinal,
        lancarSinal: lancarSinal50,
      });
      setSalvoMsg(
        lancarSinal50
          ? 'Pedido salvo em Produção + Sinal lançado!'
          : 'Orçamento salvo com sucesso!'
      );
      setClienteNome('');
      setClienteWhatsapp('');
      setPrecoFechadoManual('');
      setTimeout(() => setSalvoMsg(null), 3200);
    } finally {
      setSalvando(false);
    }
  };

  const badgeMargemClass =
    calc.nivel_margem === 'verde'
      ? 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/30'
      : calc.nivel_margem === 'amarelo'
      ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
      : 'bg-[#ef4444]/15 text-[#ef4444] border-[#ef4444]/30';

  return (
    <div className="space-y-4 pb-6">
      {/* BLOCO 1: GRADE DE CAMISETAS */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Grade de Camisetas</h2>
            <p className="text-xs text-slate-400">
              Plus Size (GG/G1) calcula +30% de malha automaticamente
            </p>
          </div>
          <span className="rounded-full bg-[#0284c7]/15 border border-[#0284c7]/30 px-2.5 py-1 text-xs font-semibold text-[#38bdf8]">
            {calc.total_pecas} pçs
          </span>
        </div>

        <div className="grid grid-cols-5 gap-2">
          {TAMANHOS.map((tam) => {
            const isPlus = tam === 'GG' || tam === 'G1';
            return (
              <div
                key={tam}
                className={`rounded-xl border p-2 flex flex-col items-center gap-1.5 ${
                  isPlus
                    ? 'bg-slate-900/90 border-amber-500/30'
                    : 'bg-slate-900/60 border-slate-800'
                }`}
              >
                <span className="text-[11px] font-bold tracking-wide text-slate-300">
                  {tam}
                  {isPlus && <span className="text-amber-400 ml-0.5">*</span>}
                </span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  aria-label={`Quantidade ${tam}`}
                  value={grade[tam] === 0 ? '' : grade[tam]}
                  placeholder="0"
                  onChange={(e) =>
                    setGrade((prev) => ({
                      ...prev,
                      [tam]: Math.max(0, parseInt(e.target.value || '0', 10) || 0),
                    }))
                  }
                  className="w-full text-center text-lg font-bold bg-transparent text-white focus:outline-none"
                />
                <div className="flex items-center gap-1 w-full justify-between">
                  <button
                    type="button"
                    onClick={() => ajustarTamanho(tam, -1)}
                    aria-label={`Diminuir ${tam}`}
                    className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-300"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => ajustarTamanho(tam, 1)}
                    aria-label={`Aumentar ${tam}`}
                    className="h-7 w-7 rounded-lg bg-slate-800 hover:bg-slate-700 active:scale-95 flex items-center justify-center text-slate-200"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-2.5 pt-1">
          <label className="block">
            <span className="text-[11px] font-medium text-slate-400">Malha (R$/kg)</span>
            <input
              type="number"
              step="0.01"
              min={0}
              inputMode="decimal"
              value={custoMalhaKg}
              onChange={(e) => setCustoMalhaKg(parseFloat(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm font-semibold text-white focus:border-[#0284c7] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-slate-400">Rendim. (pç/kg)</span>
            <input
              type="number"
              step="0.1"
              min={0.5}
              inputMode="decimal"
              value={rendimentoKg}
              onChange={(e) => setRendimentoKg(parseFloat(e.target.value) || 4.5)}
              className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm font-semibold text-white focus:border-[#0284c7] focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-medium text-slate-400">Estampa+Cost.</span>
            <input
              type="number"
              step="0.5"
              min={0}
              inputMode="decimal"
              value={custoEstampaCostura}
              onChange={(e) => setCustoEstampaCostura(parseFloat(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm font-semibold text-white focus:border-[#0284c7] focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* BLOCO 2: BRINDES (OPCIONAL / EXPANSÍVEL) */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800/80 overflow-hidden">
        <button
          type="button"
          onClick={() => setBrindesAberto((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2.5">
            <Gift className="w-4 h-4 text-[#0284c7]" />
            <span className="text-sm font-semibold text-slate-100">
              Brindes {brindes.length > 0 ? `(${brindes.length})` : '(Opcional)'}
            </span>
          </div>
          {brindesAberto ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {brindesAberto && (
          <div className="px-4 pb-4 space-y-3 border-t border-slate-800/80 pt-3">
            <div className="flex flex-wrap gap-2">
              {PRESETS_BRINDES.map((preset) => (
                <button
                  key={preset.nome}
                  type="button"
                  onClick={() => adicionarBrinde(preset)}
                  className="rounded-full bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5 text-[#0284c7]" />
                  {preset.nome.split(' ')[0]}
                </button>
              ))}
              <button
                type="button"
                onClick={() => adicionarBrinde()}
                className="rounded-full bg-[#0284c7]/15 border border-[#0284c7]/30 px-3 py-1.5 text-xs font-medium text-[#38bdf8] flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Brinde
              </button>
            </div>

            {brindes.map((b) => (
              <div
                key={b.id}
                className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 space-y-2.5"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={b.nome}
                    onChange={(e) => atualizarBrinde(b.id, 'nome', e.target.value)}
                    placeholder="Nome do brinde"
                    className="flex-1 bg-transparent text-sm font-semibold text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removerBrinde(b.id)}
                    aria-label="Remover brinde"
                    className="p-1.5 text-slate-400 hover:text-[#ef4444]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-slate-400">Qtd</span>
                    <input
                      type="number"
                      min={0}
                      inputMode="numeric"
                      value={b.qtd}
                      onChange={(e) =>
                        atualizarBrinde(b.id, 'qtd', parseInt(e.target.value || '0', 10) || 0)
                      }
                      className="mt-1 w-full rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-400">Custo un.</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      inputMode="decimal"
                      value={b.custo_unit}
                      onChange={(e) =>
                        atualizarBrinde(b.id, 'custo_unit', parseFloat(e.target.value) || 0)
                      }
                      className="mt-1 w-full rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-400">Venda un.</span>
                    <input
                      type="number"
                      step="0.01"
                      min={0}
                      inputMode="decimal"
                      value={b.preco_unit}
                      onChange={(e) =>
                        atualizarBrinde(b.id, 'preco_unit', parseFloat(e.target.value) || 0)
                      }
                      className="mt-1 w-full rounded-lg bg-slate-800/80 px-2.5 py-1.5 text-sm font-semibold text-white focus:outline-none"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* BLOCO 3: RESUMO FINANCEIRO DO PEDIDO */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Resumo Financeiro</h2>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${badgeMargemClass}`}>
            Margem {calc.margem_percentual.toFixed(1)}%
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-slate-900/80 border border-slate-800/80 p-3">
            <span className="text-[11px] text-slate-400 block">Malha necessária</span>
            <span className="text-base font-bold text-slate-100">
              {calc.peso_total_kg.toFixed(2)} kg
            </span>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-slate-800/80 p-3">
            <span className="text-[11px] text-slate-400 block">Custo Total Produção</span>
            <span className="text-base font-bold text-[#ef4444]">
              {formatBRL(calc.custo_total_producao)}
            </span>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-slate-800/80 p-3">
            <span className="text-[11px] text-slate-400 block">Sugerido P–G</span>
            <span className="text-base font-bold text-[#38bdf8]">
              {formatBRL(calc.preco_sugerido_pg)}/un
            </span>
          </div>
          <div className="rounded-xl bg-slate-900/80 border border-amber-500/20 p-3">
            <span className="text-[11px] text-amber-300/90 block">Sugerido GG / G1</span>
            <span className="text-base font-bold text-amber-400">
              {formatBRL(calc.preco_sugerido_plus)}/un
            </span>
          </div>
        </div>

        <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3.5 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Lucro Líquido Estimado</span>
            <span
              className={`text-xl font-extrabold ${
                calc.lucro_liquido >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'
              }`}
            >
              {formatBRL(calc.lucro_liquido)}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] text-slate-400 block">Total Venda</span>
            <span className="text-lg font-bold text-white">
              {formatBRL(calc.valor_venda_final)}
            </span>
          </div>
        </div>

        {/* Dados rápidos para fechar o pedido */}
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={clienteNome}
            onChange={(e) => setClienteNome(e.target.value)}
            placeholder="Nome do cliente"
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284c7] focus:outline-none"
          />
          <input
            type="number"
            step="0.01"
            inputMode="decimal"
            value={precoFechadoManual}
            onChange={(e) => setPrecoFechadoManual(e.target.value)}
            placeholder={`Fechado (${calc.valor_venda_sugerido.toFixed(0)})`}
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284c7] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="tel"
            value={clienteWhatsapp}
            onChange={(e) => setClienteWhatsapp(e.target.value)}
            placeholder="WhatsApp (opcional)"
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284c7] focus:outline-none"
          />
          <input
            type="date"
            aria-label="Data de entrega"
            value={dataEntrega}
            onChange={(e) => setDataEntrega(e.target.value)}
            className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white focus:border-[#0284c7] focus:outline-none"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={lancarSinal50}
            onChange={(e) => setLancarSinal50(e.target.checked)}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-[#10b981]"
          />
          Já lançar sinal de 50% ({formatBRL(calc.valor_venda_final * 0.5)}) no caixa ao salvar
        </label>

        {salvoMsg && (
          <div className="rounded-xl bg-[#10b981]/15 border border-[#10b981]/30 px-3 py-2 text-xs font-semibold text-[#10b981] text-center">
            {salvoMsg}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopiarWhatsApp}
            className="rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-[0.98] py-3.5 px-3 text-xs sm:text-sm font-semibold text-slate-100 flex items-center justify-center gap-2 transition"
          >
            {copiado ? (
              <>
                <Check className="w-4 h-4 text-[#10b981]" />
                Copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#38bdf8]" />
                Copiar Orçamento WhatsApp
              </>
            )}
          </button>

          <button
            type="button"
            disabled={salvando || (calc.total_pecas === 0 && brindes.length === 0)}
            onClick={handleSalvar}
            className="rounded-xl bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-50 active:scale-[0.98] py-3.5 px-3 text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2 transition"
          >
            <Save className="w-4 h-4" />
            {salvando ? 'Salvando...' : 'Salvar Pedido'}
          </button>
        </div>
      </section>
    </div>
  );
}
