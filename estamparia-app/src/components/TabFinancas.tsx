import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Plus,
  Star,
  Store,
  Trash2,
  X,
} from 'lucide-react';
import type {
  CategoriaFinanceira,
  EstampariaFornecedor,
  EstampariaLancamento,
} from '../types/estamparia';
import { formatBRL } from '../utils/estampariaCalc';

interface TabFinancasProps {
  lancamentos: EstampariaLancamento[];
  fornecedores: EstampariaFornecedor[];
  onCriarGasto: (payload: {
    tipo: 'saida';
    categoria: CategoriaFinanceira;
    descricao: string;
    valor: number;
    data_lancamento: string;
    pedido_id: null;
  }) => Promise<void>;
  onExcluirLancamento: (id: string) => Promise<void>;
  onExportarCSV: () => void;
  onExportarJSON: () => void;
}

const CATEGORIAS_GASTO: CategoriaFinanceira[] = [
  'Malha / Tecido',
  'Canecas / Brindes',
  'Tinta / DTF / Insumos',
  'Costura / Terceiros',
  'Conta Fixa / Outros',
];

export function TabFinancas({
  lancamentos,
  fornecedores,
  onCriarGasto,
  onExcluirLancamento,
  onExportarCSV,
  onExportarJSON,
}: TabFinancasProps) {
  const [filtro, setFiltro] = useState<'todos' | 'entrada' | 'saida'>('todos');
  const [modalAberto, setModalAberto] = useState<boolean>(false);
  const [fornecedoresAberto, setFornecedoresAberto] = useState<boolean>(false);

  const [valorInput, setValorInput] = useState<string>('');
  const [categoria, setCategoria] = useState<CategoriaFinanceira>('Malha / Tecido');
  const [descricao, setDescricao] = useState<string>('');
  const [dataLancamento, setDataLancamento] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [salvando, setSalvando] = useState<boolean>(false);

  const resumo = useMemo(() => {
    const entradas = lancamentos
      .filter((l) => l.tipo === 'entrada')
      .reduce((acc, l) => acc + Number(l.valor), 0);
    const saidas = lancamentos
      .filter((l) => l.tipo === 'saida')
      .reduce((acc, l) => acc + Number(l.valor), 0);
    return {
      entradas,
      saidas,
      lucro: entradas - saidas,
    };
  }, [lancamentos]);

  const gastosPorCategoria = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const cat of CATEGORIAS_GASTO) mapa.set(cat, 0);
    for (const l of lancamentos) {
      if (l.tipo === 'saida') {
        mapa.set(l.categoria, (mapa.get(l.categoria) || 0) + Number(l.valor));
      }
    }
    const lista = Array.from(mapa.entries()).map(([cat, total]) => ({ cat, total }));
    const max = Math.max(...lista.map((item) => item.total), 1);
    return { lista, max };
  }, [lancamentos]);

  const extratoFiltrado = useMemo(() => {
    if (filtro === 'todos') return lancamentos;
    return lancamentos.filter((l) => l.tipo === filtro);
  }, [lancamentos, filtro]);

  const handleSalvarGasto = async (e: React.FormEvent) => {
    e.preventDefault();
    const valorNum = parseFloat(valorInput.replace(',', '.'));
    if (!valorNum || valorNum <= 0 || !descricao.trim()) return;
    setSalvando(true);
    try {
      await onCriarGasto({
        tipo: 'saida',
        categoria,
        descricao: descricao.trim(),
        valor: valorNum,
        data_lancamento: dataLancamento,
        pedido_id: null,
      });
      setValorInput('');
      setDescricao('');
      setModalAberto(false);
    } finally {
      setSalvando(false);
    }
  };

  const formatData = (iso: string) => {
    const [, mes, dia] = iso.split('-');
    return `${dia}/${mes}`;
  };

  return (
    <div className="space-y-4 pb-6">
      {/* 2 CARDS DE RESUMO */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-3.5">
          <span className="text-[11px] font-semibold text-slate-500 block">
            Entradas (Recebido)
          </span>
          <span className="text-lg font-extrabold text-emerald-600">
            {formatBRL(resumo.entradas)}
          </span>
        </div>
        <div className="rounded-2xl bg-white border border-slate-200 shadow-xs p-3.5">
          <span className="text-[11px] font-semibold text-slate-500 block">
            Gastos & Custos
          </span>
          <span className="text-lg font-extrabold text-red-600">
            {formatBRL(resumo.saidas)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-[#082F49] text-white p-4 flex items-center justify-between shadow-sm">
        <div>
          <span className="text-xs font-medium text-sky-200 block">
            Saldo Líquido em Caixa
          </span>
          <span
            className={`text-2xl font-extrabold ${
              resumo.lucro >= 0 ? 'text-emerald-300' : 'text-red-300'
            }`}
          >
            {formatBRL(resumo.lucro)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="rounded-xl bg-[#0284C7] hover:bg-[#0369a1] active:scale-[0.98] px-3.5 py-2.5 text-xs font-bold text-white flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          Lançar Gasto
        </button>
      </div>

      {/* GRÁFICO DE BARRAS SIMPLES */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3">
        <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#082F49]">
          Gastos por Categoria
        </h2>
        <div className="space-y-2.5">
          {gastosPorCategoria.lista.map((item) => {
            const pct = Math.round((item.total / gastosPorCategoria.max) * 100);
            return (
              <div key={item.cat} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 font-medium">{item.cat}</span>
                  <span className="font-bold text-[#082F49]">
                    {formatBRL(item.total)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#0284C7] transition-all duration-300"
                    style={{ width: `${item.total > 0 ? Math.max(4, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* EXTRATO CRONOLÓGICO */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-[#082F49]">Extrato</h2>
          <div className="flex gap-1.5">
            {(['todos', 'entrada', 'saida'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFiltro(f)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                  filtro === f
                    ? 'bg-[#082F49] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f === 'todos' ? 'Todos' : f === 'entrada' ? 'Entradas' : 'Gastos'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {extratoFiltrado.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">
              Nenhum lançamento ainda — os sinais das OS e gastos lançados aparecem aqui.
            </p>
          ) : (
            extratoFiltrado.map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {l.descricao}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {formatData(l.data_lancamento)} • {l.categoria}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-extrabold ${
                      l.tipo === 'entrada' ? 'text-emerald-600' : 'text-red-600'
                    }`}
                  >
                    {l.tipo === 'entrada' ? '+' : '-'} {formatBRL(Number(l.valor))}
                  </span>
                  <button
                    type="button"
                    aria-label="Excluir lançamento"
                    onClick={() => onExcluirLancamento(l.id)}
                    className="p-1 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* BACKUP E EXPORTAÇÃO */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Garantia dos seus dados
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportarCSV}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2.5 text-xs font-bold text-[#082F49] transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#0284C7]" />
            Exportar CSV
          </button>
          <button
            type="button"
            onClick={onExportarJSON}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-2.5 text-xs font-bold text-[#082F49] transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#0284C7]" />
            Backup JSON
          </button>
        </div>
      </section>

      {/* FORNECEDORES */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => setFornecedoresAberto((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#0284C7]" />
            <span className="text-sm font-bold text-[#082F49]">
              Fornecedores & Referências ({fornecedores.length})
            </span>
          </div>
          {fornecedoresAberto ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {fornecedoresAberto && (
          <div className="px-4 pb-4 space-y-2.5 border-t border-slate-100 pt-3">
            {fornecedores.map((f) => (
              <div
                key={f.id}
                className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#082F49] truncate">
                      {f.nome}
                    </span>
                    <span className="text-[10px] rounded-full bg-white border border-slate-200 px-2 py-0.5 text-slate-600 font-semibold">
                      {f.categoria}
                    </span>
                  </div>
                  {f.observacao_curta && (
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {f.observacao_curta}
                    </p>
                  )}
                  <div className="flex items-center gap-0.5 mt-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3 h-3 ${
                          n <= f.nota_qualidade
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-extrabold text-emerald-700 block">
                    {formatBRL(Number(f.preco_ref))}
                  </span>
                  <span className="text-[11px] text-slate-500">por {f.unidade}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL LANÇAR GASTO */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSalvarGasto}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#082F49]">
                Lançar Gasto / Custo
              </h3>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Valor (R$)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  inputMode="decimal"
                  value={valorInput}
                  onChange={(e) => setValorInput(e.target.value)}
                  placeholder="0,00"
                  className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-base font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-slate-600">Data</span>
                <input
                  type="date"
                  required
                  value={dataLancamento}
                  onChange={(e) => setDataLancamento(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Categoria</span>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaFinanceira)}
                className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
              >
                {CATEGORIAS_GASTO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-slate-600">Descrição curta</span>
              <input
                type="text"
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Rolo DTF 57cm x 5m"
                className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-semibold text-[#082F49] placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={salvando}
              className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369a1] py-3 text-sm font-extrabold text-white transition"
            >
              {salvando ? 'Salvando...' : 'Confirmar Gasto'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
