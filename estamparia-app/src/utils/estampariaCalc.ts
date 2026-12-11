import type {
  BrindeItem,
  DtfPresetId,
  EstampariaPedido,
  GradeCamisetas,
  InsumosConfig,
  ItemPedidoOS,
  LocalEstampa,
  TipoEstampa,
} from '../types/estamparia';
import { formatarDescricaoItemOS } from './catalogoProdutos';

export const FATOR_PLUS_SIZE = 1.3;
export const MARGEM_SUGERIDA_PADRAO = 0.4; // 40% sobre venda

export const CLAUSULA_LEGAL_SINAL =
  'Obs: Em caso de desistência o valor de sinal pago não será devolvido. Para repor prejuízos com material.';

export const DEFAULT_INSUMOS_CONFIG: InsumosConfig = {
  malha_base_unit: 14.0,
  dtf_metro_valor: 45.0,
  dtf_largura_rolo_cm: 57,
  dtf_margem_corte_cm: 1,
  custo_silkscreen_unit: 4.5,
  custo_sublimacao_unit: 5.0,
  custo_bordado_unit: 12.0,
};

export const DTF_PRESETS: Array<{
  id: DtfPresetId;
  label: string;
  sublabel: string;
  largura: number;
  altura: number;
}> = [
  { id: 'peito_10x10', label: 'Logo Peito', sublabel: '10 × 10 cm', largura: 10, altura: 10 },
  { id: 'frente_a4', label: 'Frente A4', sublabel: '21 × 30 cm', largura: 21, altura: 30 },
  { id: 'costas_a3', label: 'Costas A3', sublabel: '30 × 40 cm', largura: 30, altura: 40 },
  { id: 'personalizado', label: 'Personalizado', sublabel: 'L × A cm', largura: 15, altura: 15 },
];

export type NivelMargem = 'verde' | 'amarelo' | 'vermelho';

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const round3 = (n: number): number => Math.round((n + Number.EPSILON) * 1000) / 1000;

export function classificarMargem(margemPercentual: number): NivelMargem {
  if (margemPercentual >= 35) return 'verde';
  if (margemPercentual >= 20) return 'amarelo';
  return 'vermelho';
}

export interface DtfCalculoResultado {
  largura_cm: number;
  altura_cm: number;
  largura_rolo_cm: number;
  margem_corte_cm: number;
  artes_por_fileira: number;
  fileiras_por_metro: number;
  artes_por_metro: number;
  rotacionado: boolean;
  aproveitamento_pct: number;
  custo_unitario: number;
  area_utilizada_cm2: number;
  area_rolo_metro_cm2: number;
  valido: boolean;
  erro?: string;
}

