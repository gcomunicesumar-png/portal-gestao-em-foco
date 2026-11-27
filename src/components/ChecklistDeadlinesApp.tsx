import React, { useEffect, useState } from 'react';

type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';
type DisciplineType = '' | '5_semanas' | 'imersao_10';

interface DayOption {
  key: DayKey;
  short: string;
  label: string;
}

interface DeliveryItem {
  id: string;
  label: string;
  deadline: string;
  notice?: string;
  closedBadge?: string;
}

interface AiChecklistResult {
  shortAnswer: string;
  focusToday: string;
  microSteps: string[];
}

interface PersistedChecklistState {
  disciplineType: DisciplineType;
  disciplineName: string;
  selectedDays: DayKey[];
  minutesPerDay: number;
  completedIds: string[];
  customQuestion: string;
  aiResult: AiChecklistResult | null;
}

interface ChecklistDeadlinesAppProps {
  onShowToast?: (message: string) => void;
}

const STORAGE_KEY = 'gestao_em_foco_checklist_prazos_v1';

const DAYS_OF_WEEK: DayOption[] = [
  { key: 'seg', short: 'Seg', label: 'Segunda-feira' },
  { key: 'ter', short: 'Ter', label: 'Terça-feira' },
  { key: 'qua', short: 'Qua', label: 'Quarta-feira' },
  { key: 'qui', short: 'Qui', label: 'Quinta-feira' },
  { key: 'sex', short: 'Sex', label: 'Sexta-feira' },
  { key: 'sab', short: 'Sáb', label: 'Sábado' },
  { key: 'dom', short: 'Dom', label: 'Domingo' },
];

const MINUTE_PRESETS = [30, 60, 90, 120];

const DELIVERIES_5_SEMANAS: DeliveryItem[] = [
  {
    id: '5s_scg',
    label: 'Atividade da Semana de Conhecimentos Gerais',
    deadline: '12/10 20:00 a 15/11 23:59',
    closedBadge: 'Prazo encerrado (disponível para marcação)',
  },
  {
    id: '5s_atv1',
    label: 'Atividade 1 (Prazo Único)',
    deadline: '02/11 08:00 a 22/11 23:59',
  },
  {
    id: '5s_mapa',
    label: 'MAPA',
    deadline: '02/11 08:00 a 29/11 23:59',
  },
  {
    id: '5s_atv2',
    label: 'Atividade 2 (Prazo Único)',
    deadline: '09/11 08:00 a 29/11 23:59',
  },
  {
    id: '5s_atv3',
    label: 'Atividade 3 (Prazo Único)',
    deadline: '09/11 08:00 a 29/11 23:59',
  },
  {
    id: '5s_prova_2op',
    label: 'Prova Presencial no Polo (2ª Oportunidade)',
    deadline: '10/12 08:00 a 12/12 23:59',
    notice: 'O dia exato depende da turma e deve ser consultado no polo.',
  },
];

const DELIVERIES_IMERSAO_10: DeliveryItem[] = [
  {
    id: '10s_atv1',
    label: 'Atividade de Estudo 1 (Prazo Único)',
    deadline: '28/09 08:00 a 08/11 23:59',
  },
  {
    id: '10s_mapa',
    label: 'MAPA',
    deadline: '28/09 08:00 a 06/12 23:59',
  },
];

const ALL_DELIVERY_IDS = new Set([
  ...DELIVERIES_5_SEMANAS.map((d) => d.id),
  ...DELIVERIES_IMERSAO_10.map((d) => d.id),
]);

function getDeliveriesForType(type: DisciplineType): DeliveryItem[] {
  if (type === 'imersao_10') return DELIVERIES_IMERSAO_10;
  if (type === '5_semanas') return DELIVERIES_5_SEMANAS;
  return [];
}

function getDefaultState(): PersistedChecklistState {
  return {
    disciplineType: '',
    disciplineName: '',
    selectedDays: ['seg', 'ter', 'qua', 'qui', 'sex'],
    minutesPerDay: 60,
    completedIds: [],
    customQuestion: '',
    aiResult: null,
  };
}

