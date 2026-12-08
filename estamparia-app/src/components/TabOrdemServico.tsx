import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  EyeOff,
  FileCheck2,
  Plus,
  Ruler,
  Save,
  Tag,
  Trash2,
  TrendingUp,
  X,
} from 'lucide-react';
import type {
  ChecklistProducao,
  DtfPresetId,
  EstampariaPedido,
  FormaPagamento,
  GolaTipo,
  InsumosConfig,
  ItemPedidoOS,
  LocalEstampa,
  StatusPedido,
  TecidoTipo,
  TipoEstampa,
} from '../types/estamparia';
import {
  DTF_PRESETS,
  calcularDtf57cm,
  calcularMargemPedidoOS,
  formatBRL,
  obterCustoEstampaUnitario,
} from '../utils/estampariaCalc';
import { CamisetaLocalVisual } from './CamisetaLocalVisual';

interface TabOrdemServicoProps {
  proximoNumeroOS: number;
  insumos: InsumosConfig;
  dtfExterno?: { largura: number; altura: number; presetLabel?: string } | null;
  onSalvarOS: (
    payload: Omit<EstampariaPedido, 'id' | 'tenant_id' | 'numero_os' | 'created_at'>,
    lancarSinal: boolean
  ) => Promise<EstampariaPedido>;
  onAbrirSaidaOS: (pedido: EstampariaPedido) => void;
}

const TECIDOS: TecidoTipo[] = ['PV', 'PF', '30.1 fio', 'Piquet', 'Dry', 'Crepp', 'Moletom'];
const GOLAS: GolaTipo[] = ['Careca', 'V', 'Viés', 'Polo'];
const TIPOS_ESTAMPA: TipoEstampa[] = ['DTF', 'Silkscreen', 'Sublimação', 'Bordado'];
const LOCAIS_ESTAMPA: LocalEstampa[] = ['Frente', 'Costa', 'Frente e Costa', 'Manga'];
const FORMAS_PAGAMENTO: FormaPagamento[] = ['Pix', 'Dinheiro', 'Cartão'];

