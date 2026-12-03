import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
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
      {/* 3 CARDS NO TOPO */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Entradas (Recebido)
          </span>
          <span className="text-lg font-extrabold text-[#10b981]">
            {formatBRL(resumo.entradas)}
          </span>
        </div>
        <div className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-3.5">
          <span className="text-[11px] font-medium text-slate-400 block">
            Gastos & Custos
          </span>
          <span className="text-lg font-extrabold text-[#ef4444]">
            {formatBRL(resumo.saidas)}
          </span>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0f172a] border border-[#0284c7]/40 p-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-slate-400 block">
            Lucro Real no Bolso
          </span>
          <span
            className={`text-2xl font-extrabold ${
              resumo.lucro >= 0 ? 'text-[#10b981]' : 'text-[#ef4444]'
            }`}
          >
            {formatBRL(resumo.lucro)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setModalAberto(true)}
          className="rounded-xl bg-[#ef4444] hover:bg-red-600 active:scale-[0.98] px-3.5 py-2.5 text-xs font-bold text-white flex items-center gap-1.5 transition"
        >
          <Plus className="w-4 h-4" />
          Lançar Gasto / Custo
        </button>
      </div>

      {/* GRÁFICO DE BARRAS SIMPLES (CSS PURO) */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-4 space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Gastos por Categoria
        </h2>
        <div className="space-y-2.5">
          {gastosPorCategoria.lista.map((item) => {
            const pct = Math.round((item.total / gastosPorCategoria.max) * 100);
            return (
              <div key={item.cat} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">{item.cat}</span>
                  <span className="font-semibold text-slate-200">
                    {formatBRL(item.total)}
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-900 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#ef4444]/80 transition-all duration-300"
                    style={{ width: `${item.total > 0 ? Math.max(4, pct) : 0}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* EXTRATO CRONOLÓGICO LIMPO */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100">Extrato</h2>
          <div className="flex gap-1.5">
            {(['todos', 'entrada', 'saida'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFiltro(f)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  filtro === f
                    ? 'bg-[#0284c7] text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f === 'todos' ? 'Todos' : f === 'entrada' ? 'Entradas' : 'Gastos'}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-800/80">
          {extratoFiltrado.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-500">
              Nenhum lançamento encontrado.
            </p>
          ) : (
            extratoFiltrado.map((l) => (
              <div key={l.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-100 truncate">
                    {l.descricao}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {formatData(l.data_lancamento)} • {l.categoria}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-bold ${
                      l.tipo === 'entrada' ? 'text-[#10b981]' : 'text-[#ef4444]'
                    }`}
                  >
                    {l.tipo === 'entrada' ? '+' : '-'} {formatBRL(Number(l.valor))}
                  </span>
                  <button
                    type="button"
                    aria-label="Excluir lançamento"
                    onClick={() => onExcluirLancamento(l.id)}
                    className="p-1 text-slate-500 hover:text-[#ef4444]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* GAVETA DISCRETA: FORNECEDORES & PREÇOS DE REFERÊNCIA */}
      <section className="rounded-2xl bg-[#0f172a] border border-slate-800/80 overflow-hidden">
        <button
          type="button"
          onClick={() => setFornecedoresAberto((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <div className="flex items-center gap-2">
            <Store className="w-4 h-4 text-[#0284c7]" />
            <span className="text-sm font-semibold text-slate-200">
              Fornecedores & Preços de Referência ({fornecedores.length})
            </span>
          </div>
          {fornecedoresAberto ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {fornecedoresAberto && (
          <div className="px-4 pb-4 space-y-2.5 border-t border-slate-800/80 pt-3">
            {fornecedores.map((f) => (
              <div
                key={f.id}
                className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {f.nome}
                    </span>
                    <span className="text-[10px] rounded-full bg-slate-800 px-2 py-0.5 text-slate-300">
                      {f.categoria}
                    </span>
                  </div>
                  {f.observacao_curta && (
                    <p className="text-xs text-slate-400 truncate mt-0.5">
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
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-sm font-extrabold text-[#10b981] block">
                    {formatBRL(Number(f.preco_ref))}
                  </span>
                  <span className="text-[11px] text-slate-400">por {f.unidade}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MODAL RÁPIDO PARA LANÇAR GASTO */}
      {modalAberto && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSalvarGasto}
            className="w-full max-w-md rounded-2xl bg-[#0f172a] border border-slate-700 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Lançar Gasto / Custo</h3>
              <button
                type="button"
                onClick={() => setModalAberto(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-xs text-slate-400">Valor (R$)</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  inputMode="decimal"
                  value={valorInput}
                  onChange={(e) => setValorInput(e.target.value)}
                  placeholder="0,00"
                  className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-base font-bold text-white focus:border-[#0284c7] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-xs text-slate-400">Data</span>
                <input
                  type="date"
                  required
                  value={dataLancamento}
                  onChange={(e) => setDataLancamento(e.target.value)}
                  className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white focus:border-[#0284c7] focus:outline-none"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-xs text-slate-400">Categoria</span>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaFinanceira)}
                className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white focus:border-[#0284c7] focus:outline-none"
              >
                {CATEGORIAS_GASTO.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs text-slate-400">Descrição curta</span>
              <input
                type="text"
                required
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Rolo 15kg PV Brás"
                className="mt-1 w-full rounded-xl bg-slate-900 border border-slate-800 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#0284c7] focus:outline-none"
              />
            </label>

            <button
              type="submit"
              disabled={salvando}
              className="w-full rounded-xl bg-[#ef4444] hover:bg-red-600 py-3 text-sm font-bold text-white transition"
            >
              {salvando ? 'Salvando...' : 'Confirmar Gasto'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
