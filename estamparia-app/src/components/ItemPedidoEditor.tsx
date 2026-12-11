import { Trash2 } from 'lucide-react';
import type {
  ItemPedidoOS,
  ProductCategory,
  TamanhoVestuario,
} from '../types/estamparia';
import {
  CATALOGO_PRODUTOS,
  CATEGORIAS_CATALOGO,
  OUTROS_PRODUTOS_MODELO,
  formatarQuebraTamanhos,
  recalcularItemOS,
} from '../utils/catalogoProdutos';
import { formatBRL } from '../utils/estampariaCalc';

interface ItemPedidoEditorProps {
  item: ItemPedidoOS;
  index: number;
  canRemove: boolean;
  onChange: (updated: ItemPedidoOS) => void;
  onRemove: () => void;
}

export function ItemPedidoEditor({
  item,
  index,
  canRemove,
  onChange,
  onRemove,
}: ItemPedidoEditorProps) {
  const categoria: ProductCategory = item.categoria || 'vestuario_adulto';
  const cfg = CATALOGO_PRODUTOS[categoria];
  const modeloAtual =
    item.modelo && cfg.modelos.includes(item.modelo) ? item.modelo : cfg.modelos[0];

  const handleCategoriaChange = (novaCategoria: ProductCategory) => {
    if (novaCategoria === categoria) return;
    const novoCfg = CATALOGO_PRODUTOS[novaCategoria];
    const proximo: ItemPedidoOS = {
      ...item,
      categoria: novaCategoria,
      modelo: novoCfg.modelos[0],
      descricao_livre: novoCfg.temGrade ? undefined : item.descricao_livre,
      especificacao: novoCfg.temGrade ? undefined : item.especificacao,
      grade_tamanhos: novoCfg.temGrade ? item.grade_tamanhos || {} : undefined,
      quantidade: novoCfg.temGrade ? 0 : Math.max(1, item.quantidade || 1),
      valor_unitario: novoCfg.precoSugerido,
    };
    onChange(recalcularItemOS(proximo));
  };

  const handleModeloChange = (novoModelo: string) => {
    if (!cfg.modelos.includes(novoModelo)) return;
    const proximo: ItemPedidoOS = {
      ...item,
      categoria,
      modelo: novoModelo,
      descricao_livre:
        novoModelo === OUTROS_PRODUTOS_MODELO ? item.descricao_livre || '' : undefined,
    };
    onChange(recalcularItemOS(proximo));
  };

  const handleTamanhoChange = (tamanho: TamanhoVestuario, rawValue: string) => {
    const parsed = Math.max(0, parseInt(rawValue || '0', 10) || 0);
    const novaGrade = { ...(item.grade_tamanhos || {}) };
    if (parsed > 0) {
      novaGrade[tamanho] = parsed;
    } else {
      delete novaGrade[tamanho];
    }
    onChange(
      recalcularItemOS({
        ...item,
        categoria,
        modelo: modeloAtual,
        grade_tamanhos: novaGrade,
      })
    );
  };

  const renderGradeInputs = (
    titulo: string,
    tamanhos: readonly TamanhoVestuario[]
  ) => (
    <div className="space-y-1.5">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
        {titulo}
      </span>
      <div className="grid grid-cols-5 sm:grid-cols-9 gap-1.5">
        {tamanhos.map((tam) => {
          const qtd = item.grade_tamanhos?.[tam] || 0;
          return (
            <label
              key={tam}
              className={`rounded-lg border px-1.5 py-1 text-center transition cursor-text ${
                qtd > 0
                  ? 'border-[#0284C7] bg-sky-50/80'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <span
                className={`block text-[10px] font-extrabold leading-tight ${
                  qtd > 0 ? 'text-[#0284C7]' : 'text-slate-500'
                }`}
              >
                {tam}
              </span>
              <input
                type="number"
                min={0}
                inputMode="numeric"
                aria-label={`Quantidade tamanho ${tam}`}
                value={qtd || ''}
                placeholder="0"
                onChange={(e) => handleTamanhoChange(tam, e.target.value)}
                className="mt-0.5 w-full bg-transparent text-center text-xs font-extrabold text-[#082F49] placeholder:text-slate-300 focus:outline-none"
              />
            </label>
          );
        })}
      </div>
    </div>
  );

  const quebraResumo = cfg.temGrade
    ? formatarQuebraTamanhos(categoria, item.grade_tamanhos)
    : '';

  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-3">
      {/* Cabeçalho do Item */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center justify-center rounded-md bg-[#082F49] px-2 py-0.5 text-[10px] font-extrabold text-white">
            Item #{index + 1}
          </span>
          <span className="text-[11px] font-bold text-slate-600">
            {cfg.label}
          </span>
        </div>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            aria-label="Remover item"
            className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 1. Seleção de Categoria (4 linhas) */}
      <div className="space-y-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
          Linha / Categoria
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
          {CATEGORIAS_CATALOGO.map((cat) => {
            const ativo = cat.id === categoria;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoriaChange(cat.id)}
                className={`rounded-lg py-1.5 px-2 text-[11px] font-bold border transition text-center ${
                  ativo
                    ? 'bg-[#0284C7] border-[#0284C7] text-white shadow-xs'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-[#0284C7]/50'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Seleção de Modelo / Produto filtrada pela categoria */}
      <div className="space-y-2">
        <label className="block">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {cfg.temGrade ? 'Modelo' : 'Produto'}
          </span>
          <select
            value={modeloAtual}
            onChange={(e) => handleModeloChange(e.target.value)}
            className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-2 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
          >
            {cfg.modelos.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        {/* Campo livre para Outros Produtos Personalizados */}
        {categoria === 'brindes_grafica' &&
          modeloAtual === OUTROS_PRODUTOS_MODELO && (
            <label className="block">
              <span className="text-[10px] font-semibold text-slate-500 block mb-1">
                Descrição do Produto Personalizado
              </span>
              <input
                type="text"
                value={item.descricao_livre || ''}
                onChange={(e) =>
                  onChange(
                    recalcularItemOS({
                      ...item,
                      categoria,
                      modelo: modeloAtual,
                      descricao_livre: e.target.value,
                    })
                  )
                }
                placeholder="Ex: Chaveiro acrílico, Squeeze 500ml, Adesivo vinil..."
                className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#0284C7] focus:outline-none"
              />
            </label>
          )}
      </div>

      {/* 3. Grade de Tamanhos (Vestuário / Moletom) OU Especificação (Brindes / Gráfica) */}
      {cfg.temGrade ? (
        <div className="space-y-2.5 rounded-xl bg-white/80 border border-slate-200/80 p-2.5">
          {cfg.tamanhosInfantis.length > 0 &&
            renderGradeInputs(
              categoria === 'moletom'
                ? 'Grade Infantil (01 a 16)'
                : 'Grade de Tamanhos (01 a 16)',
              cfg.tamanhosInfantis
            )}
          {cfg.tamanhosAdultos.length > 0 &&
            renderGradeInputs(
              categoria === 'moletom'
                ? 'Grade Adulto (PP a G3)'
                : 'Grade de Tamanhos (PP a G3)',
              cfg.tamanhosAdultos
            )}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 text-[11px]">
            <span className="text-slate-500 font-medium">
              {quebraResumo ? (
                <>
                  Grade: <strong className="text-[#082F49]">{quebraResumo}</strong>
                </>
              ) : (
                'Informe a quantidade nos tamanhos desejados.'
              )}
            </span>
            <span className="rounded-full bg-sky-50 border border-sky-200 px-2 py-0.5 font-extrabold text-[#0284C7]">
              Total: {item.quantidade} un.
            </span>
          </div>
        </div>
      ) : (
        <label className="block">
          <span className="text-[10px] font-semibold text-slate-500 block mb-1">
            Especificação / Medida / Material (opcional)
          </span>
          <input
            type="text"
            value={item.especificacao || ''}
            onChange={(e) =>
              onChange(
                recalcularItemOS({
                  ...item,
                  categoria,
                  modelo: modeloAtual,
                  especificacao: e.target.value,
                })
              )
            }
            placeholder='Ex: "Porcelana 325ml", "Lona 90x120cm", "Couchê 300g"'
            className="w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#0284C7] focus:outline-none"
          />
        </label>
      )}

      {/* 4. Quantidade, Valor Unitário e Subtotal */}
      <div className="grid grid-cols-3 gap-2 items-end">
        {cfg.temGrade ? (
          <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5">
            <span className="text-[10px] font-semibold text-slate-400 block">
              Total Peças
            </span>
            <span className="text-xs font-extrabold text-[#082F49]">
              {item.quantidade} un.
            </span>
          </div>
        ) : (
          <label className="block">
            <span className="text-[10px] font-semibold text-slate-500">
              Quantidade
            </span>
            <input
              type="number"
              min={0}
              inputMode="numeric"
              value={item.quantidade || ''}
              onChange={(e) =>
                onChange(
                  recalcularItemOS({
                    ...item,
                    categoria,
                    modelo: modeloAtual,
                    quantidade: Math.max(0, parseInt(e.target.value || '0', 10) || 0),
                  })
                )
              }
              className="mt-0.5 w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
            />
          </label>
        )}

        <label className="block">
          <span className="text-[10px] font-semibold text-slate-500">
            Valor Unit. (R$)
          </span>
          <input
            type="number"
            step="0.5"
            min={0}
            inputMode="decimal"
            value={item.valor_unitario || ''}
            onChange={(e) =>
              onChange(
                recalcularItemOS({
                  ...item,
                  categoria,
                  modelo: modeloAtual,
                  valor_unitario: Math.max(0, parseFloat(e.target.value) || 0),
                })
              )
            }
            className="mt-0.5 w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
          />
        </label>

        <div className="rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-right">
          <span className="text-[10px] text-slate-400 block">Subtotal</span>
          <span className="text-xs font-extrabold text-[#082F49]">
            {formatBRL(item.subtotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
