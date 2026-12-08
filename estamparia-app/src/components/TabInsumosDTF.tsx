import { useMemo, useState } from 'react';
import { Calculator, Check, Layers, RotateCcw, Ruler, Settings2 } from 'lucide-react';
import type { DtfPresetId, InsumosConfig } from '../types/estamparia';
import {
  DEFAULT_INSUMOS_CONFIG,
  DTF_PRESETS,
  calcularDtf57cm,
  formatBRL,
} from '../utils/estampariaCalc';

interface TabInsumosDTFProps {
  insumos: InsumosConfig;
  onUpdateInsumos: (novo: InsumosConfig) => void;
  onUsarDtfNaOS?: (largura: number, altura: number, presetLabel?: string) => void;
}

export function TabInsumosDTF({
  insumos,
  onUpdateInsumos,
  onUsarDtfNaOS,
}: TabInsumosDTFProps) {
  const [presetId, setPresetId] = useState<DtfPresetId>('frente_a4');
  const [larguraCm, setLarguraCm] = useState<number>(21);
  const [alturaCm, setAlturaCm] = useState<number>(30);
  const [salvoFeedback, setSalvoFeedback] = useState<boolean>(false);

  const dtfCalc = useMemo(
    () =>
      calcularDtf57cm({
        larguraCm,
        alturaCm,
        valorMetro: insumos.dtf_metro_valor,
        larguraRoloCm: insumos.dtf_largura_rolo_cm,
        margemCorteCm: insumos.dtf_margem_corte_cm,
      }),
    [larguraCm, alturaCm, insumos]
  );

  const selecionarPreset = (preset: (typeof DTF_PRESETS)[number]) => {
    setPresetId(preset.id);
    if (preset.id !== 'personalizado') {
      setLarguraCm(preset.largura);
      setAlturaCm(preset.altura);
    }
  };

  const atualizarCampoInsumo = (campo: keyof InsumosConfig, valor: number) => {
    onUpdateInsumos({
      ...insumos,
      [campo]: Math.max(0, valor),
    });
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 1500);
  };

  const restaurarPadrao = () => {
    onUpdateInsumos({ ...DEFAULT_INSUMOS_CONFIG });
    setSalvoFeedback(true);
    setTimeout(() => setSalvoFeedback(false), 1500);
  };

  const presetAtual = DTF_PRESETS.find((p) => p.id === presetId);

  return (
    <div className="space-y-4 pb-6">
      {/* BLOCO 1: CALCULADORA DE DTF (ROLO 57 CM) */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-[#0284C7]" />
              <h2 className="text-sm font-extrabold text-[#082F49]">
                Calculadora DTF — Rolo {insumos.dtf_largura_rolo_cm} cm
              </h2>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Área do metro: {insumos.dtf_largura_rolo_cm} × 100 cm (
              {(insumos.dtf_largura_rolo_cm * 100).toLocaleString('pt-BR')} cm²) • Sangria{' '}
              {insumos.dtf_margem_corte_cm} cm
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-1 text-[11px] font-bold text-[#0284C7]">
            {formatBRL(insumos.dtf_metro_valor)}/m
          </span>
        </div>

        {/* PRESETS RÁPIDOS */}
        <div className="grid grid-cols-2 gap-2">
          {DTF_PRESETS.map((p) => {
            const ativo = presetId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selecionarPreset(p)}
                className={`rounded-xl border px-3 py-2.5 text-left transition ${
                  ativo
                    ? 'bg-[#082F49] border-[#082F49] text-white shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0284C7]/50'
                }`}
              >
                <span className="text-xs font-bold block">{p.label}</span>
                <span
                  className={`text-[11px] ${
                    ativo ? 'text-sky-200' : 'text-slate-500'
                  }`}
                >
                  {p.sublabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* DIMENSÕES LARGURA x ALTURA */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Largura da Arte (cm)
            </span>
            <input
              type="number"
              step="0.5"
              min={1}
              max={100}
              inputMode="decimal"
              value={larguraCm || ''}
              onChange={(e) => {
                setPresetId('personalizado');
                setLarguraCm(parseFloat(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Altura da Arte (cm)
            </span>
            <input
              type="number"
              step="0.5"
              min={1}
              max={100}
              inputMode="decimal"
              value={alturaCm || ''}
              onChange={(e) => {
                setPresetId('personalizado');
                setAlturaCm(parseFloat(e.target.value) || 0);
              }}
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* RESULTADO DO APROVEITAMENTO DTF */}
        {!dtfCalc.valido ? (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-semibold text-red-700">
            {dtfCalc.erro}
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 block">
                  Custo Unitário Exato / Estampa
                </span>
                <span className="text-2xl font-extrabold text-[#082F49]">
                  {formatBRL(dtfCalc.custo_unitario)}
                </span>
              </div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                  {dtfCalc.aproveitamento_pct}% aproveitamento
                </span>
                {dtfCalc.rotacionado && (
                  <p className="text-[10px] font-semibold text-[#0284C7] mt-1">
                    Rotacionada 90° p/ melhor encaixe
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-white border border-slate-200 p-2">
                <span className="text-[10px] text-slate-500 block">Por Fileira</span>
                <span className="text-sm font-extrabold text-[#082F49]">
                  {dtfCalc.artes_por_fileira} un
                </span>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2">
                <span className="text-[10px] text-slate-500 block">Fileiras / Metro</span>
                <span className="text-sm font-extrabold text-[#082F49]">
                  {dtfCalc.fileiras_por_metro}x
                </span>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 p-2">
                <span className="text-[10px] text-slate-500 block">Total / Metro</span>
                <span className="text-sm font-extrabold text-[#0284C7]">
                  {dtfCalc.artes_por_metro} artes
                </span>
              </div>
            </div>

            {/* SIMULAÇÃO VISUAL DA FILEIRA NO ROLO 57 CM */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-semibold text-slate-500">
                <span>Largura útil do rolo ({insumos.dtf_largura_rolo_cm} cm)</span>
                <span>Sangria: {insumos.dtf_margem_corte_cm} cm</span>
              </div>
              <div className="h-9 w-full rounded-lg bg-slate-200/80 border border-dashed border-slate-400 p-1 flex items-center gap-1 overflow-hidden">
                {Array.from({ length: Math.min(dtfCalc.artes_por_fileira, 12) }).map(
                  (_, idx) => (
                    <div
                      key={idx}
                      className="h-full flex-1 rounded-sm bg-[#0284C7] text-white text-[10px] font-bold flex items-center justify-center"
                    >
                      {dtfCalc.rotacionado
                        ? `${alturaCm}×${larguraCm}`
                        : `${larguraCm}×${alturaCm}`}
                    </div>
                  )
                )}
              </div>
            </div>

            {onUsarDtfNaOS && (
              <button
                type="button"
                onClick={() =>
                  onUsarDtfNaOS(
                    larguraCm,
                    alturaCm,
                    presetAtual ? `${presetAtual.label} (${larguraCm}×${alturaCm}cm)` : undefined
                  )
                }
                className="w-full rounded-xl bg-[#0284C7] hover:bg-[#0369a1] py-2.5 px-3 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition"
              >
                <Calculator className="w-4 h-4" />
                Aplicar esta medida DTF na Nova OS
              </button>
            )}
          </div>
        )}
      </section>

      {/* BLOCO 2: TABELA DE CUSTOS BASE EDITÁVEIS */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Settings2 className="w-4 h-4 text-[#082F49]" />
            <h2 className="text-sm font-extrabold text-[#082F49]">
              Custos Base de Insumos
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {salvoFeedback && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                <Check className="w-3.5 h-3.5" /> Salvo
              </span>
            )}
            <button
              type="button"
              onClick={restaurarPadrao}
              className="text-[11px] font-semibold text-slate-500 hover:text-[#082F49] flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              Padrão
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Valores editáveis usados automaticamente no cálculo de custo e margem líquida de cada OS.
        </p>

        <div className="grid grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Camiseta Lisa Base (R$/un)
            </span>
            <input
              type="number"
              step="0.5"
              min={0}
              inputMode="decimal"
              value={insumos.malha_base_unit}
              onChange={(e) =>
                atualizarCampoInsumo('malha_base_unit', parseFloat(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Rolo DTF 57cm (R$/metro)
            </span>
            <input
              type="number"
              step="1"
              min={0}
              inputMode="decimal"
              value={insumos.dtf_metro_valor}
              onChange={(e) =>
                atualizarCampoInsumo('dtf_metro_valor', parseFloat(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Silkscreen médio (R$/un)
            </span>
            <input
              type="number"
              step="0.5"
              min={0}
              inputMode="decimal"
              value={insumos.custo_silkscreen_unit}
              onChange={(e) =>
                atualizarCampoInsumo(
                  'custo_silkscreen_unit',
                  parseFloat(e.target.value) || 0
                )
              }
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Sublimação média (R$/un)
            </span>
            <input
              type="number"
              step="0.5"
              min={0}
              inputMode="decimal"
              value={insumos.custo_sublimacao_unit}
              onChange={(e) =>
                atualizarCampoInsumo(
                  'custo_sublimacao_unit',
                  parseFloat(e.target.value) || 0
                )
              }
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block col-span-2">
            <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#0284C7]" />
              Bordado médio (R$/un)
            </span>
            <input
              type="number"
              step="0.5"
              min={0}
              inputMode="decimal"
              value={insumos.custo_bordado_unit}
              onChange={(e) =>
                atualizarCampoInsumo('custo_bordado_unit', parseFloat(e.target.value) || 0)
              }
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-sm font-bold text-[#082F49] focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
