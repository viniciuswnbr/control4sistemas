export type TamanhoInfantil = '01' | '02' | '04' | '06' | '08' | '10' | '12' | '14' | '16';

export type TamanhoAdulto = 'PP' | 'P' | 'M' | 'G' | 'GG' | 'EG' | 'G1' | 'G2' | 'G3';

export type TamanhoVestuario = TamanhoInfantil | TamanhoAdulto;

export type GradeQuantidades = Partial<Record<TamanhoVestuario, number>>;

export type ProductCategory =
  | 'vestuario_infantil'
  | 'vestuario_adulto'
  | 'moletom'
  | 'brindes_grafica';

export type TamanhoGrade = 'P' | 'M' | 'G' | 'GG' | 'G1';

export type GradeCamisetas = Record<TamanhoGrade, number>;

export interface BrindeItem {
  id: string;
  nome: string;
  qtd: number;
  custo_unit: number;
  preco_unit: number;
}

export type StatusPedido = 'orcamento' | 'producao' | 'pronto' | 'entregue';

export type TecidoTipo = 'PV' | 'PF' | '30.1 fio' | 'Piquet' | 'Dry' | 'Crepp' | 'Moletom';

export type GolaTipo = 'Careca' | 'V' | 'Viés' | 'Polo';

export type TipoEstampa = 'Silkscreen' | 'Sublimação' | 'DTF' | 'Bordado';

export type LocalEstampa = 'Frente' | 'Costa' | 'Frente e Costa' | 'Manga';

export type FormaPagamento = 'Dinheiro' | 'Pix' | 'Cartão';

export interface CoresPeca {
  corpo: string;
  manga: string;
  gola: string;
}

export interface ItemPedidoOS {
  id: string;
  categoria?: ProductCategory;
  modelo?: string;
  descricao_livre?: string;
  especificacao?: string;
  grade_tamanhos?: GradeQuantidades;
  quantidade: number;
  produto_grade: string;
  valor_unitario: number;
  subtotal: number;
}

export interface ChecklistProducao {
  tecido: boolean;
  arte: boolean;
  costureira: boolean;
  estampa: boolean;
  embalada: boolean;
}

export interface InsumosConfig {
  malha_base_unit: number;
  dtf_metro_valor: number;
  dtf_largura_rolo_cm: number;
  dtf_margem_corte_cm: number;
  custo_silkscreen_unit: number;
  custo_sublimacao_unit: number;
  custo_bordado_unit: number;
}

export type DtfPresetId = 'peito_10x10' | 'frente_a4' | 'costas_a3' | 'personalizado';

export interface EstampariaTenant {
  id: string;
  slug: string;
  nome_empresa: string;
  whatsapp: string | null;
}

export interface EstampariaPedido {
  id: string;
  tenant_id: string;
  numero_os: number;
  cliente_nome: string;
  cliente_whatsapp: string | null;
  status: StatusPedido;
  data_pedido: string;
  data_entrega: string | null;
  grade: GradeCamisetas;
  brindes: Omit<BrindeItem, 'id'>[];
  custo_malha_kg: number;
  rendimento_kg: number;
  custo_producao_total: number;
  valor_venda_total: number;
  valor_pago: number;
  created_at: string;
  // Campos operacionais da OS Digital (Espelho do Talão Físico)
  tecido: TecidoTipo;
  gola: GolaTipo;
  cores_peca: CoresPeca;
  tipo_estampa: TipoEstampa;
  local_estampa: LocalEstampa;
  cores_estampa: string[];
  obs_costura: string;
  costureira?: string;
  itens: ItemPedidoOS[];
  forma_pagamento: FormaPagamento;
  checklist_producao: ChecklistProducao;
  custo_malha_unit_estimado?: number;
  custo_estampa_unit_estimado?: number;
  dtf_dimensao_cm?: {
    largura: number;
    altura: number;
    presetLabel?: string;
  } | null;
  origem?: 'crm' | 'vitrine';
  tracking_token?: string;
  vitrine_arte_ref?: string;
  idempotency_key?: string;
}

export type TipoLancamento = 'entrada' | 'saida';

export type CategoriaFinanceira =
  | 'Venda Pedido'
  | 'Malha / Tecido'
  | 'Canecas / Brindes'
  | 'Tinta / DTF / Insumos'
  | 'Costura / Terceiros'
  | 'Conta Fixa / Outros';

export interface EstampariaLancamento {
  id: string;
  tenant_id: string;
  pedido_id: string | null;
  tipo: TipoLancamento;
  categoria: CategoriaFinanceira;
  descricao: string;
  valor: number;
  data_lancamento: string;
  created_at: string;
}

export type CategoriaFornecedor =
  | 'Malha Rolo'
  | 'Camiseta Lisa'
  | 'Brindes'
  | 'DTF / Insumos';

export interface EstampariaFornecedor {
  id: string;
  tenant_id: string;
  nome: string;
  categoria: CategoriaFornecedor;
  contato_whatsapp: string | null;
  preco_ref: number;
  unidade: 'kg' | 'un' | 'm';
  nota_qualidade: number;
  observacao_curta: string | null;
}