function loadInitialState(): PersistedChecklistState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedChecklistState>;
    const validType: DisciplineType =
      parsed.disciplineType === '5_semanas' || parsed.disciplineType === 'imersao_10'
        ? parsed.disciplineType
        : '';

    const validDayKeys = new Set<DayKey>(DAYS_OF_WEEK.map((d) => d.key));
    const selectedDays: DayKey[] = Array.isArray(parsed.selectedDays)
      ? parsed.selectedDays.filter((k): k is DayKey => validDayKeys.has(k as DayKey))
      : ['seg', 'ter', 'qua', 'qui', 'sex'];

    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter((id): id is string => typeof id === 'string' && ALL_DELIVERY_IDS.has(id))
      : [];

    const aiResult =
      parsed.aiResult &&
      typeof parsed.aiResult === 'object' &&
      typeof parsed.aiResult.focusToday === 'string'
        ? {
            shortAnswer: typeof parsed.aiResult.shortAnswer === 'string' ? parsed.aiResult.shortAnswer : '',
            focusToday: parsed.aiResult.focusToday,
            microSteps: Array.isArray(parsed.aiResult.microSteps)
              ? parsed.aiResult.microSteps.filter((s): s is string => typeof s === 'string')
              : [],
          }
        : null;

    return {
      disciplineType: validType,
      disciplineName: typeof parsed.disciplineName === 'string' ? parsed.disciplineName : '',
      selectedDays,
      minutesPerDay:
        typeof parsed.minutesPerDay === 'number' && parsed.minutesPerDay >= 10 && parsed.minutesPerDay <= 600
          ? parsed.minutesPerDay
          : 60,
      completedIds,
      customQuestion: typeof parsed.customQuestion === 'string' ? parsed.customQuestion : '',
      aiResult,
    };
  } catch {
    return getDefaultState();
  }
}