export function calcularDtf57cm(params: {
  larguraCm: number;
  alturaCm: number;
  valorMetro: number;
  larguraRoloCm?: number;
  margemCorteCm?: number;
}): DtfCalculoResultado {
  const larguraRolo = Math.max(10, params.larguraRoloCm ?? 57);
  const margem = Math.max(0, params.margemCorteCm ?? 1);
  const valorMetro = Math.max(0, params.valorMetro || 0);
  const w = Math.max(0, params.larguraCm || 0);
  const h = Math.max(0, params.alturaCm || 0);
  const areaRoloMetro = larguraRolo * 100;

  if (w <= 0 || h <= 0) {
    return {
      largura_cm: w,
      altura_cm: h,
      largura_rolo_cm: larguraRolo,
      margem_corte_cm: margem,
      artes_por_fileira: 0,
      fileiras_por_metro: 0,
      artes_por_metro: 0,
      rotacionado: false,
      aproveitamento_pct: 0,
      custo_unitario: 0,
      area_utilizada_cm2: 0,
      area_rolo_metro_cm2: areaRoloMetro,
      valido: false,
      erro: 'Informe largura e altura maiores que zero.',
    };
  }

  const avaliarOrientacao = (larg: number, alt: number) => {
    if (larg > larguraRolo) return null;
    const artesPorFileira = Math.max(
      1,
      Math.floor((larguraRolo + margem) / (larg + margem))
    );
    const alturaFileiraCm = alt + margem;
    const fileirasPorMetro = Math.floor((100 + margem) / alturaFileiraCm);
    const custoFileira = valorMetro * (alturaFileiraCm / 100);
    const custoUnitario = round2(custoFileira / artesPorFileira);
    const aproveitamentoPct = round2(
      Math.min(100, ((artesPorFileira * larg * alt) / (larguraRolo * alturaFileiraCm)) * 100)
    );
    return {
      artesPorFileira,
      fileirasPorMetro,
      artesPorMetro: artesPorFileira * fileirasPorMetro,
      custoUnitario,
      aproveitamentoPct,
    };
  };

  const normal = avaliarOrientacao(w, h);
  const rotacionada = avaliarOrientacao(h, w);

  if (!normal && !rotacionada) {
    return {
      largura_cm: w,
      altura_cm: h,
      largura_rolo_cm: larguraRolo,
      margem_corte_cm: margem,
      artes_por_fileira: 0,
      fileiras_por_metro: 0,
      artes_por_metro: 0,
      rotacionado: false,
      aproveitamento_pct: 0,
      custo_unitario: 0,
      area_utilizada_cm2: 0,
      area_rolo_metro_cm2: areaRoloMetro,
      valido: false,
      erro: `Dimensão excede a largura útil do rolo (${larguraRolo} cm).`,
    };
  }

  let escolhida = normal;
  let usouRotacao = false;

  if (!normal && rotacionada) {
    escolhida = rotacionada;
    usouRotacao = true;
  } else if (normal && rotacionada && rotacionada.custoUnitario < normal.custoUnitario) {
    escolhida = rotacionada;
    usouRotacao = true;
  }

  return {
    largura_cm: w,
    altura_cm: h,
    largura_rolo_cm: larguraRolo,
    margem_corte_cm: margem,
    artes_por_fileira: escolhida!.artesPorFileira,
    fileiras_por_metro: escolhida!.fileirasPorMetro,
    artes_por_metro: escolhida!.artesPorMetro,
    rotacionado: usouRotacao,
    aproveitamento_pct: escolhida!.aproveitamentoPct,
    custo_unitario: escolhida!.custoUnitario,
    area_utilizada_cm2: round2(w * h),
    area_rolo_metro_cm2: areaRoloMetro,
    valido: true,
  };
}

export function obterCustoEstampaUnitario(params: {
  tipoEstampa: TipoEstampa;
  localEstampa: LocalEstampa;
  insumos: InsumosConfig;
  custoDtfUnitario: number;
}): { unitarioBase: number; multiplicador: number; totalPorPeca: number } {
  const { tipoEstampa, localEstampa, insumos, custoDtfUnitario } = params;
  let unitarioBase = 0;
  if (tipoEstampa === 'DTF') {
    unitarioBase = custoDtfUnitario;
  } else if (tipoEstampa === 'Silkscreen') {
    unitarioBase = insumos.custo_silkscreen_unit;
  } else if (tipoEstampa === 'Sublimação') {
    unitarioBase = insumos.custo_sublimacao_unit;
  } else if (tipoEstampa === 'Bordado') {
    unitarioBase = insumos.custo_bordado_unit;
  }
  const multiplicador = localEstampa === 'Frente e Costa' ? 2 : 1;
  return {
    unitarioBase: round2(unitarioBase),
    multiplicador,
    totalPorPeca: round2(unitarioBase * multiplicador),
  };
}

export interface MargemPedidoResultado {
  total_pecas: number;
  custo_pecas_total: number;
  custo_estampa_total: number;
  custo_total_estimado: number;
  valor_total_venda: number;
  lucro_liquido_real: number;
  margem_percentual: number;
  nivel_margem: NivelMargem;
}

export function calcularMargemPedidoOS(params: {
  itens: Pick<ItemPedidoOS, 'quantidade' | 'valor_unitario'>[];
  custoPecaUnit: number;
  custoEstampaPorPeca: number;
}): MargemPedidoResultado {
  const total_pecas = params.itens.reduce(
    (acc, item) => acc + Math.max(0, Number(item.quantidade) || 0),
    0
  );
  const valor_total_venda = round2(
    params.itens.reduce(
      (acc, item) =>
        acc +
        Math.max(0, Number(item.quantidade) || 0) *
          Math.max(0, Number(item.valor_unitario) || 0),
      0
    )
  );
  const custo_pecas_total = round2(total_pecas * Math.max(0, params.custoPecaUnit || 0));
  const custo_estampa_total = round2(
    total_pecas * Math.max(0, params.custoEstampaPorPeca || 0)
  );
  const custo_total_estimado = round2(custo_pecas_total + custo_estampa_total);
  const lucro_liquido_real = round2(valor_total_venda - custo_total_estimado);
  const margem_percentual =
    valor_total_venda > 0 ? round2((lucro_liquido_real / valor_total_venda) * 100) : 0;

  return {
    total_pecas,
    custo_pecas_total,
    custo_estampa_total,
    custo_total_estimado,
    valor_total_venda,
    lucro_liquido_real,
    margem_percentual,
    nivel_margem: classificarMargem(margem_percentual),
  };
}

