import type { BrindeItem, GradeCamisetas } from '../types/estamparia';

export const FATOR_PLUS_SIZE = 1.3;
export const MARGEM_SUGERIDA_PADRAO = 0.4; // 40% sobre venda

export type NivelMargem = 'verde' | 'amarelo' | 'vermelho';

export interface CalculoOrcamentoInput {
  grade: GradeCamisetas;
  custo_malha_kg: number;
  rendimento_kg: number;
  custo_estampa_costura_unit: number;
  brindes: Pick<BrindeItem, 'nome' | 'qtd' | 'custo_unit' | 'preco_unit'>[];
  /** Opcional: valor de venda fechado manualmente; se omitido, usa o sugerido */
  valor_venda_informado?: number | null;
  /** Margem alvo sobre o preço de venda (padrão 0.40 = 40%) */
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

const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;
const round3 = (n: number): number => Math.round((n + Number.EPSILON) * 1000) / 1000;

export function classificarMargem(margemPercentual: number): NivelMargem {
  if (margemPercentual >= 35) return 'verde';
  if (margemPercentual >= 20) return 'amarelo';
  return 'vermelho';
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

  // Rendimento Base (P, M, G): 1 / rendimento_kg
  const consumo_base_kg = 1 / rendimentoSeguro;
  // Trava Plus Size (GG e G1): +30% de malha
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

  // Custos unitários separados para P-G e Plus (GG/G1)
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

export function gerarResumoGrade(grade: GradeCamisetas): string {
  const pg = (grade.P || 0) + (grade.M || 0) + (grade.G || 0);
  const plus = (grade.GG || 0) + (grade.G1 || 0);
  const partes: string[] = [];
  if (pg > 0) partes.push(`${pg}x P-G`);
  if (plus > 0) partes.push(`${plus}x GG/G1`);
  return partes.length > 0 ? partes.join(' | ') : 'Sem camisetas';
}

export function gerarMensagemWhatsApp(params: {
  nomeEmpresa: string;
  clienteNome: string;
  grade: GradeCamisetas;
  brindes: Pick<BrindeItem, 'nome' | 'qtd' | 'preco_unit'>[];
  calc: CalculoOrcamentoResultado;
}): string {
  const { nomeEmpresa, clienteNome, grade, brindes, calc } = params;
  const linhasGrade = (['P', 'M', 'G', 'GG', 'G1'] as const)
    .filter((tam) => (grade[tam] || 0) > 0)
    .map((tam) => `${tam}: ${grade[tam]}`)
    .join(' | ');

  const linhas: string[] = [
    `*ORÇAMENTO — ${nomeEmpresa.toUpperCase()}*`,
    clienteNome ? `Cliente: *${clienteNome}*` : '',
    '',
  ].filter((l, idx) => l !== '' || idx === 2);

  if (calc.total_pecas > 0) {
    linhas.push(`*Camisetas (${calc.total_pecas} un):*`);
    linhas.push(`Grade: ${linhasGrade}`);
    if (calc.qtd_pg > 0) {
      linhas.push(`• P ao G (${calc.qtd_pg}x): ${formatBRL(calc.preco_sugerido_pg)}/un`);
    }
    if (calc.qtd_plus > 0) {
      linhas.push(`• Plus GG/G1 (${calc.qtd_plus}x): ${formatBRL(calc.preco_sugerido_plus)}/un`);
    }
  }

  const brindesAtivos = brindes.filter((b) => b.qtd > 0);
  if (brindesAtivos.length > 0) {
    linhas.push('');
    linhas.push('*Brindes Personalizados:*');
    for (const b of brindesAtivos) {
      linhas.push(`• ${b.qtd}x ${b.nome}: ${formatBRL(b.preco_unit)}/un`);
    }
  }

  linhas.push('');
  linhas.push(`*Total do Pedido: ${formatBRL(calc.valor_venda_final)}*`);
  linhas.push(`Sinal para produção (50%): ${formatBRL(calc.valor_venda_final * 0.5)}`);
  linhas.push('');
  linhas.push('Fico à disposição para fechar a arte e iniciar a produção!');

  return linhas.join('\n');
}
