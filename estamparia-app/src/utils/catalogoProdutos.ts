import type {
  GradeQuantidades,
  ItemPedidoOS,
  ProductCategory,
  TamanhoAdulto,
  TamanhoInfantil,
  TamanhoVestuario,
} from '../types/estamparia';

export const GRADE_INFANTIL: readonly TamanhoInfantil[] = [
  '01',
  '02',
  '04',
  '06',
  '08',
  '10',
  '12',
  '14',
  '16',
];

export const GRADE_ADULTO: readonly TamanhoAdulto[] = [
  'PP',
  'P',
  'M',
  'G',
  'GG',
  'EG',
  'G1',
  'G2',
  'G3',
];

export const GRADE_TODAS_ORDENADAS: readonly TamanhoVestuario[] = [
  ...GRADE_INFANTIL,
  ...GRADE_ADULTO,
];

export const OUTROS_PRODUTOS_MODELO = 'Outros Produtos Personalizados';

export interface CategoriaCatalogoConfig {
  id: ProductCategory;
  label: string;
  shortLabel: string;
  temGrade: boolean;
  modelos: readonly string[];
  tamanhosInfantis: readonly TamanhoInfantil[];
  tamanhosAdultos: readonly TamanhoAdulto[];
  precoSugerido: number;
}

export const CATALOGO_PRODUTOS: Record<ProductCategory, CategoriaCatalogoConfig> = {
  vestuario_infantil: {
    id: 'vestuario_infantil',
    label: 'Vestuário Infantil',
    shortLabel: 'Infantil',
    temGrade: true,
    modelos: ['Camiseta', 'Regata'],
    tamanhosInfantis: GRADE_INFANTIL,
    tamanhosAdultos: [],
    precoSugerido: 38,
  },
  vestuario_adulto: {
    id: 'vestuario_adulto',
    label: 'Vestuário Adulto',
    shortLabel: 'Adulto',
    temGrade: true,
    modelos: ['Camiseta', 'Regata', 'Babylook', 'Polo'],
    tamanhosInfantis: [],
    tamanhosAdultos: GRADE_ADULTO,
    precoSugerido: 42,
  },
  moletom: {
    id: 'moletom',
    label: 'Moletom',
    shortLabel: 'Moletom',
    temGrade: true,
    modelos: [
      'Moletom com Capuz e Bolso Canguru',
      'Moletom sem Capuz com Bolso Lateral',
    ],
    tamanhosInfantis: GRADE_INFANTIL,
    tamanhosAdultos: GRADE_ADULTO,
    precoSugerido: 95,
  },
  brindes_grafica: {
    id: 'brindes_grafica',
    label: 'Brindes / Gráfica',
    shortLabel: 'Brindes / Gráfica',
    temGrade: false,
    modelos: [
      'Caneca',
      'Banner',
      'Cartão de Visitas',
      OUTROS_PRODUTOS_MODELO,
    ],
    tamanhosInfantis: [],
    tamanhosAdultos: [],
    precoSugerido: 28,
  },
};

export const CATEGORIAS_CATALOGO: readonly CategoriaCatalogoConfig[] = [
  CATALOGO_PRODUTOS.vestuario_adulto,
  CATALOGO_PRODUTOS.vestuario_infantil,
  CATALOGO_PRODUTOS.moletom,
  CATALOGO_PRODUTOS.brindes_grafica,
];

export function getTamanhosPermitidos(categoria: ProductCategory): TamanhoVestuario[] {
  const cfg = CATALOGO_PRODUTOS[categoria];
  return [...cfg.tamanhosInfantis, ...cfg.tamanhosAdultos];
}

export function sanitizarGradeParaCategoria(
  categoria: ProductCategory,
  grade?: GradeQuantidades
): GradeQuantidades {
  const permitidos = new Set<TamanhoVestuario>(getTamanhosPermitidos(categoria));
  const limpa: GradeQuantidades = {};
  if (!grade) return limpa;

  for (const tam of GRADE_TODAS_ORDENADAS) {
    if (!permitidos.has(tam)) continue;
    const qtd = Math.max(0, Math.floor(Number(grade[tam]) || 0));
    if (qtd > 0) {
      limpa[tam] = qtd;
    }
  }
  return limpa;
}

export function somarGrade(grade?: GradeQuantidades): number {
  if (!grade) return 0;
  return Object.values(grade).reduce((acc, v) => acc + Math.max(0, Math.floor(Number(v) || 0)), 0);
}

