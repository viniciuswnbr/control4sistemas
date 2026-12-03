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
  data_entrega: string | null;
  grade: GradeCamisetas;
  brindes: Omit<BrindeItem, 'id'>[];
  custo_malha_kg: number;
  rendimento_kg: number;
  custo_producao_total: number;
  valor_venda_total: number;
  valor_pago: number;
  created_at: string;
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