// Mantido para compatibilidade com cálculos de grade/brindes legados
export interface CalculoOrcamentoInput {
  grade: GradeCamisetas;
  custo_malha_kg: number;
  rendimento_kg: number;
  custo_estampa_costura_unit: number;
  brindes: Pick<BrindeItem, 'nome' | 'qtd' | 'custo_unit' | 'preco_unit'>[];
  valor_venda_informado?: number | null;
  margem_alvo?: number;
}

export interface CalculoOrcamentoResultado {
  qtd_pg: number;
  qtd_plus: number;
  total_pecas: number;
  consumo_base_kg: number;
  consumo_plus_kg: number;
  peso_total_kg: number;
  custo_malha_total: number;
  custo_estampa_costura_total: number;
  custo_brindes_total: number;
  custo_total_producao: number;
  custo_unit_pg: number;
  custo_unit_plus: number;
  preco_sugerido_pg: number;
  preco_sugerido_plus: number;
  venda_brindes_total: number;
  valor_venda_sugerido: number;
  valor_venda_final: number;
  lucro_liquido: number;
  margem_percentual: number;
  nivel_margem: NivelMargem;
}

export function calcularOrcamentoEstamparia(
  input: CalculoOrcamentoInput
): CalculoOrcamentoResultado {
  const {
    grade,
    custo_malha_kg,
    rendimento_kg,
    custo_estampa_costura_unit,
    brindes,
    valor_venda_informado,
    margem_alvo = MARGEM_SUGERIDA_PADRAO,
  } = input;

  const p = Math.max(0, Number(grade.P) || 0);
  const m = Math.max(0, Number(grade.M) || 0);
  const g = Math.max(0, Number(grade.G) || 0);
  const gg = Math.max(0, Number(grade.GG) || 0);
  const g1 = Math.max(0, Number(grade.G1) || 0);

  const qtd_pg = p + m + g;
  const qtd_plus = gg + g1;
  const total_pecas = qtd_pg + qtd_plus;

  const rendimentoSeguro = rendimento_kg > 0 ? rendimento_kg : 4.5;
  const custoKgSeguro = Math.max(0, custo_malha_kg || 0);
  const custoEstampaUnitSeguro = Math.max(0, custo_estampa_costura_unit || 0);

  const consumo_base_kg = 1 / rendimentoSeguro;
  const consumo_plus_kg = consumo_base_kg * FATOR_PLUS_SIZE;

  const peso_total_kg = round3(
    qtd_pg * consumo_base_kg + qtd_plus * consumo_plus_kg
  );

  const custo_malha_total = round2(peso_total_kg * custoKgSeguro);
  const custo_estampa_costura_total = round2(total_pecas * custoEstampaUnitSeguro);

  const custo_brindes_total = round2(
    brindes.reduce(
      (acc, b) => acc + Math.max(0, b.qtd) * Math.max(0, b.custo_unit),
      0
    )
  );

  const venda_brindes_total = round2(
    brindes.reduce(
      (acc, b) => acc + Math.max(0, b.qtd) * Math.max(0, b.preco_unit),
      0
    )
  );

  const custo_total_producao = round2(
    custo_malha_total + custo_estampa_costura_total + custo_brindes_total
  );

  const custo_unit_pg = round2(
    consumo_base_kg * custoKgSeguro + custoEstampaUnitSeguro
  );
  const custo_unit_plus = round2(
    consumo_plus_kg * custoKgSeguro + custoEstampaUnitSeguro
  );

  const divisorMargem = margem_alvo > 0 && margem_alvo < 0.95 ? 1 - margem_alvo : 0.6;
  const preco_sugerido_pg = round2(custo_unit_pg / divisorMargem);
  const preco_sugerido_plus = round2(custo_unit_plus / divisorMargem);

  const valor_venda_sugerido = round2(
    qtd_pg * preco_sugerido_pg +
      qtd_plus * preco_sugerido_plus +
      venda_brindes_total
  );

  const valor_venda_final =
    valor_venda_informado !== undefined &&
    valor_venda_informado !== null &&
    valor_venda_informado > 0
      ? round2(valor_venda_informado)
      : valor_venda_sugerido;

  const lucro_liquido = round2(valor_venda_final - custo_total_producao);
  const margem_percentual =
    valor_venda_final > 0
      ? round2((lucro_liquido / valor_venda_final) * 100)
      : 0;

  return {
    qtd_pg,
    qtd_plus,
    total_pecas,
    consumo_base_kg: round3(consumo_base_kg),
    consumo_plus_kg: round3(consumo_plus_kg),
    peso_total_kg,
    custo_malha_total,
    custo_estampa_costura_total,
    custo_brindes_total,
    custo_total_producao,
    custo_unit_pg,
    custo_unit_plus,
    preco_sugerido_pg,
    preco_sugerido_plus,
    venda_brindes_total,
    valor_venda_sugerido,
    valor_venda_final,
    lucro_liquido,
    margem_percentual,
    nivel_margem: classificarMargem(margem_percentual),
  };
}

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function formatDataBR(iso: string | null | undefined): string {
  if (!iso) return 'A combinar';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function gerarResumoGrade(grade: GradeCamisetas): string {
  const pg = (grade.P || 0) + (grade.M || 0) + (grade.G || 0);
  const plus = (grade.GG || 0) + (grade.G1 || 0);
  const partes: string[] = [];
  if (pg > 0) partes.push(`${pg}x P-G`);
  if (plus > 0) partes.push(`${plus}x GG/G1`);
  return partes.length > 0 ? partes.join(' | ') : 'Sob medida';
}

export function gerarComprovanteWhatsAppOS(
  pedido: EstampariaPedido,
  nomeEmpresa: string
): string {
  const faltaPagar = Math.max(
    0,
    Number(pedido.valor_venda_total) - Number(pedido.valor_pago)
  );

  const linhas: string[] = [
    `*COMPROVANTE DE PEDIDO — ${nomeEmpresa.toUpperCase()}*`,
    `*OS Nº #${pedido.numero_os}* | Data: ${formatDataBR(pedido.data_pedido)}`,
    `Cliente: *${pedido.cliente_nome}*`,
    pedido.cliente_whatsapp ? `WhatsApp: ${pedido.cliente_whatsapp}` : '',
    '',
    `*Especificação:*`,
    `• Tecido: ${pedido.tecido} | Gola: ${pedido.gola}`,
    `• Cores Peça: Corpo ${pedido.cores_peca.corpo || '-'} | Manga ${pedido.cores_peca.manga || '-'} | Gola ${pedido.cores_peca.gola || '-'}`,
    `• Estampa: ${pedido.tipo_estampa} (${pedido.local_estampa})${
      pedido.cores_estampa.length > 0 ? ` — Cores: ${pedido.cores_estampa.join(', ')}` : ''
    }`,
    '',
    `*Itens do Pedido:*`,
  ].filter(Boolean);

  for (const item of pedido.itens) {
    const desc = item.categoria ? formatarDescricaoItemOS(item) : item.produto_grade;
    const prefixo =
      item.categoria && item.categoria !== 'brindes_grafica'
        ? `• ${desc}`
        : `• ${item.quantidade}x ${desc}`;
    linhas.push(
      `${prefixo} — ${formatBRL(item.valor_unitario)}/un = *${formatBRL(item.subtotal)}*`
    );
  }

  linhas.push('');
  linhas.push(`*Total Geral: ${formatBRL(pedido.valor_venda_total)}*`);
  linhas.push(`Entrada / Sinal: ${formatBRL(pedido.valor_pago)} (${pedido.forma_pagamento})`);
  linhas.push(`*Falta Pagar: ${formatBRL(faltaPagar)}*`);
  linhas.push(`Previsão de Entrega: *${formatDataBR(pedido.data_entrega)}*`);
  linhas.push('');
  linhas.push(`_${CLAUSULA_LEGAL_SINAL}_`);

  return linhas.join('\n');
}