export function formatarQuebraTamanhos(
  categoria?: ProductCategory,
  grade?: GradeQuantidades
): string {
  if (!grade) return '';
  const permitidos = categoria
    ? new Set<TamanhoVestuario>(getTamanhosPermitidos(categoria))
    : new Set<TamanhoVestuario>(GRADE_TODAS_ORDENADAS);

  const partes: string[] = [];
  for (const tam of GRADE_TODAS_ORDENADAS) {
    if (!permitidos.has(tam)) continue;
    const qtd = Math.max(0, Math.floor(Number(grade[tam]) || 0));
    if (qtd > 0) {
      partes.push(`${qtd}x ${tam}`);
    }
  }
  return partes.join(', ');
}

export function getNomeProdutoItem(
  item: Pick<ItemPedidoOS, 'categoria' | 'modelo' | 'descricao_livre' | 'produto_grade'>
): string {
  if (!item.categoria) return item.produto_grade;
  const cfg = CATALOGO_PRODUTOS[item.categoria];
  if (item.categoria === 'brindes_grafica') {
    if (item.modelo === OUTROS_PRODUTOS_MODELO && item.descricao_livre?.trim()) {
      return item.descricao_livre.trim();
    }
    return item.modelo || cfg.modelos[0];
  }
  return item.modelo || cfg.modelos[0];
}

export function formatarDescricaoItemOS(
  item: Pick<
    ItemPedidoOS,
    'categoria' | 'modelo' | 'descricao_livre' | 'especificacao' | 'grade_tamanhos' | 'quantidade' | 'produto_grade'
  >
): string {
  if (!item.categoria) return item.produto_grade;
  const cfg = CATALOGO_PRODUTOS[item.categoria];
  const nome = getNomeProdutoItem(item);

  if (!cfg.temGrade) {
    const spec = item.especificacao?.trim();
    return spec ? `${nome} — ${spec}` : nome;
  }

  const quebra = formatarQuebraTamanhos(item.categoria, item.grade_tamanhos);
  const total = somarGrade(item.grade_tamanhos);
  const prefixo =
    item.categoria === 'moletom' ? nome : `${nome} (${cfg.shortLabel})`;

  if (quebra) {
    return `${prefixo} | ${quebra} (Total: ${total} un.)`;
  }
  return prefixo;
}

export function recalcularItemOS(item: ItemPedidoOS): ItemPedidoOS {
  const unit = Math.max(0, Number(item.valor_unitario) || 0);
  if (item.categoria) {
    const cfg = CATALOGO_PRODUTOS[item.categoria];
    if (cfg.temGrade) {
      const gradeLimpa = sanitizarGradeParaCategoria(item.categoria, item.grade_tamanhos);
      const quantidade = somarGrade(gradeLimpa);
      const atualizado: ItemPedidoOS = {
        ...item,
        grade_tamanhos: gradeLimpa,
        quantidade,
        subtotal: Math.round((quantidade * unit + Number.EPSILON) * 100) / 100,
      };
      atualizado.produto_grade = formatarDescricaoItemOS(atualizado);
      return atualizado;
    }
    const quantidade = Math.max(0, Math.floor(Number(item.quantidade) || 0));
    const atualizado: ItemPedidoOS = {
      ...item,
      grade_tamanhos: undefined,
      quantidade,
      subtotal: Math.round((quantidade * unit + Number.EPSILON) * 100) / 100,
    };
    atualizado.produto_grade = formatarDescricaoItemOS(atualizado);
    return atualizado;
  }

  const quantidade = Math.max(0, Math.floor(Number(item.quantidade) || 0));
  return {
    ...item,
    quantidade,
    subtotal: Math.round((quantidade * unit + Number.EPSILON) * 100) / 100,
  };
}

export function criarItemCatalogo(params: {
  id?: string;
  categoria: ProductCategory;
  modelo?: string;
  descricao_livre?: string;
  especificacao?: string;
  grade_tamanhos?: GradeQuantidades;
  quantidade?: number;
  valor_unitario?: number;
}): ItemPedidoOS {
  const cfg = CATALOGO_PRODUTOS[params.categoria];
  const modeloValido =
    params.modelo && cfg.modelos.includes(params.modelo)
      ? params.modelo
      : cfg.modelos[0];

  const base: ItemPedidoOS = {
    id: params.id || `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    categoria: params.categoria,
    modelo: modeloValido,
    descricao_livre: params.descricao_livre,
    especificacao: params.especificacao,
    grade_tamanhos: cfg.temGrade ? params.grade_tamanhos || {} : undefined,
    quantidade: cfg.temGrade ? 0 : Math.max(1, params.quantidade ?? 1),
    produto_grade: '',
    valor_unitario: params.valor_unitario ?? cfg.precoSugerido,
    subtotal: 0,
  };

  return recalcularItemOS(base);
}