function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function TabOrdemServico({
  proximoNumeroOS,
  insumos,
  dtfExterno,
  onSalvarOS,
  onAbrirSaidaOS,
}: TabOrdemServicoProps) {
  // Cabeçalho & Cliente
  const [dataPedido, setDataPedido] = useState<string>(() => todayISO(0));
  const [dataEntrega, setDataEntrega] = useState<string>(() => todayISO(7));
  const [clienteNome, setClienteNome] = useState<string>('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState<string>('');

  // Especificação da Peça
  const [tecido, setTecido] = useState<TecidoTipo>('PV');
  const [gola, setGola] = useState<GolaTipo>('Careca');
  const [corCorpo, setCorCorpo] = useState<string>('Preto');
  const [corManga, setCorManga] = useState<string>('Preto');
  const [corGola, setCorGola] = useState<string>('Preto');

  // Personalização / Estampa
  const [tipoEstampa, setTipoEstampa] = useState<TipoEstampa>('DTF');
  const [localEstampa, setLocalEstampa] = useState<LocalEstampa>('Frente');
  const [coresEstampa, setCoresEstampa] = useState<string[]>(['Branco', 'Azul']);
  const [novaCorEstampa, setNovaCorEstampa] = useState<string>('');

  // DTF 57cm acoplado
  const [dtfPresetId, setDtfPresetId] = useState<DtfPresetId>('frente_a4');
  const [dtfLargura, setDtfLargura] = useState<number>(21);
  const [dtfAltura, setDtfAltura] = useState<number>(30);

  // Sincroniza se veio da aba Insumos & DTF
  useEffect(() => {
    if (dtfExterno) {
      setTipoEstampa('DTF');
      setDtfPresetId('personalizado');
      setDtfLargura(dtfExterno.largura);
      setDtfAltura(dtfExterno.altura);
    }
  }, [dtfExterno]);

  // Observações de Costura & Costureira
  const [obsCostura, setObsCostura] = useState<string>('');
  const [costureira, setCostureira] = useState<string>('');

  // Tabela dinâmica de itens
  const [itens, setItens] = useState<ItemPedidoOS[]>([
    {
      id: 'item-init-1',
      quantidade: 20,
      produto_grade: 'Camiseta Personalizada (P ao G)',
      valor_unitario: 42.0,
      subtotal: 840.0,
    },
  ]);

  // Financeiro do Pedido
  const [valorSinal, setValorSinal] = useState<string>('420');
  const [formaPagamento, setFormaPagamento] = useState<FormaPagamento>('Pix');
  const [lancarSinalNoCaixa, setLancarSinalNoCaixa] = useState<boolean>(true);
  const [salvando, setSalvando] = useState<boolean>(false);
  const [erroForm, setErroForm] = useState<string | null>(null);

  // Cálculos DTF 57cm & Margem Líquida
  const dtfCalc = useMemo(
    () =>
      calcularDtf57cm({
        larguraCm: dtfLargura,
        alturaCm: dtfAltura,
        valorMetro: insumos.dtf_metro_valor,
        larguraRoloCm: insumos.dtf_largura_rolo_cm,
        margemCorteCm: insumos.dtf_margem_corte_cm,
      }),
    [dtfLargura, dtfAltura, insumos]
  );

  const custoEstampa = useMemo(
    () =>
      obterCustoEstampaUnitario({
        tipoEstampa,
        localEstampa,
        insumos,
        custoDtfUnitario: dtfCalc.valido ? dtfCalc.custo_unitario : 0,
      }),
    [tipoEstampa, localEstampa, insumos, dtfCalc]
  );

  const margem = useMemo(
    () =>
      calcularMargemPedidoOS({
        itens,
        custoPecaUnit: insumos.malha_base_unit,
        custoEstampaPorPeca: custoEstampa.totalPorPeca,
      }),
    [itens, insumos.malha_base_unit, custoEstampa.totalPorPeca]
  );

  const sinalNum = Math.max(
    0,
    parseFloat((valorSinal || '0').replace(',', '.')) || 0
  );
  const faltaPagar = Math.max(0, margem.valor_total_venda - sinalNum);

  const adicionarCorEstampa = () => {
    const limpa = novaCorEstampa.trim();
    if (!limpa) return;
    if (!coresEstampa.includes(limpa)) {
      setCoresEstampa((prev) => [...prev, limpa]);
    }
    setNovaCorEstampa('');
  };

  const removerCorEstampa = (cor: string) => {
    setCoresEstampa((prev) => prev.filter((c) => c !== cor));
  };

  const adicionarItem = () => {
    setItens((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random()}`,
        quantidade: 10,
        produto_grade: 'Camiseta Personalizada (GG / G1)',
        valor_unitario: 48.0,
        subtotal: 480.0,
      },
    ]);
  };

  const atualizarItem = (
    id: string,
    campo: 'quantidade' | 'produto_grade' | 'valor_unitario',
    valor: string | number
  ) => {
    setItens((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const atualizado = { ...item, [campo]: valor };
        const qtd = Math.max(0, Number(atualizado.quantidade) || 0);
        const unit = Math.max(0, Number(atualizado.valor_unitario) || 0);
        atualizado.subtotal = Math.round((qtd * unit + Number.EPSILON) * 100) / 100;
        return atualizado;
      })
    );
  };

  const removerItem = (id: string) => {
    if (itens.length <= 1) return;
    setItens((prev) => prev.filter((i) => i.id !== id));
  };

  const aplicarSinal50 = () => {
    const metade = Math.round((margem.valor_total_venda * 0.5 + Number.EPSILON) * 100) / 100;
    setValorSinal(String(metade));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErroForm(null);

    if (!clienteNome.trim()) {
      setErroForm('Informe o nome do cliente para gerar a OS.');
      return;
    }
    if (margem.total_pecas <= 0) {
      setErroForm('Adicione pelo menos 1 item com quantidade maior que zero.');
      return;
    }

    setSalvando(true);
    try {
      const statusInicial: StatusPedido = sinalNum > 0 ? 'producao' : 'orcamento';
      const checklistInicial: ChecklistProducao = {
        tecido: false,
        arte: false,
        costureira: false,
        estampa: false,
        embalada: false,
      };

      const pedidoSalvo = await onSalvarOS(
        {
          cliente_nome: clienteNome.trim(),
          cliente_whatsapp: clienteWhatsapp.trim() || null,
          status: statusInicial,
          data_pedido: dataPedido,
          data_entrega: dataEntrega || null,
          grade: {
            P: 0,
            M: margem.total_pecas,
            G: 0,
            GG: 0,
            G1: 0,
          },
          brindes: [],
          custo_malha_kg: 43.09,
          rendimento_kg: 4.5,
          custo_producao_total: margem.custo_total_estimado,
          valor_venda_total: margem.valor_total_venda,
          valor_pago: Math.min(sinalNum, margem.valor_total_venda),
          tecido,
          gola,
          cores_peca: {
            corpo: corCorpo.trim() || 'Padrão',
            manga: corManga.trim() || 'Padrão',
            gola: corGola.trim() || 'Padrão',
          },
          tipo_estampa: tipoEstampa,
          local_estampa: localEstampa,
          cores_estampa: coresEstampa,
          obs_costura: obsCostura.trim(),
          costureira: costureira.trim() || undefined,
          itens,
          forma_pagamento: formaPagamento,
          checklist_producao: checklistInicial,
          custo_malha_unit_estimado: insumos.malha_base_unit,
          custo_estampa_unit_estimado: custoEstampa.totalPorPeca,
          dtf_dimensao_cm:
            tipoEstampa === 'DTF'
              ? {
                  largura: dtfLargura,
                  altura: dtfAltura,
                  presetLabel: DTF_PRESETS.find((p) => p.id === dtfPresetId)?.label,
                }
              : null,
        },
        lancarSinalNoCaixa
      );

      // Limpar campos do cliente para próxima OS e abrir modal Dupla Saída
      setClienteNome('');
      setClienteWhatsapp('');
      setObsCostura('');
      setCostureira('');
      onAbrirSaidaOS(pedidoSalvo);
    } finally {
      setSalvando(false);
    }
  };

  const badgeMargemClass =
    margem.nivel_margem === 'verde'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
      : margem.nivel_margem === 'amarelo'
      ? 'bg-amber-100 text-amber-800 border-amber-300'
      : 'bg-red-100 text-red-800 border-red-300';

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-6">
      {/* 1. CABEÇALHO E CLIENTE */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#0284C7]">
              Espelho do Talão Físico
            </span>
            <h2 className="text-base font-extrabold text-[#082F49]">
              Ordem de Serviço #{proximoNumeroOS}
            </h2>
          </div>
          <input
            type="date"
            aria-label="Data do Pedido"
            value={dataPedido}
            onChange={(e) => setDataPedido(e.target.value)}
            className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Nome do Cliente *
            </span>
            <input
              type="text"
              required
              value={clienteNome}
              onChange={(e) => setClienteNome(e.target.value)}
              placeholder="Ex: Atlética Medicina Taubaté"
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">
              Telefone / WhatsApp
            </span>
            <input
              type="tel"
              inputMode="tel"
              value={clienteWhatsapp}
              onChange={(e) => setClienteWhatsapp(e.target.value)}
              placeholder="(12) 99999-0000"
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* 2. ESPECIFICAÇÃO DA PEÇA */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#082F49]">
          Especificação da Peça
        </h3>

        {/* TECIDO CHIPS */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-600 block">Tecido</span>
          <div className="flex flex-wrap gap-1.5">
            {TECIDOS.map((t) => {
              const ativo = tecido === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTecido(t)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border transition ${
                    ativo
                      ? 'bg-[#082F49] border-[#082F49] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0284C7]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>
        </div>

        {/* GOLA CHIPS */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-600 block">Gola</span>
          <div className="grid grid-cols-4 gap-1.5">
            {GOLAS.map((g) => {
              const ativo = gola === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGola(g)}
                  className={`rounded-xl py-2 text-xs font-bold border transition ${
                    ativo
                      ? 'bg-[#0284C7] border-[#0284C7] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0284C7]'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        {/* CORES POR PARTE */}
        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">Cor Corpo</span>
            <input
              type="text"
              value={corCorpo}
              onChange={(e) => setCorCorpo(e.target.value)}
              placeholder="Preto"
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">Cor Manga</span>
            <input
              type="text"
              value={corManga}
              onChange={(e) => setCorManga(e.target.value)}
              placeholder="Preto"
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-600">Cor Gola</span>
            <input
              type="text"
              value={corGola}
              onChange={(e) => setCorGola(e.target.value)}
              placeholder="Preto"
              className="mt-1 w-full rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
          </label>
        </div>
      </section>

      {/* 3. PERSONALIZAÇÃO / ESTAMPA + DTF 57CM */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#082F49]">
          Personalização & Estampa
        </h3>

        {/* TIPO DE ESTAMPA */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-600 block">
            Tipo de Estampa
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {TIPOS_ESTAMPA.map((tipo) => {
              const ativo = tipoEstampa === tipo;
              return (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoEstampa(tipo)}
                  className={`rounded-xl py-2 px-1 text-xs font-bold border transition ${
                    ativo
                      ? 'bg-[#082F49] border-[#082F49] text-white'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0284C7]'
                  }`}
                >
                  {tipo}
                </button>
              );
            })}
          </div>
        </div>

        {/* CALCULADORA DTF 57 CM ACOPLADA */}
        {tipoEstampa === 'DTF' && (
          <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-[#082F49] flex items-center gap-1">
                <Ruler className="w-3.5 h-3.5 text-[#0284C7]" />
                Cálculo DTF (Rolo {insumos.dtf_largura_rolo_cm}cm)
              </span>
              <span className="text-xs font-extrabold text-[#0284C7]">
                {dtfCalc.valido
                  ? `${formatBRL(dtfCalc.custo_unitario)}/estampa (${dtfCalc.artes_por_metro}/m)`
                  : 'Medida inválida'}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DTF_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setDtfPresetId(p.id);
                    if (p.id !== 'personalizado') {
                      setDtfLargura(p.largura);
                      setDtfAltura(p.altura);
                    }
                  }}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition ${
                    dtfPresetId === p.id
                      ? 'bg-[#0284C7] border-[#0284C7] text-white'
                      : 'bg-white border-sky-200 text-[#082F49]'
                  }`}
                >
                  {p.label} ({p.sublabel})
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="text-[10px] font-semibold text-slate-600">Largura (cm)</span>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  inputMode="decimal"
                  value={dtfLargura || ''}
                  onChange={(e) => {
                    setDtfPresetId('personalizado');
                    setDtfLargura(parseFloat(e.target.value) || 0);
                  }}
                  className="mt-0.5 w-full rounded-lg bg-white border border-sky-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-[10px] font-semibold text-slate-600">Altura (cm)</span>
                <input
                  type="number"
                  step="0.5"
                  min={1}
                  inputMode="decimal"
                  value={dtfAltura || ''}
                  onChange={(e) => {
                    setDtfPresetId('personalizado');
                    setDtfAltura(parseFloat(e.target.value) || 0);
                  }}
                  className="mt-0.5 w-full rounded-lg bg-white border border-sky-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
                />
              </label>
            </div>
          </div>
        )}

        {/* LOCAL DA ESTAMPA + INDICADOR VISUAL */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 space-y-1.5">
            <span className="text-[11px] font-semibold text-slate-600 block">
              Local da Estampa
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {LOCAIS_ESTAMPA.map((loc) => {
                const ativo = localEstampa === loc;
                return (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocalEstampa(loc)}
                    className={`rounded-xl py-2 px-2 text-xs font-bold border transition ${
                      ativo
                        ? 'bg-[#0284C7] border-[#0284C7] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                    }`}
                  >
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="shrink-0 rounded-xl bg-slate-50 border border-slate-200 p-2">
            <CamisetaLocalVisual local={localEstampa} size="sm" />
          </div>
        </div>

        {/* CORES DA ESTAMPA (TAGS) */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-600 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-[#0284C7]" />
            Cores da Estampa
          </span>
          <div className="flex gap-2">
            <input
              type="text"
              value={novaCorEstampa}
              onChange={(e) => setNovaCorEstampa(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  adicionarCorEstampa();
                }
              }}
              placeholder="Digite uma cor (ex: Dourado)"
              className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#0284C7] focus:bg-white focus:outline-none"
            />
            <button
              type="button"
              onClick={adicionarCorEstampa}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 px-3 py-2 text-xs font-bold text-[#082F49]"
            >
              + Cor
            </button>
          </div>
          {coresEstampa.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {coresEstampa.map((cor) => (
                <span
                  key={cor}
                  className="inline-flex items-center gap-1 rounded-full bg-sky-50 border border-sky-200 px-2.5 py-1 text-xs font-bold text-[#082F49]"
                >
                  {cor}
                  <button
                    type="button"
                    onClick={() => removerCorEstampa(cor)}
                    aria-label={`Remover cor ${cor}`}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. OBSERVAÇÕES DE COSTURA & COSTUREIRA (DESTAQUE CRÍTICO ÂMBAR) */}
      <section className="rounded-2xl bg-amber-50 border-2 border-amber-400 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-amber-900">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider">
            Costura & Observações (Alerta Fábrica)
          </h3>
        </div>
        <label className="block">
          <span className="text-[11px] font-bold text-amber-900">
            Costureira Responsável
          </span>
          <input
            type="text"
            value={costureira}
            onChange={(e) => setCostureira(e.target.value)}
            placeholder="Ex: Dona Sônia, Dona Maria..."
            className="mt-1 w-full rounded-xl bg-white border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 placeholder:text-amber-700/50 focus:border-amber-600 focus:outline-none"
          />
        </label>
        <textarea
          rows={2}
          value={obsCostura}
          onChange={(e) => setObsCostura(e.target.value)}
          placeholder='Ex: "gola mais fechada", "aumentar 4 dedos na barra", "manga mais justa"...'
          className="w-full rounded-xl bg-white border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-950 placeholder:text-amber-700/60 focus:border-amber-600 focus:outline-none"
        />
      </section>

      {/* 5. ITENS E FINANCEIRO */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 space-y-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#082F49]">
            Itens & Valores do Pedido
          </h3>
          <button
            type="button"
            onClick={adicionarItem}
            className="rounded-full bg-sky-50 border border-sky-200 px-3 py-1 text-xs font-bold text-[#0284C7] flex items-center gap-1 hover:bg-sky-100"
          >
            <Plus className="w-3.5 h-3.5" /> Item
          </button>
        </div>

        <div className="space-y-2.5">
          {itens.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.produto_grade}
                  onChange={(e) => atualizarItem(item.id, 'produto_grade', e.target.value)}
                  placeholder={`Produto / Grade #${idx + 1}`}
                  className="flex-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 focus:border-[#0284C7] focus:outline-none"
                />
                {itens.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removerItem(item.id)}
                    aria-label="Remover item"
                    className="p-1.5 text-slate-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 items-end">
                <label className="block">
                  <span className="text-[10px] font-semibold text-slate-500">Qtd</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={item.quantidade || ''}
                    onChange={(e) =>
                      atualizarItem(
                        item.id,
                        'quantidade',
                        parseInt(e.target.value || '0', 10) || 0
                      )
                    }
                    className="mt-0.5 w-full rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
                  />
                </label>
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
                      atualizarItem(
                        item.id,
                        'valor_unitario',
                        parseFloat(e.target.value) || 0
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
          ))}
        </div>

        {/* TOTAL, SINAL, FALTA PAGAR, PAGAMENTO, ENTREGA */}
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <span className="text-xs font-bold text-slate-600">
              Total Geral ({margem.total_pecas} peças)
            </span>
            <span className="text-xl font-extrabold text-[#082F49]">
              {formatBRL(margem.valor_total_venda)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-600">
                  Entrada / Sinal (R$)
                </span>
                <button
                  type="button"
                  onClick={aplicarSinal50}
                  className="text-[10px] font-bold text-[#0284C7] hover:underline"
                >
                  50%
                </button>
              </div>
              <input
                type="number"
                step="0.5"
                min={0}
                inputMode="decimal"
                value={valorSinal}
                onChange={(e) => setValorSinal(e.target.value)}
                className="mt-1 w-full rounded-xl bg-white border border-slate-200 px-3 py-2 text-sm font-bold text-emerald-700 focus:border-[#0284C7] focus:outline-none"
              />
            </div>

            <div className="rounded-xl bg-white border border-slate-200 px-3 py-2 flex flex-col justify-center">
              <span className="text-[10px] font-semibold text-slate-500">Falta Pagar</span>
              <span
                className={`text-base font-extrabold ${
                  faltaPagar <= 0.01 ? 'text-emerald-600' : 'text-amber-600'
                }`}
              >
                {faltaPagar <= 0.01 ? 'Quitado' : formatBRL(faltaPagar)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold text-slate-600 block">
                Forma de Pagamento
              </span>
              <div className="grid grid-cols-3 gap-1">
                {FORMAS_PAGAMENTO.map((fp) => (
                  <button
                    key={fp}
                    type="button"
                    onClick={() => setFormaPagamento(fp)}
                    className={`rounded-lg py-2 text-[11px] font-bold border transition ${
                      formaPagamento === fp
                        ? 'bg-[#082F49] border-[#082F49] text-white'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {fp}
                  </button>
                ))}
              </div>
            </div>

            <label className="block">
              <span className="text-[11px] font-semibold text-slate-600">
                Data da Entrega
              </span>
              <input
                type="date"
                value={dataEntrega}
                onChange={(e) => setDataEntrega(e.target.value)}
                className="mt-1 w-full rounded-xl bg-white border border-slate-200 px-2.5 py-2 text-xs font-bold text-[#082F49] focus:border-[#0284C7] focus:outline-none"
              />
            </label>
          </div>

          {sinalNum > 0 && (
            <label className="flex items-center gap-2 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={lancarSinalNoCaixa}
                onChange={(e) => setLancarSinalNoCaixa(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0284C7]"
              />
              <span className="text-xs font-medium text-slate-700">
                Lançar entrada de {formatBRL(sinalNum)} automaticamente no Caixa
              </span>
            </label>
          )}
        </div>
      </section>

      {/* 6. PAINEL INTERNO DE MARGEM LÍQUIDA (VISÃO EXCLUSIVA ADMIN) */}
      <section className="rounded-2xl bg-[#082F49] text-white p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-sky-300" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-sky-100">
              Margem Líquida Real (Painel Interno)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-200 bg-white/10 rounded-full px-2 py-0.5">
            <EyeOff className="w-3 h-3" /> Oculto p/ cliente
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl bg-white/10 p-2.5">
            <span className="text-[10px] text-sky-200 block">
              Custo Total Estimado
            </span>
            <span className="text-base font-extrabold text-white">
              {formatBRL(margem.custo_total_estimado)}
            </span>
            <span className="text-[10px] text-sky-200/80 block mt-0.5">
              Peça {formatBRL(insumos.malha_base_unit)} + Estampa{' '}
              {formatBRL(custoEstampa.totalPorPeca)}/un
            </span>
          </div>

          <div className="rounded-xl bg-white/10 p-2.5">
            <span className="text-[10px] text-sky-200 block">Valor Total de Venda</span>
            <span className="text-base font-extrabold text-white">
              {formatBRL(margem.valor_total_venda)}
            </span>
            <span className="text-[10px] text-sky-200/80 block mt-0.5">
              {margem.total_pecas} peças • {tipoEstampa}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-white p-3 text-[#082F49]">
          <div>
            <span className="text-[11px] font-semibold text-slate-500 block">
              Lucro Líquido Real
            </span>
            <span
              className={`text-xl font-extrabold ${
                margem.lucro_liquido_real >= 0 ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              {formatBRL(margem.lucro_liquido_real)}
            </span>
          </div>
          <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${badgeMargemClass}`}>
            {margem.margem_percentual.toFixed(1)}% margem
          </span>
        </div>
      </section>

      {erroForm && (
        <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-700">
          {erroForm}
        </div>
      )}

      {/* BOTÃO SALVAR OS + GERAR DUPLA SAÍDA */}
      <button
        type="submit"
        disabled={salvando}
        className="w-full rounded-2xl bg-[#0284C7] hover:bg-[#0369a1] active:scale-[0.99] py-4 px-4 text-sm font-extrabold text-white shadow-md flex items-center justify-center gap-2 transition"
      >
        {salvando ? (
          'Salvando Ordem de Serviço...'
        ) : (
          <>
            <Save className="w-5 h-5" />
            Salvar OS #{proximoNumeroOS} & Gerar Comprovantes
            <FileCheck2 className="w-4 h-4 opacity-80" />
          </>
        )}
      </button>
    </form>
  );
}