export const ChecklistDeadlinesApp: React.FC<ChecklistDeadlinesAppProps> = ({ onShowToast }) => {
  const [state, setState] = useState<PersistedChecklistState>(() => loadInitialState());
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [copiedWord, setCopiedWord] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeDeliveries = getDeliveriesForType(state.disciplineType);
  const completedCount = activeDeliveries.filter((d) => state.completedIds.includes(d.id)).length;
  const totalCount = activeDeliveries.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const toggleDay = (dayKey: DayKey) => {
    setState((prev) => {
      const exists = prev.selectedDays.includes(dayKey);
      const nextDays = exists
        ? prev.selectedDays.filter((k) => k !== dayKey)
        : [...prev.selectedDays, dayKey];
      return { ...prev, selectedDays: nextDays };
    });
  };

  const toggleDelivery = (id: string) => {
    setState((prev) => {
      const exists = prev.completedIds.includes(id);
      const nextIds = exists
        ? prev.completedIds.filter((item) => item !== id)
        : [...prev.completedIds, id];
      return { ...prev, completedIds: nextIds };
    });
  };

  const handleSelectDisciplineType = (type: '5_semanas' | 'imersao_10') => {
    setAiError('');
    setState((prev) => ({
      ...prev,
      disciplineType: type,
      aiResult: prev.disciplineType !== type ? null : prev.aiResult,
    }));
  };

  const handleAskAi = async (
    action: 'start_today' | 'short_time' | 'custom_message',
    promptText: string
  ) => {
    if (!state.disciplineType) return;
    setAiError('');
    setIsAiLoading(true);
    try {
      const orderedDays = DAYS_OF_WEEK.filter((d) => state.selectedDays.includes(d.key)).map((d) => ({
        key: d.key,
        label: d.label,
      }));
      const response = await fetch('/api/checklist-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          promptText,
          disciplineType: state.disciplineType,
          disciplineName: state.disciplineName,
          selectedDays: orderedDays,
          minutesPerDay: state.minutesPerDay,
          deliveries: activeDeliveries.map((d) => ({
            label: d.label,
            deadline: d.deadline,
            completed: state.completedIds.includes(d.id),
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Não foi possível consultar a IA agora.');
      }

      setState((prev) => ({
        ...prev,
        aiResult: {
          shortAnswer: data.shortAnswer || '',
          focusToday: data.focusToday || '',
          microSteps: Array.isArray(data.microSteps) ? data.microSteps : [],
        },
      }));
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Erro ao consultar a IA.');
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleCopyForWord = async () => {
    const typeLabel =
      state.disciplineType === '5_semanas'
        ? 'Disciplina de 5 semanas'
        : 'Disciplina de Imersão Profissional — 10 semanas';
    const dayLabels = DAYS_OF_WEEK.filter((d) => state.selectedDays.includes(d.key))
      .map((d) => d.short)
      .join(', ');

    const lines: string[] = [
      'CHECKLIST DE PRAZOS E METAS (IA)',
      `Tipo de disciplina: ${typeLabel}`,
      `Disciplina: ${state.disciplineName.trim() || 'Não informada'}`,
      `Dias disponíveis: ${dayLabels || 'Não selecionados'}`,
      `Tempo livre por dia: ${state.minutesPerDay} minutos`,
      `Progresso das entregas: ${progressPercent}% (${completedCount} de ${totalCount})`,
      '',
    ];

    if (state.aiResult) {
      lines.push(`FOCO DE HOJE (IA): ${state.aiResult.focusToday}`);
      if (state.aiResult.microSteps.length > 0) {
        lines.push('Microetapas para hoje:');
        state.aiResult.microSteps.forEach((step) => {
          lines.push(`[ ] ${step}`);
        });
      }
      lines.push('');
    }

    lines.push('ENTREGAS E PRAZOS REAIS:');
    activeDeliveries.forEach((item) => {
      const mark = state.completedIds.includes(item.id) ? '[x]' : '[ ]';
      const noticePart = item.notice ? ` (${item.notice})` : '';
      lines.push(`${mark} ${item.label} — ${item.deadline}${noticePart}`);
    });

    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopiedWord(true);
    if (onShowToast) {
      onShowToast('Checklist copiado para o Word!');
    }
    window.setTimeout(() => setCopiedWord(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Mini-App */}
      <div className="bg-navy-900 text-white rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center text-xl shadow-md shrink-0">
              <i className="fa-solid fa-list-check"></i>
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 font-heading block">
                Organização de Estudos • Prazos e Metas
              </span>
              <h2 className="text-xl sm:text-2xl font-black font-heading text-white">
                Checklist de Prazos e Metas (IA)
              </h2>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 text-sky-200 px-3 py-1.5 rounded-full border border-white/15 self-start sm:self-auto">
            <i className="fa-solid fa-floppy-disk"></i> Salvo automaticamente no navegador
          </span>
        </div>
      </div>

      {/* BLOCO 1: Entrada enxuta com liberação obrigatória */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
              1
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
              Entrada enxuta com liberação obrigatória
            </h3>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full font-heading">
            Etapa obrigatória
          </span>
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 font-heading mb-2">
            Tipo de disciplina *
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSelectDisciplineType('5_semanas')}
              className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                state.disciplineType === '5_semanas'
                  ? 'border-brand-blue bg-blue-50/70 shadow-xs'
                  : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-navy-900 font-heading">
                  Disciplina de 5 semanas
                </span>
                {state.disciplineType === '5_semanas' && (
                  <i className="fa-solid fa-circle-check text-brand-blue"></i>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Lista completa de entregas do módulo de 5 semanas (incluindo Semana de Conhecimentos Gerais).
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectDisciplineType('imersao_10')}
              className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
                state.disciplineType === 'imersao_10'
                  ? 'border-brand-blue bg-blue-50/70 shadow-xs'
                  : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-navy-900 font-heading">
                  Disciplina de Imersão Profissional — 10 semanas
                </span>
                {state.disciplineType === 'imersao_10' && (
                  <i className="fa-solid fa-circle-check text-brand-blue"></i>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Prazos específicos da disciplina de Imersão Profissional (Atividade de Estudo 1 e MAPA).
              </p>
            </button>
          </div>
        </div>

        {!state.disciplineType ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
            <i className="fa-solid fa-lock text-amber-600 text-base shrink-0"></i>
            <span>
              <strong>Escolha obrigatória:</strong> selecione acima o <strong>Tipo de disciplina</strong> para liberar os demais campos, o assistente de IA e a lista de entregas correspondente.
            </span>
          </div>
        ) : (
          <div className="space-y-4 pt-2 border-t border-slate-100 animate-fadeIn">
            <div>
              <label
                htmlFor="checklist-discipline-name"
                className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 font-heading mb-1.5"
              >
                Nome da disciplina
              </label>
              <input
                id="checklist-discipline-name"
                type="text"
                value={state.disciplineName}
                onChange={(e) => setState((prev) => ({ ...prev, disciplineName: e.target.value }))}
                placeholder="Digite o nome da sua disciplina..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 font-heading mb-2">
                Dias da semana disponíveis
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((day) => {
                  const active = state.selectedDays.includes(day.key);
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => toggleDay(day.key)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold font-heading border transition-all cursor-pointer ${
                        active
                          ? 'bg-brand-blue text-white border-brand-blue shadow-xs'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-brand-blue/50'
                      }`}
                    >
                      {day.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="checklist-minutes-input"
                className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 font-heading mb-2"
              >
                Tempo livre por dia (minutos)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="checklist-minutes-input"
                  type="number"
                  min={10}
                  max={600}
                  step={5}
                  value={state.minutesPerDay}
                  onChange={(e) => {
                    const val = Math.max(10, Math.min(600, Number(e.target.value) || 10));
                    setState((prev) => ({ ...prev, minutesPerDay: val }));
                  }}
                  className="w-28 px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-navy-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                />
                {MINUTE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setState((prev) => ({ ...prev, minutesPerDay: preset }))}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      state.minutesPerDay === preset
                        ? 'bg-navy-900 text-white border-navy-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {preset} min
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BLOCO 2 e BLOCO 3 liberados após seleção do Tipo de disciplina */}
      {state.disciplineType && (
        <>
          {/* BLOCO 2: Assistente de IA de execução rápida */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                  2
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                  Assistente de IA de execução rápida
                </h3>
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full font-heading">
                Foco de hoje
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isAiLoading}
                onClick={() =>
                  handleAskAi(
                    'start_today',
                    'Por onde começo hoje considerando meus prazos e meu tempo livre?'
                  )
                }
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold font-heading transition-colors cursor-pointer disabled:opacity-60 flex items-center gap-2"
              >
                <i className="fa-solid fa-play"></i> Por onde começo hoje?
              </button>
              <button
                type="button"
                disabled={isAiLoading}
                onClick={() =>
                  handleAskAi(
                    'short_time',
                    'Estou com pouco tempo hoje. Qual é o passo mais importante e rápido para fazer agora?'
                  )
                }
                className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold font-heading transition-colors cursor-pointer disabled:opacity-60 flex items-center gap-2"
              >
                <i className="fa-solid fa-hourglass-half"></i> Estou com pouco tempo
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!state.customQuestion.trim() || isAiLoading) return;
                handleAskAi('custom_message', state.customQuestion.trim());
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={state.customQuestion}
                onChange={(e) => setState((prev) => ({ ...prev, customQuestion: e.target.value }))}
                placeholder="Tire uma dúvida rápida de planejamento (ex.: como dividir a semana?)"
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
              />
              <button
                type="submit"
                disabled={isAiLoading || !state.customQuestion.trim()}
                className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-navy-900 text-white text-xs font-bold font-heading transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
              >
                {isAiLoading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i> Pensando...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-paper-plane"></i> Perguntar à IA
                  </>
                )}
              </button>
            </form>

            {aiError && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                <i className="fa-solid fa-circle-exclamation text-red-600"></i>
                <span>{aiError}</span>
              </div>
            )}

            {state.aiResult && (
              <div className="p-4 rounded-xl bg-slate-50 border border-blue-200 space-y-3">
                {state.aiResult.shortAnswer && (
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {state.aiResult.shortAnswer}
                  </p>
                )}
                <div className="p-3.5 rounded-xl bg-white border border-blue-200">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue font-heading block mb-1">
                    Foco de hoje ({state.minutesPerDay} min disponíveis)
                  </span>
                  <p className="text-sm font-bold text-navy-900">{state.aiResult.focusToday}</p>
                </div>
                {state.aiResult.microSteps.length > 0 && (
                  <div>
                    <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                      Microetapas recomendadas:
                    </span>
                    <ul className="space-y-1.5">
                      {state.aiResult.microSteps.map((step, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-slate-700 flex items-start gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200"
                        >
                          <span className="font-extrabold text-brand-blue">{idx + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* BLOCO 3: Entregas dinâmicas conforme tipo de disciplina, barra igualitária e cópia para Word */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                  3
                </span>
                <div>
                  <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                    Entregas e prazos reais
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {state.disciplineType === '5_semanas'
                      ? 'Disciplina de 5 semanas • 6 entregas'
                      : 'Imersão Profissional (10 semanas) • 2 entregas'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyForWord}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-heading transition-all cursor-pointer flex items-center gap-2 self-start sm:self-auto ${
                  copiedWord
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-navy-900 hover:bg-brand-blue text-white shadow-xs'
                }`}
              >
                <i className={`fa-solid ${copiedWord ? 'fa-check' : 'fa-file-word'}`}></i>
                {copiedWord ? 'Copiado para o Word!' : 'Copiar para o Word'}
              </button>
            </div>

            {/* Barra visual horizontal 0% a 100% igualitária */}
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-navy-900 mb-2">
                <span className="font-heading">Progresso das entregas (peso igualitário)</span>
                <span className="text-brand-blue font-extrabold">
                  {progressPercent}% ({completedCount} de {totalCount})
                </span>
              </div>
              <div className="w-full h-3.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-brand-blue transition-all duration-300 rounded-full"
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Lista dinâmica das entregas */}
            <div className="space-y-2.5">
              {activeDeliveries.map((item) => {
                const checked = state.completedIds.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer ${
                      checked
                        ? 'bg-blue-50/50 border-brand-blue/40'
                        : 'bg-white border-slate-200 hover:border-brand-blue/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDelivery(item.id)}
                      className="mt-0.5 w-4 h-4 accent-brand-blue rounded cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-bold font-heading ${
                              checked ? 'line-through text-slate-500' : 'text-navy-900'
                            }`}
                          >
                            {item.label}
                          </span>
                          {item.closedBadge && (
                            <span className="text-[10px] font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
                              {item.closedBadge}
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg w-fit shrink-0">
                          <i className="fa-regular fa-clock"></i> {item.deadline}
                        </span>
                      </div>
                      {item.notice && (
                        <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-2 flex items-center gap-1.5">
                          <i className="fa-solid fa-circle-info text-amber-600 shrink-0"></i>
                          <span>{item.notice}</span>
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
