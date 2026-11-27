import React, { useEffect, useMemo, useState } from 'react';

type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';
type DisciplineType = '' | '5_semanas' | 'imersao_10';
type StudyGroup = 'aulas' | 'atividades' | 'revisao';
type BlockStatus = 'pending' | 'done' | 'missed';
type AssistantAction = 'quick_prompt' | 'custom_message' | 'generate_plan' | 'rebalance_week';

interface DayOption {
  key: DayKey;
  short: string;
  label: string;
}

interface StudyBlock {
  id: string;
  dayKey: DayKey;
  dayLabel: string;
  group: StudyGroup;
  tagLabel: string;
  title: string;
  description: string;
  deadlineTag?: string;
  durationMinutes: number;
  status: BlockStatus;
  microSteps: string[];
}

interface FocusToday {
  title: string;
  why: string;
  durationMinutes: number;
  microSteps: string[];
  completedStepIndexes: number[];
}

interface ActivityItem {
  id: string;
  label: string;
  deadlineTag: string;
  note?: string;
  colorClass: string;
}

interface MaterialCardItem {
  title: string;
  detail: string;
  icon: string;
}

interface PersistedState {
  disciplineType: DisciplineType;
  disciplineName: string;
  selectedDays: DayKey[];
  minutesPerDay: number;
  blocks: StudyBlock[];
  completedActivityIds: string[];
  focusToday: FocusToday | null;
  assistantMessage: string;
  customPromptDraft: string;
  hasAiPlan: boolean;
  lastGeneratedAt: string | null;
  generationCount: number;
}

interface StudyPlanGeneratorProps {
  onShowToast?: (message: string) => void;
}

const STORAGE_KEY = 'gestao_em_foco_assistente_ia_v1';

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

const QUICK_AI_PROMPTS = [
  {
    id: 'late',
    label: 'Estou atrasado, por onde começo?',
    icon: 'fa-compass',
    prompt:
      'Estou atrasado nos estudos desta disciplina. Me ajude a priorizar o que vence primeiro e monte microetapas bem simples para eu retomar sem pânico.',
  },
  {
    id: 'short_time',
    label: 'Tenho pouco tempo hoje',
    icon: 'fa-hourglass-half',
    prompt:
      'Hoje estou com pouco tempo e cansado. Defina um Foco de hoje bem curto (15 a 25 minutos) e distribua o restante da semana sem sobrecarga.',
  },
  {
    id: 'micro_steps',
    label: 'Quebrar tarefa em passos pequenos',
    icon: 'fa-cubes-stacked',
    prompt:
      'Estou travado para começar. Quebre as tarefas da semana e o Foco de hoje em passos pequenos e fáceis de executar.',
  },
];

const GROUP_META: Record<
  StudyGroup,
  { label: string; icon: string; badgeClass: string; barColor: string }
> = {
  aulas: {
    label: 'Materiais / Aulas',
    icon: 'fa-circle-play',
    badgeClass: 'bg-blue-50 text-brand-blue border-blue-200',
    barColor: '#0056b3',
  },
  atividades: {
    label: 'Atividades',
    icon: 'fa-pen-to-square',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    barColor: '#4f46e5',
  },
  revisao: {
    label: 'Revisão / Prova',
    icon: 'fa-clipboard-check',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    barColor: '#d97706',
  },
};

function formatMinutes(total: number): string {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getTodayDayOption(): DayOption {
  const jsDay = new Date().getDay(); // 0=dom, 1=seg ... 6=sab
  const mapByJsDay: DayKey[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];
  const key = mapByJsDay[jsDay] || 'seg';
  return DAYS_OF_WEEK.find((d) => d.key === key) || DAYS_OF_WEEK[0];
}

function splitDayMinutes(totalMinutes: number): number[] {
  if (totalMinutes < 40) return [totalMinutes];
  if (totalMinutes <= 105) {
    const first = Math.round((totalMinutes * 0.55) / 5) * 5 || Math.floor(totalMinutes / 2);
    const second = Math.max(10, totalMinutes - first);
    return [first, second];
  }
  const part1 = Math.round((totalMinutes * 0.35) / 5) * 5;
  const part2 = Math.round((totalMinutes * 0.35) / 5) * 5;
  const part3 = Math.max(15, totalMinutes - part1 - part2);
  return [part1, part2, part3];
}

function getDefaultState(): PersistedState {
  return {
    disciplineType: '',
    disciplineName: '',
    selectedDays: ['seg', 'ter', 'qua', 'qui', 'sex'],
    minutesPerDay: 60,
    blocks: [],
    completedActivityIds: [],
    focusToday: null,
    assistantMessage: '',
    customPromptDraft: '',
    hasAiPlan: false,
    lastGeneratedAt: null,
    generationCount: 0,
  };
}

function normalizeBlockStatus(raw: unknown): BlockStatus {
  if (raw === 'done' || raw === 'missed' || raw === 'pending') return raw;
  return 'pending';
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const validType: DisciplineType =
        parsed.disciplineType === '5_semanas' || parsed.disciplineType === 'imersao_10'
          ? parsed.disciplineType
          : '';

      const blocks: StudyBlock[] = Array.isArray(parsed.blocks)
        ? parsed.blocks.map((b) => ({
            id: String(b.id || ''),
            dayKey: b.dayKey,
            dayLabel: b.dayLabel,
            group: b.group === 'atividades' || b.group === 'revisao' ? b.group : 'aulas',
            tagLabel: String(b.tagLabel || 'O que estudar'),
            title: String(b.title || ''),
            description: String(b.description || ''),
            deadlineTag: b.deadlineTag ? String(b.deadlineTag) : undefined,
            durationMinutes: Math.max(10, Number(b.durationMinutes) || 30),
            status: normalizeBlockStatus(b.status),
            microSteps: Array.isArray(b.microSteps) ? b.microSteps.map(String) : [],
          }))
        : [];

      const focusRaw = parsed.focusToday;
      const focusToday: FocusToday | null =
        focusRaw && typeof focusRaw === 'object' && typeof focusRaw.title === 'string'
          ? {
              title: focusRaw.title,
              why: String(focusRaw.why || ''),
              durationMinutes: Math.max(10, Number(focusRaw.durationMinutes) || 20),
              microSteps: Array.isArray(focusRaw.microSteps) ? focusRaw.microSteps.map(String) : [],
              completedStepIndexes: Array.isArray(focusRaw.completedStepIndexes)
                ? focusRaw.completedStepIndexes.filter((n): n is number => typeof n === 'number')
                : [],
            }
          : null;

      return {
        disciplineType: validType,
        disciplineName: typeof parsed.disciplineName === 'string' ? parsed.disciplineName : '',
        selectedDays: Array.isArray(parsed.selectedDays)
          ? parsed.selectedDays
          : ['seg', 'ter', 'qua', 'qui', 'sex'],
        minutesPerDay:
          typeof parsed.minutesPerDay === 'number' && parsed.minutesPerDay >= 15
            ? parsed.minutesPerDay
            : 60,
        blocks,
        completedActivityIds: Array.isArray(parsed.completedActivityIds)
          ? parsed.completedActivityIds
          : [],
        focusToday,
        assistantMessage: typeof parsed.assistantMessage === 'string' ? parsed.assistantMessage : '',
        customPromptDraft:
          typeof parsed.customPromptDraft === 'string' ? parsed.customPromptDraft : '',
        hasAiPlan: Boolean(parsed.hasAiPlan),
        lastGeneratedAt: parsed.lastGeneratedAt ?? null,
        generationCount:
          typeof parsed.generationCount === 'number' ? parsed.generationCount : 0,
      };
    }
  } catch {
    // Fallback
  }
  return getDefaultState();
}

function getPedagogicalData(disciplineType: DisciplineType): {
  activities: ActivityItem[];
  materials: MaterialCardItem[];
} | null {
  if (!disciplineType) return null;

  if (disciplineType === '5_semanas') {
    return {
      activities: [
        {
          id: '5s-mapa',
          label: 'MAPA (Discursivo)',
          deadlineTag: 'Prazo: fecha no domingo (4ª semana da disciplina)',
          note: 'Abre na 2ª feira da 1ª semana da disciplina.',
          colorClass: 'bg-brand-blue',
        },
        {
          id: '5s-ativ1',
          label: 'Atividade 1 (Discursiva)',
          deadlineTag: 'Prazo: fecha no domingo (3ª semana da disciplina)',
          note: 'Abre na 2ª feira da 1ª semana da disciplina.',
          colorClass: 'bg-indigo-600',
        },
        {
          id: '5s-ativ2',
          label: 'Atividade 2 (Objetiva)',
          deadlineTag: 'Prazo: fecha no domingo (4ª semana da disciplina)',
          colorClass: 'bg-sky-600',
        },
        {
          id: '5s-ativ3',
          label: 'Atividade 3 (Objetiva)',
          deadlineTag: 'Prazo: fecha no domingo (4ª semana da disciplina)',
          colorClass: 'bg-cyan-600',
        },
        {
          id: '5s-cg',
          label: 'Semana de Conhecimentos Gerais',
          deadlineTag: 'Prazo: fecha no domingo (7ª semana do módulo)',
          note: 'Abre na 2ª feira da 3ª semana do módulo e conta para as duas disciplinas de 5 semanas.',
          colorClass: 'bg-teal-600',
        },
        {
          id: '5s-prova',
          label: 'Prova Presencial',
          deadlineTag: '5ª semana (1ª disc.) ou 10ª semana (2ª disc.)',
          note: 'Realizada presencialmente ao final da disciplina.',
          colorClass: 'bg-navy-900',
        },
      ],
      materials: [
        {
          title: 'Livro em PDF',
          detail: 'Material base de leitura da disciplina.',
          icon: 'fa-file-pdf',
        },
        {
          title: '4 Aulas Conceituais Gravadas',
          detail: 'Explicam os conteúdos do livro passo a passo.',
          icon: 'fa-circle-play',
        },
        {
          title: '1 Aula de Estudo de Caso',
          detail: 'Mostra casos reais de mercado e empresas.',
          icon: 'fa-briefcase',
        },
        {
          title: '4 Aulas ao Vivo (Semanas 1 a 4)',
          detail: 'Às quartas-feiras (19h ou 20h40) • Foco atual e prático.',
          icon: 'fa-tower-broadcast',
        },
      ],
    };
  }

  return {
    activities: [
      {
        id: '10s-ativ1',
        label: 'Atividade 1 (Discursiva)',
        deadlineTag: 'Prazo: fecha no domingo (6ª semana do módulo)',
        note: 'Abre na 2ª feira da 1ª semana do módulo.',
        colorClass: 'bg-indigo-600',
      },
      {
        id: '10s-mapa',
        label: 'Atividade MAPA (Discursiva)',
        deadlineTag: 'Prazo: fecha no domingo (10ª semana do módulo)',
        note: 'Abre na 2ª feira da 1ª semana do módulo.',
        colorClass: 'bg-brand-blue',
      },
    ],
    materials: [
      {
        title: '1 E-book da Disciplina',
        detail: 'Disponível desde a 1ª semana para guiar seus estudos.',
        icon: 'fa-book-open',
      },
      {
        title: '3 Aulas Gravadas',
        detail: 'Todas liberadas já na 1ª semana do módulo.',
        icon: 'fa-circle-play',
      },
      {
        title: '1 Aula ao Vivo (5ª semana)',
        detail: 'Quarta-feira às 20h40 na 5ª semana do módulo.',
        icon: 'fa-tower-broadcast',
      },
    ],
  };
}

function buildStarterPool(
  disciplineType: DisciplineType,
  disciplineName: string
): Array<{
  group: StudyGroup;
  tagLabel: string;
  title: string;
  description: string;
  deadlineTag?: string;
  preferWednesday?: boolean;
  microSteps: string[];
}> {
  const cleanName = disciplineName.trim();
  const nameSuffix = cleanName ? ` de ${cleanName}` : ' da disciplina';

  if (disciplineType === '5_semanas') {
    return [
      {
        group: 'aulas',
        tagLabel: 'O que estudar',
        title: `Ler o Livro em PDF${nameSuffix}`,
        description: 'Leia em trechos curtos e destaque os conceitos centrais.',
        microSteps: [
          'Abrir o Livro em PDF no Studeo e ver o sumário do tema atual',
          'Ler 4 a 6 páginas marcando as palavras-chave',
          'Anotar 3 pontos principais com suas próprias palavras',
        ],
      },
      {
        group: 'aulas',
        tagLabel: 'O que estudar',
        title: 'Assistir às Aulas Conceituais + Estudo de Caso',
        description: 'Aulas gravadas baseadas no livro em PDF e casos reais de mercado.',
        microSteps: [
          'Separar 1 aula conceitual para assistir sem pressa',
          'Pausar na metade para anotar 1 exemplo prático',
          'Conferir como o tema aparece no Estudo de Caso',
        ],
      },
      {
        group: 'aulas',
        tagLabel: 'O que estudar',
        title: 'Aula ao Vivo (Quarta-feira)',
        description: '4 aulas ao vivo nas semanas 1 a 4. Se não puder ao vivo, veja a gravação.',
        preferWednesday: true,
        microSteps: [
          'Acessar AULA AO VIVO no Studeo no horário da turma ou abrir a gravação',
          'Anotar as orientações do professor sobre as atividades',
        ],
      },
      {
        group: 'atividades',
        tagLabel: 'Atividade',
        title: 'Fazer a Atividade 1 (Discursiva)',
        description: 'Escreva com suas palavras usando o livro em PDF como apoio.',
        deadlineTag: 'Prazo: fecha no domingo (3ª semana)',
        microSteps: [
          'Ler o enunciado completo e sublinhar o que está sendo pedido',
          'Fazer um rascunho em 3 tópicos curtos antes de digitar',
          'Revisar a clareza do texto e salvar/enviar no Studeo',
        ],
      },
      {
        group: 'atividades',
        tagLabel: 'Atividade',
        title: 'Avançar no MAPA + Atividades 2 e 3',
        description: 'MAPA discursivo e Atividades 2 e 3 objetivas disponíveis no Studeo.',
        deadlineTag: 'Prazo: fecha no domingo (4ª semana)',
        microSteps: [
          'Abrir o modelo/orientação do MAPA e dividir em pequenas etapas',
          'Resolver metade das questões da Atividade 2 ou 3 com calma',
        ],
      },
      {
        group: 'atividades',
        tagLabel: 'Atividade',
        title: 'Semana de Conhecimentos Gerais',
        description: 'Abre na 3ª semana do módulo e fecha no domingo da 7ª semana.',
        deadlineTag: 'Prazo: fecha no domingo (7ª semana)',
        microSteps: [
          'Assistir ao conteúdo base de Conhecimentos Gerais',
          'Responder à atividade no prazo para contar nas duas disciplinas',
        ],
      },
      {
        group: 'revisao',
        tagLabel: 'Revisão / Prova',
        title: 'Revisar resumos para a Prova Presencial',
        description: 'Releia seus grifos e anotações antes da avaliação presencial.',
        deadlineTag: '5ª semana (1ª disc.) ou 10ª semana (2ª disc.)',
        microSteps: [
          'Reler apenas suas anotações e grifos principais do PDF',
          'Fazer 5 perguntas rápidas para testar o que lembrou',
        ],
      },
    ];
  }

  return [
    {
      group: 'aulas',
      tagLabel: 'O que estudar',
      title: `Ler o E-book${nameSuffix}`,
      description: 'Leia aos poucos e anote ideias que ajudem no seu projeto.',
      microSteps: [
        'Baixar o E-book no Studeo e ler a primeira seção',
        'Anotar 2 ideias aplicáveis na Atividade 1 ou no MAPA',
      ],
    },
    {
      group: 'aulas',
      tagLabel: 'O que estudar',
      title: 'Assistir às 3 Aulas Gravadas',
      description: 'Liberadas desde a 1ª semana do módulo. Pause para anotar os exemplos.',
      microSteps: [
        'Assistir 15 a 20 minutos da aula gravada com foco total',
        'Anotar os exemplos práticos citados pelo professor',
      ],
    },
    {
      group: 'aulas',
      tagLabel: 'O que estudar',
      title: 'Aula ao Vivo da Imersão (5ª semana, Quarta às 20h40)',
      description: 'Encontro único ao vivo para tirar dúvidas das atividades.',
      preferWednesday: true,
      microSteps: [
        'Anotar suas dúvidas sobre Atividade 1 e MAPA antes da aula',
        'Participar às 20h40 ou assistir à gravação na semana',
      ],
    },
    {
      group: 'atividades',
      tagLabel: 'Atividade',
      title: 'Fazer a Atividade 1 (Discursiva)',
      description: 'Abriu na 2ª feira da 1ª semana. Faça por etapas sem deixar para o fim.',
      deadlineTag: 'Prazo: fecha no domingo (6ª semana)',
      microSteps: [
        'Ler o enunciado e listar os itens obrigatórios da resposta',
        'Redigir a primeira metade usando o E-book como base',
        'Revisar ortografia e enviar antes do domingo',
      ],
    },
    {
      group: 'atividades',
      tagLabel: 'Atividade',
      title: 'Construir a Atividade MAPA (Discursiva)',
      description: 'Abriu na 2ª feira da 1ª semana. Revise sua escrita antes de enviar no Studeo.',
      deadlineTag: 'Prazo: fecha no domingo (10ª semana)',
      microSteps: [
        'Baixar o template/roteiro do MAPA e ler todas as etapas',
        'Preencher uma parte do projeto por sessão de estudo',
      ],
    },
    {
      group: 'revisao',
      tagLabel: 'Revisão',
      title: 'Revisar entregas e conferir prazos no Studeo',
      description: 'Confira a formatação da Atividade 1 e do MAPA antes do envio final.',
      microSteps: [
        'Conferir se o arquivo anexado no Studeo está correto',
        'Verificar status de envio das atividades discursivas',
      ],
    },
  ];
}

function buildStarterBlocks(
  disciplineType: DisciplineType,
  disciplineName: string,
  selectedDays: DayKey[],
  minutesPerDay: number,
  rotation: number,
  previousBlocks: StudyBlock[]
): StudyBlock[] {
  if (
    !disciplineType ||
    selectedDays.length === 0 ||
    !Number.isFinite(minutesPerDay) ||
    minutesPerDay < 15
  ) {
    return [];
  }

  const orderedDays = DAYS_OF_WEEK.filter((d) => selectedDays.includes(d.key));
  const safeMinutes = Math.max(15, Math.min(600, Math.round(minutesPerDay)));
  const pool = buildStarterPool(disciplineType, disciplineName);
  const wednesdayItem = pool.find((p) => p.preferWednesday);
  const normalPool = pool.filter((p) => !p.preferWednesday);

  const prevBySlot = new Map<string, BlockStatus>();
  previousBlocks.forEach((b) => {
    const parts = b.id.split('-');
    if (parts.length >= 3) {
      prevBySlot.set(`${parts[1]}-${parts[2]}`, b.status);
    }
  });

  const newBlocks: StudyBlock[] = [];
  let slotIndex = 0;
  let placedLive = false;

  orderedDays.forEach((day) => {
    const durations = splitDayMinutes(safeMinutes);
    durations.forEach((duration, idxInDay) => {
      let chosen;
      if (wednesdayItem && !placedLive && day.key === 'qua') {
        chosen = wednesdayItem;
        placedLive = true;
      } else {
        const source = normalPool.length > 0 ? normalPool : pool;
        chosen = source[(slotIndex + rotation) % source.length];
      }

      const slotKey = `${day.key}-${idxInDay}`;
      newBlocks.push({
        id: `blk-${day.key}-${idxInDay}-${slotIndex}`,
        dayKey: day.key,
        dayLabel: day.label,
        group: chosen.group,
        tagLabel: chosen.tagLabel,
        title: chosen.title,
        description: chosen.description,
        deadlineTag: chosen.deadlineTag,
        durationMinutes: duration,
        status: prevBySlot.get(slotKey) ?? 'pending',
        microSteps: chosen.microSteps,
      });
      slotIndex++;
    });
  });

  return newBlocks;
}

function buildStarterFocus(
  disciplineType: DisciplineType,
  disciplineName: string,
  minutesPerDay: number
): FocusToday | null {
  if (!disciplineType) return null;
  const cleanName = disciplineName.trim();
  const titleLabel = cleanName ? ` (${cleanName})` : '';
  const safeDur = Math.max(15, Math.min(35, Math.round((minutesPerDay || 60) * 0.5)));

  if (disciplineType === '5_semanas') {
    return {
      title: `Ler 4 páginas do Livro PDF + checar prazo da Atividade 1${titleLabel}`,
      why: 'Começar por um trecho pequeno do livro já destrava a Atividade 1 sem deixar acumular.',
      durationMinutes: safeDur,
      microSteps: [
        'Entre no Studeo e baixe/abra o Livro em PDF da disciplina',
        'Leia apenas 4 páginas grifando os pontos principais',
        'Abra o enunciado da Atividade 1 só para saber o que ela pede',
      ],
      completedStepIndexes: [],
    };
  }

  return {
    title: `Abrir o E-book e mapear a Atividade 1${titleLabel}`,
    why: 'Na Imersão de 10 semanas, ler o enunciado cedo evita correria perto do fechamento.',
    durationMinutes: safeDur,
    microSteps: [
      'Abra o E-book da disciplina e leia os primeiros tópicos',
      'Confira os requisitos da Atividade 1 no Studeo',
      'Anote em 3 linhas sua ideia inicial de resposta',
    ],
    completedStepIndexes: [],
  };
}

export const StudyPlanGenerator: React.FC<StudyPlanGeneratorProps> = ({ onShowToast }) => {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [disciplineType, setDisciplineType] = useState<DisciplineType>(initial.disciplineType);
  const [disciplineName, setDisciplineName] = useState<string>(initial.disciplineName);
  const [selectedDays, setSelectedDays] = useState<DayKey[]>(initial.selectedDays);
  const [minutesPerDay, setMinutesPerDay] = useState<number>(initial.minutesPerDay);
  const [blocks, setBlocks] = useState<StudyBlock[]>(() => {
    if (initial.blocks.length > 0) return initial.blocks;
    return buildStarterBlocks(
      initial.disciplineType,
      initial.disciplineName,
      initial.selectedDays,
      initial.minutesPerDay,
      initial.generationCount,
      []
    );
  });
  const [completedActivityIds, setCompletedActivityIds] = useState<string[]>(
    initial.completedActivityIds
  );
  const [focusToday, setFocusToday] = useState<FocusToday | null>(() => {
    if (initial.focusToday) return initial.focusToday;
    return buildStarterFocus(initial.disciplineType, initial.disciplineName, initial.minutesPerDay);
  });
  const [assistantMessage, setAssistantMessage] = useState<string>(initial.assistantMessage);
  const [customPrompt, setCustomPrompt] = useState<string>(initial.customPromptDraft);
  const [hasAiPlan, setHasAiPlan] = useState<boolean>(initial.hasAiPlan);
  const [lastGeneratedAt, setLastGeneratedAt] = useState<string | null>(initial.lastGeneratedAt);
  const [generationCount, setGenerationCount] = useState<number>(initial.generationCount);

  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string>('');
  const [copiedWordRecently, setCopiedWordRecently] = useState<boolean>(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        disciplineType,
        disciplineName,
        selectedDays,
        minutesPerDay,
        blocks,
        completedActivityIds,
        focusToday,
        assistantMessage,
        customPromptDraft: customPrompt,
        hasAiPlan,
        lastGeneratedAt,
        generationCount,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors
    }
  }, [
    disciplineType,
    disciplineName,
    selectedDays,
    minutesPerDay,
    blocks,
    completedActivityIds,
    focusToday,
    assistantMessage,
    customPrompt,
    hasAiPlan,
    lastGeneratedAt,
    generationCount,
  ]);

  const orderedSelectedDays = useMemo(
    () => DAYS_OF_WEEK.filter((d) => selectedDays.includes(d.key)),
    [selectedDays]
  );

  const weeklyTotalMinutes =
    orderedSelectedDays.length * Math.max(0, Number.isFinite(minutesPerDay) ? minutesPerDay : 0);

  const pedagogical = useMemo(() => getPedagogicalData(disciplineType), [disciplineType]);

  const stats = useMemo(() => {
    const total = blocks.length;
    const completedCount = blocks.filter((b) => b.status === 'done').length;
    const missedCount = blocks.filter((b) => b.status === 'missed').length;
    const totalMins = blocks.reduce((acc, b) => acc + b.durationMinutes, 0);
    const completedMins = blocks
      .filter((b) => b.status === 'done')
      .reduce((acc, b) => acc + b.durationMinutes, 0);
    const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0;

    const groupMins: Record<StudyGroup, number> = {
      aulas: 0,
      atividades: 0,
      revisao: 0,
    };
    blocks.forEach((b) => {
      groupMins[b.group] += b.durationMinutes;
    });

    const groupPercents: Record<StudyGroup, number> = {
      aulas: totalMins > 0 ? Math.round((groupMins.aulas / totalMins) * 100) : 0,
      atividades: totalMins > 0 ? Math.round((groupMins.atividades / totalMins) * 100) : 0,
      revisao: totalMins > 0 ? Math.round((groupMins.revisao / totalMins) * 100) : 0,
    };

    return {
      total,
      completedCount,
      missedCount,
      totalMins,
      completedMins,
      percent,
      groupMins,
      groupPercents,
    };
  }, [blocks]);

  const activityProgress = useMemo(() => {
    if (!pedagogical) return { completed: 0, total: 0, percent: 0, perItemPercent: 0 };
    const total = pedagogical.activities.length;
    const completed = pedagogical.activities.filter((a) =>
      completedActivityIds.includes(a.id)
    ).length;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    const perItemPercent = total > 0 ? Math.round(100 / total) : 0;
    return { completed, total, percent, perItemPercent };
  }, [pedagogical, completedActivityIds]);

  const blocksByDay = useMemo(() => {
    const map = new Map<DayKey, { day: DayOption; items: StudyBlock[] }>();
    DAYS_OF_WEEK.forEach((day) => {
      const items = blocks.filter((b) => b.dayKey === day.key);
      if (items.length > 0) map.set(day.key, { day, items });
    });
    return Array.from(map.values());
  }, [blocks]);

  const scheduleValidationError =
    disciplineType && orderedSelectedDays.length === 0
      ? 'Marque pelo menos um dia da semana que você pode estudar.'
      : disciplineType && (!Number.isFinite(minutesPerDay) || minutesPerDay < 15)
      ? 'Coloque pelo menos 15 minutos livres por dia.'
      : '';

  const syncStarterIfNeeded = (
    nextType: DisciplineType,
    nextName: string,
    nextDays: DayKey[],
    nextMins: number,
    nextRotation: number,
    prevBlocks: StudyBlock[],
    preserveAiPlan: boolean
  ) => {
    if (!nextType) {
      setBlocks([]);
      setFocusToday(null);
      return;
    }

    if (preserveAiPlan && prevBlocks.length > 0) {
      const kept = prevBlocks.filter((b) => nextDays.includes(b.dayKey));
      const missingDays = nextDays.filter((dk) => !kept.some((b) => b.dayKey === dk));
      if (missingDays.length > 0) {
        const extra = buildStarterBlocks(
          nextType,
          nextName,
          missingDays,
          nextMins,
          nextRotation,
          []
        );
        setBlocks([...kept, ...extra]);
      } else {
        setBlocks(kept);
      }
      return;
    }

    const built = buildStarterBlocks(
      nextType,
      nextName,
      nextDays,
      nextMins,
      nextRotation,
      prevBlocks
    );
    setBlocks(built);
    setFocusToday((prevFocus) =>
      prevFocus && preserveAiPlan ? prevFocus : buildStarterFocus(nextType, nextName, nextMins)
    );
  };

  const handleSelectDisciplineType = (type: DisciplineType) => {
    const isChanged = type !== disciplineType;
    setDisciplineType(type);
    setAiError('');
    if (isChanged) {
      setCompletedActivityIds([]);
      setAssistantMessage('');
      setHasAiPlan(false);
      syncStarterIfNeeded(type, disciplineName, selectedDays, minutesPerDay, generationCount, [], false);
      setFocusToday(buildStarterFocus(type, disciplineName, minutesPerDay));
    } else {
      syncStarterIfNeeded(type, disciplineName, selectedDays, minutesPerDay, generationCount, blocks, hasAiPlan);
    }
  };

  const handleDisciplineNameChange = (value: string) => {
    setDisciplineName(value);
    if (!hasAiPlan) {
      syncStarterIfNeeded(disciplineType, value, selectedDays, minutesPerDay, generationCount, blocks, false);
      setFocusToday(buildStarterFocus(disciplineType, value, minutesPerDay));
    }
  };

  const toggleDay = (key: DayKey) => {
    const nextDays = selectedDays.includes(key)
      ? selectedDays.filter((k) => k !== key)
      : [...selectedDays, key];
    setSelectedDays(nextDays);
    syncStarterIfNeeded(
      disciplineType,
      disciplineName,
      nextDays,
      minutesPerDay,
      generationCount,
      blocks,
      hasAiPlan
    );
  };

  const handleMinutesChange = (value: number) => {
    setMinutesPerDay(value);
    syncStarterIfNeeded(
      disciplineType,
      disciplineName,
      selectedDays,
      value,
      generationCount,
      blocks,
      hasAiPlan
    );
  };

  const toggleActivityDone = (id: string) => {
    setCompletedActivityIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const setBlockStatus = (blockId: string, nextStatus: BlockStatus) => {
    setBlocks((prev) =>
      prev.map((b) =>
        b.id === blockId ? { ...b, status: b.status === nextStatus ? 'pending' : nextStatus } : b
      )
    );
  };

  const toggleFocusStep = (idx: number) => {
    setFocusToday((prev) => {
      if (!prev) return null;
      const exists = prev.completedStepIndexes.includes(idx);
      return {
        ...prev,
        completedStepIndexes: exists
          ? prev.completedStepIndexes.filter((i) => i !== idx)
          : [...prev.completedStepIndexes, idx],
      };
    });
  };

  const callAiAssistant = async (action: AssistantAction, promptText: string) => {
    if (!disciplineType || !pedagogical) return;
    if (scheduleValidationError) {
      setAiError(scheduleValidationError);
      return;
    }

    setIsAiLoading(true);
    setAiError('');

    const today = getTodayDayOption();
    const requestPayload = {
      action,
      promptText,
      disciplineType,
      disciplineName,
      selectedDays: orderedSelectedDays,
      minutesPerDay,
      materials: pedagogical.materials.map((m) => ({ title: m.title, detail: m.detail })),
      activities: pedagogical.activities.map((a) => ({
        id: a.id,
        label: a.label,
        deadlineTag: a.deadlineTag,
        completed: completedActivityIds.includes(a.id),
      })),
      currentBlocks: blocks.map((b) => ({
        id: b.id,
        dayKey: b.dayKey,
        dayLabel: b.dayLabel,
        group: b.group,
        title: b.title,
        description: b.description,
        durationMinutes: b.durationMinutes,
        status: b.status,
        microSteps: b.microSteps,
      })),
      todayDayKey: today.key,
      todayDayLabel: today.label,
    };

    try {
      const response = await fetch('/api/study-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestPayload),
      });

      const data = (await response.json()) as {
        error?: string;
        assistantMessage?: string;
        focusToday?: {
          title: string;
          why: string;
          durationMinutes: number;
          microSteps: string[];
        };
        updatedBlocks?: Array<{
          dayKey: DayKey;
          group: StudyGroup;
          tagLabel: string;
          title: string;
          description: string;
          deadlineTag?: string;
          durationMinutes: number;
          microSteps: string[];
        }>;
      };

      if (!response.ok) {
        throw new Error(data?.error || 'Não foi possível obter resposta do Assistente de IA.');
      }

      if (data.assistantMessage) {
        setAssistantMessage(data.assistantMessage);
      }

      if (data.focusToday) {
        setFocusToday({
          title: data.focusToday.title,
          why: data.focusToday.why,
          durationMinutes: data.focusToday.durationMinutes,
          microSteps: data.focusToday.microSteps || [],
          completedStepIndexes: [],
        });
      }

      if (Array.isArray(data.updatedBlocks) && data.updatedBlocks.length > 0) {
        const keptDoneBlocks = blocks.filter(
          (b) => b.status === 'done' && selectedDays.includes(b.dayKey)
        );
        const timestamp = Date.now();
        const aiNewBlocks: StudyBlock[] = data.updatedBlocks.map((item, idx) => {
          const dayInfo = DAYS_OF_WEEK.find((d) => d.key === item.dayKey) || orderedSelectedDays[0];
          return {
            id: `ai-${dayInfo.key}-${idx}-${timestamp}`,
            dayKey: dayInfo.key,
            dayLabel: dayInfo.label,
            group: item.group,
            tagLabel: item.tagLabel,
            title: item.title,
            description: item.description,
            deadlineTag: item.deadlineTag || undefined,
            durationMinutes: item.durationMinutes,
            status: 'pending',
            microSteps: item.microSteps,
          };
        });

        setBlocks([...keptDoneBlocks, ...aiNewBlocks]);
      }

      setHasAiPlan(true);
      setGenerationCount((c) => c + 1);
      setLastGeneratedAt(
        new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      );

      if (action === 'custom_message') {
        setCustomPrompt('');
      }

      onShowToast?.(
        action === 'rebalance_week'
          ? 'Semana reajustada pela IA com sucesso!'
          : 'Plano e Foco de hoje atualizados pela IA!'
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erro ao conectar com a IA. Tente novamente.';
      setAiError(msg);
      onShowToast?.(msg);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleRebalanceWeek = () => {
    const missedTitles = blocks
      .filter((b) => b.status === 'missed')
      .map((b) => `${b.dayLabel}: ${b.title}`);
    const prompt =
      missedTitles.length > 0
        ? `Não consegui cumprir estes blocos: ${missedTitles.join('; ')}. Reajuste minha semana nos dias disponíveis em microetapas leves, mantendo o que já concluí.`
        : 'Preciso reajustar minha semana atual para conseguir cumprir tudo sem sobrecarga.';
    void callAiAssistant('rebalance_week', prompt);
  };

  const handleClearAll = () => {
    setDisciplineType('');
    setDisciplineName('');
    setSelectedDays(['seg', 'ter', 'qua', 'qui', 'sex']);
    setMinutesPerDay(60);
    setBlocks([]);
    setCompletedActivityIds([]);
    setFocusToday(null);
    setAssistantMessage('');
    setCustomPrompt('');
    setHasAiPlan(false);
    setAiError('');
    setLastGeneratedAt(null);
    setGenerationCount(0);
    onShowToast?.('Assistente limpo! Escolha o tipo de disciplina para começar.');
  };

  const handleCopyForWord = async () => {
    if (blocks.length === 0 || !pedagogical) return;

    const cleanTitle = disciplineName.trim() || 'Minha Disciplina';
    const typeText =
      disciplineType === '5_semanas'
        ? 'Disciplina de 5 semanas'
        : 'Disciplina de Imersão Profissional — 10 semanas';

    const getMark = (status: BlockStatus) => {
      if (status === 'done') return '[x]';
      if (status === 'missed') return '[!]';
      return '[ ]';
    };

    const plainLines: string[] = [
      `ASSISTENTE DE ORGANIZAÇÃO E EXECUÇÃO DE ESTUDOS (IA) — ${cleanTitle.toUpperCase()}`,
      `Tipo: ${typeText}`,
      `Tempo planejado: ${formatMinutes(stats.totalMins)}/semana (${orderedSelectedDays.length} dia(s) • ${minutesPerDay} min/dia)`,
      `Progresso das atividades: ${activityProgress.completed} de ${activityProgress.total} atividades concluídas (${activityProgress.percent}%)`,
      `Progresso dos blocos da semana: ${stats.percent}% (${stats.completedCount} de ${stats.total} blocos concluídos)`,
      '',
    ];

    if (focusToday) {
      plainLines.push(`FOCO DE HOJE (${focusToday.durationMinutes} min): ${focusToday.title}`);
      if (focusToday.why) plainLines.push(`Por quê: ${focusToday.why}`);
      focusToday.microSteps.forEach((step, idx) => {
        const doneStep = focusToday.completedStepIndexes.includes(idx);
        plainLines.push(`  ${doneStep ? '[x]' : '[ ]'} ${step}`);
      });
      plainLines.push('');
    }

    if (assistantMessage) {
      plainLines.push(`ORIENTAÇÃO DO ASSISTENTE (IA): ${assistantMessage}`, '');
    }

    plainLines.push(
      'ATIVIDADES E PRAZOS:',
      ...pedagogical.activities.map(
        (act) =>
          `  ${completedActivityIds.includes(act.id) ? '[x]' : '[ ]'} ${act.label} — ${act.deadlineTag}${
            act.note ? ` (${act.note})` : ''
          }`
      ),
      '',
      'CRONOGRAMA DA SEMANA:'
    );

    blocksByDay.forEach(({ day, items }) => {
      const dayMins = items.reduce((s, i) => s + i.durationMinutes, 0);
      plainLines.push(`\n• ${day.label} (${formatMinutes(dayMins)})`);
      items.forEach((item) => {
        const mark = getMark(item.status);
        const statusHint = item.status === 'missed' ? ' [Não consegui — reajustar]' : '';
        plainLines.push(
          `   ${mark} [${item.durationMinutes} min] ${item.title} (${item.tagLabel})${
            item.deadlineTag ? ` — ${item.deadlineTag}` : ''
          }${statusHint}`
        );
        item.microSteps.forEach((step) => {
          plainLines.push(`      - [ ] ${step}`);
        });
      });
    });

    const plainText = plainLines.join('\n').trim();

    const focusHtml = focusToday
      ? `<div style="background:#eef6ff;border-left:4px solid #0056b3;padding:10px 14px;margin:12px 0;">
           <h3 style="color:#001e3d;margin:0 0 4px 0;">Foco de hoje (${focusToday.durationMinutes} min): ${escapeHtml(
          focusToday.title
        )}</h3>
           ${focusToday.why ? `<p style="margin:2px 0 6px 0;color:#334155;">${escapeHtml(focusToday.why)}</p>` : ''}
           <ul style="margin:0;padding-left:20px;">
             ${focusToday.microSteps
               .map(
                 (step, idx) =>
                   `<li>${focusToday.completedStepIndexes.includes(idx) ? '[x]' : '[ ]'} ${escapeHtml(
                     step
                   )}</li>`
               )
               .join('')}
           </ul>
         </div>`
      : '';

    const dayBlocksHtml = blocksByDay
      .map(({ day, items }) => {
        const dayMins = items.reduce((s, i) => s + i.durationMinutes, 0);
        const listItems = items
          .map((item) => {
            const mark = getMark(item.status);
            const deadline = item.deadlineTag ? ` <em>(${escapeHtml(item.deadlineTag)})</em>` : '';
            const stepsHtml =
              item.microSteps.length > 0
                ? `<ul style="margin:4px 0 0 0;padding-left:18px;color:#334155;font-size:10pt;">${item.microSteps
                    .map((s) => `<li>[ ] ${escapeHtml(s)}</li>`)
                    .join('')}</ul>`
                : '';
            return `<li style="margin-bottom:6px;"><strong>${mark} ${item.durationMinutes} min — ${escapeHtml(
              item.title
            )}</strong> [${escapeHtml(item.tagLabel)}]${deadline}<br><span style="color:#475569;font-size:10pt;">${escapeHtml(
              item.description
            )}</span>${stepsHtml}</li>`;
          })
          .join('');
        return `<h3 style="color:#001e3d;margin-top:14px;margin-bottom:6px;font-family:Calibri,Arial,sans-serif;">${escapeHtml(
          day.label
        )} (${escapeHtml(formatMinutes(dayMins))})</h3><ul style="margin-top:0;padding-left:20px;">${listItems}</ul>`;
      })
      .join('');

    const activityRowsHtml = pedagogical.activities
      .map((act) => {
        const mark = completedActivityIds.includes(act.id) ? '[x]' : '[ ]';
        return `<li style="margin-bottom:4px;"><strong>${mark} ${escapeHtml(
          act.label
        )}:</strong> ${escapeHtml(act.deadlineTag)}${
          act.note ? ` <em>(${escapeHtml(act.note)})</em>` : ''
        }</li>`;
      })
      .join('');

    const htmlPayload = `
      <div style="font-family:Calibri,Arial,sans-serif;color:#1e293b;font-size:11pt;line-height:1.45;">
        <h2 style="color:#001e3d;border-bottom:2px solid #0056b3;padding-bottom:6px;margin-bottom:10px;">
          Plano de Estudos (IA) — ${escapeHtml(cleanTitle)}
        </h2>
        <p style="margin:4px 0;"><strong>Tipo:</strong> ${escapeHtml(typeText)}</p>
        <p style="margin:4px 0;"><strong>Carga semanal:</strong> ${escapeHtml(
          formatMinutes(stats.totalMins)
        )} (${orderedSelectedDays.length} dia(s) • ${minutesPerDay} min/dia)</p>
        <p style="margin:4px 0;"><strong>Atividades concluídas:</strong> ${activityProgress.completed} de ${
      activityProgress.total
    } (${activityProgress.percent}%) | <strong>Blocos da semana:</strong> ${stats.percent}% (${
      stats.completedCount
    }/${stats.total})</p>
        ${
          assistantMessage
            ? `<p style="margin:8px 0;color:#0f172a;"><strong>Orientação da IA:</strong> ${escapeHtml(
                assistantMessage
              )}</p>`
            : ''
        }
        ${focusHtml}
        <h3 style="color:#0056b3;margin-top:16px;margin-bottom:6px;">Atividades e Prazos</h3>
        <ul style="margin-top:0;padding-left:20px;">${activityRowsHtml}</ul>
        <h3 style="color:#0056b3;margin-top:16px;margin-bottom:4px;">Cronograma da Semana</h3>
        ${dayBlocksHtml}
      </div>
    `.trim();

    let copied = false;
    try {
      if (
        navigator.clipboard &&
        typeof navigator.clipboard.write === 'function' &&
        typeof ClipboardItem !== 'undefined'
      ) {
        const htmlBlob = new Blob([htmlPayload], { type: 'text/html' });
        const textBlob = new Blob([plainText], { type: 'text/plain' });
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/html': htmlBlob,
            'text/plain': textBlob,
          }),
        ]);
        copied = true;
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(plainText);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        const container = document.createElement('div');
        container.innerHTML = htmlPayload;
        container.style.position = 'fixed';
        container.style.left = '-9999px';
        container.style.top = '0';
        container.setAttribute('contenteditable', 'true');
        document.body.appendChild(container);
        const range = document.createRange();
        range.selectNodeContents(container);
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
        }
        copied = document.execCommand('copy');
        sel?.removeAllRanges();
        document.body.removeChild(container);
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const ta = document.createElement('textarea');
      ta.value = plainText;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(ta);
    }

    if (copied) {
      setCopiedWordRecently(true);
      window.setTimeout(() => setCopiedWordRecently(false), 3500);
      onShowToast?.('Copiado para o Word! Cole com Ctrl+V no Word ou Google Docs.');
    } else {
      onShowToast?.('Não foi possível copiar automaticamente. Tente novamente.');
    }
  };

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (stats.percent / 100) * circumference;

  return (
    <div
      id="assistente-organizacao-estudos-ia"
      className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      {/* Cabeçalho */}
      <div className="bg-navy-900 text-white p-6 sm:px-8 relative overflow-hidden">
        <div className="absolute right-4 -bottom-4 opacity-10 pointer-events-none">
          <i className="fa-solid fa-robot text-[105px]"></i>
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-sky-400 font-heading flex items-center gap-1.5 mb-1">
              <i className="fa-solid fa-sparkles"></i> ORGANIZAÇÃO E EXECUÇÃO GUIADA POR IA
            </span>
            <h3 className="text-xl sm:text-2xl font-black font-heading">
              Assistente de Organização e Execução de Estudos (IA)
            </h3>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Transforme sua disciplina em microetapas simples, descubra o foco de hoje e reajuste a semana sempre que precisar.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold text-sky-200 self-start sm:self-center shrink-0">
            <i className="fa-solid fa-floppy-disk text-sky-400"></i>
            <span>Salvo neste navegador</span>
          </div>
        </div>
      </div>

      {/* Corpo */}
      <div className="p-6 sm:p-8 bg-slate-50/70 space-y-6">
        {/* 1. Entrada obrigatória e simplificada */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-brand-blue text-white text-xs font-black flex items-center justify-center">
                  1
                </span>
                Tipo de disciplina <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] font-bold text-brand-blue bg-brand-blueLight px-2.5 py-1 rounded-full border border-blue-200/70">
                Seleção obrigatória
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectDisciplineType('5_semanas')}
                aria-pressed={disciplineType === '5_semanas'}
                className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                  disciplineType === '5_semanas'
                    ? 'border-brand-blue bg-brand-blueLight/80 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue/60 hover:bg-white'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${
                    disciplineType === '5_semanas'
                      ? 'bg-brand-blue text-white'
                      : 'bg-white text-navy-900 border border-slate-200'
                  }`}
                >
                  <i className="fa-solid fa-calendar-week"></i>
                </div>
                <div>
                  <span className="block text-sm font-extrabold text-navy-900 font-heading">
                    Disciplina de 5 semanas
                  </span>
                  <span className="block text-[11px] text-slate-600 mt-0.5">
                    Livro PDF, 4 aulas conceituais, estudo de caso, 4 ao vivo e 6 atividades avaliativas.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleSelectDisciplineType('imersao_10')}
                aria-pressed={disciplineType === 'imersao_10'}
                className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                  disciplineType === 'imersao_10'
                    ? 'border-brand-blue bg-brand-blueLight/80 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue/60 hover:bg-white'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-base ${
                    disciplineType === 'imersao_10'
                      ? 'bg-brand-blue text-white'
                      : 'bg-white text-navy-900 border border-slate-200'
                  }`}
                >
                  <i className="fa-solid fa-layer-group"></i>
                </div>
                <div>
                  <span className="block text-sm font-extrabold text-navy-900 font-heading">
                    Disciplina de Imersão Profissional — 10 semanas
                  </span>
                  <span className="block text-[11px] text-slate-600 mt-0.5">
                    E-book, 3 aulas gravadas, 1 aula ao vivo (5ª sem.) e 2 atividades discursivas.
                  </span>
                </div>
              </button>
            </div>

            {!disciplineType && (
              <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
                <i className="fa-solid fa-lock text-amber-600 text-base shrink-0"></i>
                <span>
                  <strong>Para começar:</strong> escolha acima se sua disciplina é de <strong>5 semanas</strong> ou <strong>Imersão Profissional — 10 semanas</strong>. Assim que você selecionar, o formulário e o Assistente de IA serão liberados.
                </span>
              </div>
            )}
          </div>

          {disciplineType && (
            <div className="space-y-5 pt-5 border-t border-slate-100 animate-fadeIn">
              <div>
                <label
                  htmlFor="spg-discipline-name"
                  className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading flex items-center gap-2 mb-2"
                >
                  <i className="fa-solid fa-book text-brand-blue"></i>
                  Nome da disciplina
                </label>
                <input
                  id="spg-discipline-name"
                  type="text"
                  value={disciplineName}
                  onChange={(e) => handleDisciplineNameChange(e.target.value)}
                  placeholder="Escreva aqui o nome da sua disciplina..."
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7">
                  <label className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading flex items-center gap-2 mb-2.5">
                    <i className="fa-solid fa-calendar-check text-brand-blue"></i>
                    Dias da semana disponíveis
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {DAYS_OF_WEEK.map((day) => {
                      const isActive = selectedDays.includes(day.key);
                      return (
                        <button
                          key={day.key}
                          type="button"
                          onClick={() => toggleDay(day.key)}
                          aria-pressed={isActive}
                          title={day.label}
                          className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold font-heading transition-all cursor-pointer ${
                            isActive
                              ? 'bg-brand-blue text-white border-brand-blue shadow-sm'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-brand-blue hover:text-brand-blue'
                          }`}
                        >
                          {day.short}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <label
                    htmlFor="spg-minutes-input"
                    className="text-xs sm:text-sm font-extrabold text-navy-900 font-heading flex items-center gap-2 mb-2.5"
                  >
                    <i className="fa-regular fa-clock text-brand-blue"></i>
                    Tempo livre por dia (minutos)
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative w-32">
                      <input
                        id="spg-minutes-input"
                        type="number"
                        min={15}
                        max={600}
                        step={5}
                        value={minutesPerDay}
                        onChange={(e) => handleMinutesChange(Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-xl pl-3.5 pr-11 py-2.5 text-sm font-bold text-navy-900 outline-none focus:border-brand-blue"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        min
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {MINUTE_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => handleMinutesChange(preset)}
                          className={`text-[11px] font-bold px-2.5 py-2 rounded-xl border transition-colors cursor-pointer font-heading ${
                            minutesPerDay === preset
                              ? 'bg-navy-900 text-white border-navy-900'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-brand-blue'
                          }`}
                        >
                          {preset}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {scheduleValidationError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  <span>{scheduleValidationError}</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-blueLight text-brand-blue text-xs font-bold border border-blue-200/70">
                  <i className="fa-solid fa-chart-pie"></i>
                  Seu tempo na semana: {formatMinutes(weeklyTotalMinutes)} ({orderedSelectedDays.length}{' '}
                  dia(s))
                </span>
                <button
                  type="button"
                  disabled={isAiLoading || Boolean(scheduleValidationError)}
                  onClick={() =>
                    void callAiAssistant(
                      'generate_plan',
                      'Organize minha semana de estudos em microetapas claras respeitando meu tempo livre e prioridades.'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-brand-blue hover:bg-navy-900 disabled:opacity-50 text-white text-xs font-extrabold font-heading transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm"
                >
                  <i className={`fa-solid ${isAiLoading ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`}></i>
                  <span>{isAiLoading ? 'Organizando com IA...' : 'Organizar semana com IA'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 2. Painel Interativo de Assistência por IA + Foco de Hoje */}
        {disciplineType && pedagogical && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Painel de Conversa e Ações Rápidas com a IA */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h4 className="font-extrabold text-navy-900 text-sm sm:text-base font-heading flex items-center gap-2">
                      <span className="w-8 h-8 rounded-xl bg-brand-blueLight text-brand-blue flex items-center justify-center text-sm">
                        <i className="fa-solid fa-robot"></i>
                      </span>
                      Converse com seu Assistente de IA
                    </h4>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-brand-blue border border-blue-200 font-heading">
                      Linguagem simples
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-4">
                    Está travado, sem tempo ou atrasado? Escolha um atalho rápido ou conte como está sua rotina para a IA reorganizar sua semana em passos bem curtos:
                  </p>

                  {/* Botões de ação rápida */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {QUICK_AI_PROMPTS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isAiLoading || Boolean(scheduleValidationError)}
                        onClick={() => void callAiAssistant('quick_prompt', item.prompt)}
                        className="px-3.5 py-2 rounded-xl border border-blue-200 bg-brand-blueLight/70 hover:bg-brand-blue hover:text-white hover:border-brand-blue text-navy-900 text-xs font-bold font-heading transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        <i className={`fa-solid ${item.icon} text-brand-blue group-hover:text-white`}></i>
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Campo de texto livre */}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!customPrompt.trim()) return;
                      void callAiAssistant('custom_message', customPrompt.trim());
                    }}
                    className="space-y-2.5"
                  >
                    <label
                      htmlFor="spg-ai-custom-input"
                      className="block text-[11px] font-extrabold text-navy-900 font-heading"
                    >
                      Ou descreva sua rotina ou dificuldade de hoje:
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id="spg-ai-custom-input"
                        type="text"
                        value={customPrompt}
                        onChange={(e) => setCustomPrompt(e.target.value)}
                        disabled={isAiLoading}
                        placeholder="Ex.: Trabalho até 19h e não consegui ler o PDF ontem..."
                        className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-medium text-navy-900 outline-none focus:bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
                      />
                      <button
                        type="submit"
                        disabled={
                          isAiLoading || !customPrompt.trim() || Boolean(scheduleValidationError)
                        }
                        className="px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-brand-blue disabled:opacity-50 text-white text-xs font-extrabold font-heading transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                      >
                        <i className={`fa-solid ${isAiLoading ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>
                        <span>{isAiLoading ? 'Pensando...' : 'Pedir ajuda à IA'}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Estado de carregamento, erro ou resposta da IA */}
                {isAiLoading && (
                  <div className="p-4 rounded-xl bg-brand-blueLight border border-blue-200 text-navy-900 text-xs font-semibold flex items-center gap-3">
                    <i className="fa-solid fa-spinner fa-spin text-brand-blue text-base"></i>
                    <span>A IA está montando seus passos de forma simples e realista...</span>
                  </div>
                )}

                {aiError && !isAiLoading && (
                  <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                    <i className="fa-solid fa-circle-exclamation text-red-600 mt-0.5"></i>
                    <div>
                      <strong className="block font-extrabold font-heading">
                        Não foi possível falar com a IA agora
                      </strong>
                      <span>{aiError}</span>
                    </div>
                  </div>
                )}

                {assistantMessage && !isAiLoading && (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 text-xs leading-relaxed">
                    <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-brand-blue font-heading mb-1">
                      <i className="fa-solid fa-message"></i> Orientação do Assistente
                    </div>
                    <p>{assistantMessage}</p>
                  </div>
                )}
              </div>

              {/* Card "Foco de hoje" */}
              <div className="lg:col-span-5 bg-white rounded-2xl border-2 border-brand-blue/30 shadow-sm p-5 sm:p-6 flex flex-col justify-between">
                {focusToday ? (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-blue text-white text-[10px] font-extrabold uppercase tracking-wider font-heading">
                        <i className="fa-solid fa-bullseye"></i> Foco de hoje
                      </span>
                      <span className="text-xs font-extrabold text-navy-900 font-heading bg-slate-100 px-2.5 py-1 rounded-lg">
                        ~{focusToday.durationMinutes} min
                      </span>
                    </div>

                    <h4 className="text-base font-extrabold text-navy-900 font-heading leading-snug">
                      {focusToday.title}
                    </h4>
                    {focusToday.why && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {focusToday.why}
                      </p>
                    )}

                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <span className="block text-[11px] font-extrabold text-navy-900 font-heading mb-2">
                        Passos pequenos para fazer agora:
                      </span>
                      <div className="space-y-2">
                        {focusToday.microSteps.map((step, idx) => {
                          const stepDone = focusToday.completedStepIndexes.includes(idx);
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleFocusStep(idx)}
                              className={`w-full text-left p-2.5 rounded-xl border text-xs flex items-start gap-2.5 transition-all cursor-pointer ${
                                stepDone
                                  ? 'bg-emerald-50/70 border-emerald-200 text-slate-500 line-through'
                                  : 'bg-slate-50 border-slate-200 hover:border-brand-blue text-navy-900'
                              }`}
                            >
                              <span
                                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 mt-0.5 ${
                                  stepDone
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-white border-slate-300 text-transparent'
                                }`}
                              >
                                <i className="fa-solid fa-check text-[9px]"></i>
                              </span>
                              <span className="font-medium leading-snug">{step}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Marque cada microetapa ao concluir.</span>
                  {hasAiPlan && (
                    <span className="font-bold text-emerald-700 flex items-center gap-1">
                      <i className="fa-solid fa-check-circle"></i> Plano ajustado pela IA
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Materiais Didáticos ("O que estudar") */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h4 className="font-extrabold text-navy-900 text-sm sm:text-base font-heading flex items-center gap-2">
                  <i className="fa-solid fa-book-open text-brand-blue"></i>
                  Seus materiais da disciplina
                </h4>
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-brand-blueLight text-brand-blue border border-blue-200 font-heading">
                  O que estudar
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {pedagogical.materials.map((mat, i) => (
                  <div
                    key={i}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3"
                  >
                    <span className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-brand-blue flex items-center justify-center shrink-0 text-sm">
                      <i className={`fa-solid ${mat.icon}`}></i>
                    </span>
                    <div>
                      <strong className="block text-xs font-extrabold text-navy-900 font-heading">
                        {mat.title}
                      </strong>
                      <span className="block text-[11px] text-slate-600 mt-0.5 leading-snug">
                        {mat.detail}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Barra de Progresso Igualitária (0% a 100%) + Cartões de Atividades e Prazos */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-5">
                <div>
                  <h4 className="font-extrabold text-navy-900 text-sm sm:text-base font-heading flex items-center gap-2">
                    <i className="fa-solid fa-list-check text-brand-blue"></i>
                    Atividades e Progresso
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Marque as atividades concluídas — todas têm o mesmo peso ({activityProgress.perItemPercent}% cada) na barra de avanço.
                  </p>
                </div>
                <span
                  className={`text-xs font-extrabold px-3 py-1.5 rounded-xl border font-heading self-start sm:self-auto ${
                    activityProgress.percent === 100
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-brand-blueLight text-brand-blue border-blue-200'
                  }`}
                >
                  {activityProgress.completed} de {activityProgress.total} atividades concluídas ({activityProgress.percent}%)
                </span>
              </div>

              {/* Barra visual horizontal 0% a 100% */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-1.5">
                  <span>0%</span>
                  <span className="text-brand-blue font-extrabold font-heading">
                    {activityProgress.percent}% concluído
                  </span>
                  <span>100%</span>
                </div>
                <div className="relative w-full h-5 bg-slate-100 rounded-full border border-slate-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      activityProgress.percent === 100 ? 'bg-emerald-500' : 'bg-brand-blue'
                    }`}
                    style={{ width: `${activityProgress.percent}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pedagogical.activities.map((item) => {
                  const done = completedActivityIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleActivityDone(item.id)}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                        done
                          ? 'bg-emerald-50/60 border-emerald-300'
                          : 'bg-slate-50/70 border-slate-200 hover:border-brand-blue'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 ${
                              done
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'bg-white border-slate-300 text-transparent'
                            }`}
                          >
                            <i className="fa-solid fa-check text-[10px]"></i>
                          </span>
                          <div>
                            <strong className="text-xs font-extrabold text-navy-900 font-heading block">
                              {item.label}
                            </strong>
                            <div className="flex flex-wrap gap-1.5 mt-1">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                                {item.deadlineTag}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full shrink-0 font-heading ${
                            done
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-white text-slate-500 border border-slate-200'
                          }`}
                        >
                          {done ? 'Concluída' : 'Pendente'}
                        </span>
                      </div>

                      {item.note && (
                        <p className="text-[11px] text-slate-600 pl-7">{item.note}</p>
                      )}

                      <div className="pl-7">
                        <div className="w-full h-2 bg-slate-200/80 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              done ? 'bg-emerald-500' : item.colorClass
                            }`}
                            style={{ width: done ? '100%' : '18%' }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 4. Grade Semanal com Microetapas + Reajustar Semana + Gráficos + Copiar para o Word */}
        {disciplineType && blocks.length > 0 && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Gráfico Donut */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center gap-5">
                <div className="relative w-24 h-24 shrink-0">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="transparent"
                      stroke="#e2e8f0"
                      strokeWidth="10"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="transparent"
                      stroke={stats.percent === 100 ? '#10b981' : '#0056b3'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-black text-navy-900 font-heading">
                      {stats.percent}%
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue font-heading">
                    Progresso da Semana
                  </span>
                  <h4 className="text-base font-extrabold text-navy-900 font-heading mt-0.5">
                    {stats.completedCount} de {stats.total} blocos feitos
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    {formatMinutes(stats.completedMins)} de {formatMinutes(stats.totalMins)} estudados
                  </p>
                  {lastGeneratedAt && (
                    <span className="inline-block text-[10px] text-slate-400 mt-1">
                      Atualizado às {lastGeneratedAt}
                    </span>
                  )}
                </div>
              </div>

              {/* Distribuição do tempo */}
              <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h4 className="text-sm font-extrabold text-navy-900 font-heading flex items-center gap-2">
                    <i className="fa-solid fa-chart-bar text-brand-blue"></i>
                    Como seu tempo da semana está dividido
                  </h4>
                  <span className="text-xs font-bold text-slate-500">
                    Total: {formatMinutes(stats.totalMins)}
                  </span>
                </div>

                <div className="w-full h-4 rounded-full overflow-hidden flex bg-slate-100 border border-slate-200 mb-4">
                  {(['aulas', 'atividades', 'revisao'] as StudyGroup[]).map((grp) => {
                    const pct = stats.groupPercents[grp];
                    if (pct <= 0) return null;
                    return (
                      <div
                        key={grp}
                        style={{ width: `${pct}%`, backgroundColor: GROUP_META[grp].barColor }}
                        title={`${GROUP_META[grp].label}: ${pct}%`}
                        className="h-full transition-all duration-300"
                      />
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['aulas', 'atividades', 'revisao'] as StudyGroup[]).map((grp) => (
                    <div
                      key={grp}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: GROUP_META[grp].barColor }}
                        />
                        <span className="text-[11px] font-bold text-navy-900">
                          {GROUP_META[grp].label}
                        </span>
                      </div>
                      <span className="text-[11px] font-extrabold text-slate-700 shrink-0">
                        {formatMinutes(stats.groupMins[grp])} ({stats.groupPercents[grp]}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Banner quando houver blocos marcados como "Não consegui fazer" */}
            {stats.missedCount > 0 && (
              <div className="p-4 sm:px-6 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <i className="fa-solid fa-hand-holding-heart text-amber-600 text-lg mt-0.5"></i>
                  <div>
                    <strong className="block text-xs sm:text-sm font-extrabold text-amber-950 font-heading">
                      Tudo bem! Você marcou {stats.missedCount} bloco(s) que não conseguiu cumprir.
                    </strong>
                    <span className="text-xs text-amber-900">
                      Clique em <strong>Reajustar semana</strong> para a IA redistribuir o que faltou nos próximos dias sem peso extra.
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isAiLoading || Boolean(scheduleValidationError)}
                  onClick={handleRebalanceWeek}
                  className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-extrabold font-heading transition-colors flex items-center gap-2 cursor-pointer shrink-0 shadow-sm"
                >
                  <i className={`fa-solid ${isAiLoading ? 'fa-spinner fa-spin' : 'fa-wand-magic-sparkles'}`}></i>
                  <span>{isAiLoading ? 'Reajustando...' : 'Reajustar semana'}</span>
                </button>
              </div>
            )}

            {/* Barra de ações com Reajustar semana e Copiar para o Word */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs font-semibold text-slate-600">
                Marque <strong>Feito</strong> ou <strong>Não consegui</strong> nos blocos abaixo, ou exporte para o Word:
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyForWord}
                  className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold font-heading transition-all flex items-center gap-2 shadow-sm cursor-pointer ${
                    copiedWordRecently
                      ? 'bg-emerald-600 text-white'
                      : 'bg-navy-900 hover:bg-brand-blue text-white'
                  }`}
                >
                  <i className={`fa-solid ${copiedWordRecently ? 'fa-check' : 'fa-file-word'}`}></i>
                  <span>
                    {copiedWordRecently
                      ? 'Copiado! Cole no Word (Ctrl+V)'
                      : 'Copiar para o Word'}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={isAiLoading || Boolean(scheduleValidationError)}
                  onClick={handleRebalanceWeek}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold font-heading bg-brand-blueLight text-brand-blue border border-blue-200 hover:bg-brand-blue hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <i className={`fa-solid ${isAiLoading ? 'fa-spinner fa-spin' : 'fa-arrows-rotate'}`}></i>
                  <span>Reajustar semana</span>
                </button>

                <button
                  type="button"
                  onClick={handleClearAll}
                  className="px-3.5 py-2.5 rounded-xl text-xs font-bold font-heading bg-white text-slate-500 border border-slate-200 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <i className="fa-solid fa-eraser"></i>
                  <span>Limpar</span>
                </button>
              </div>
            </div>

            {stats.percent === 100 && (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2.5">
                <i className="fa-solid fa-trophy text-emerald-600 text-lg"></i>
                <span>Muito bem! Você concluiu 100% dos blocos desta semana.</span>
              </div>
            )}

            {/* Cards por Dia */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {blocksByDay.map(({ day, items }) => {
                const dayCompleted = items.filter((i) => i.status === 'done').length;
                const dayTotalMins = items.reduce((acc, i) => acc + i.durationMinutes, 0);
                const allDayDone = dayCompleted === items.length;

                return (
                  <div
                    key={day.key}
                    className={`bg-white rounded-2xl border shadow-sm overflow-hidden flex flex-col transition-all ${
                      allDayDone ? 'border-emerald-300 ring-1 ring-emerald-200' : 'border-slate-200'
                    }`}
                  >
                    <div
                      className={`px-4 py-3 border-b flex items-center justify-between ${
                        allDayDone
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-slate-50 border-slate-100'
                      }`}
                    >
                      <div>
                        <h5 className="font-extrabold text-navy-900 text-sm font-heading">
                          {day.label}
                        </h5>
                        <span className="text-[11px] text-slate-500 font-medium">
                          {formatMinutes(dayTotalMins)} no dia
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full font-heading ${
                          allDayDone
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-white text-slate-600 border border-slate-200'
                        }`}
                      >
                        {dayCompleted}/{items.length} feito(s)
                      </span>
                    </div>

                    <div className="p-4 space-y-3 flex-1">
                      {items.map((block) => {
                        const grpMeta = GROUP_META[block.group];
                        const isDone = block.status === 'done';
                        const isMissed = block.status === 'missed';

                        return (
                          <div
                            key={block.id}
                            className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                              isDone
                                ? 'bg-emerald-50/40 border-emerald-200'
                                : isMissed
                                ? 'bg-amber-50/70 border-amber-300'
                                : 'bg-white border-slate-200 hover:border-brand-blue/60'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold font-heading ${grpMeta.badgeClass}`}
                              >
                                <i className={`fa-solid ${grpMeta.icon}`}></i>
                                {block.tagLabel}
                              </span>
                              <span className="text-[11px] font-extrabold text-navy-900 font-heading">
                                {block.durationMinutes} min
                              </span>
                            </div>

                            <div>
                              <p
                                className={`text-xs font-extrabold font-heading leading-snug ${
                                  isDone ? 'line-through text-slate-400' : 'text-navy-900'
                                }`}
                              >
                                {block.title}
                              </p>
                              <p className="text-[11px] text-slate-500 leading-snug mt-1">
                                {block.description}
                              </p>
                            </div>

                            {block.microSteps && block.microSteps.length > 0 && (
                              <ul className="space-y-1 pt-1 border-t border-slate-100">
                                {block.microSteps.map((step, idx) => (
                                  <li
                                    key={idx}
                                    className="text-[11px] text-slate-600 flex items-start gap-1.5 leading-snug"
                                  >
                                    <span className="text-brand-blue font-extrabold shrink-0">
                                      {idx + 1}.
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {block.deadlineTag && (
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                {block.deadlineTag}
                              </span>
                            )}

                            <div className="flex items-center gap-2 pt-1">
                              <button
                                type="button"
                                onClick={() => setBlockStatus(block.id, 'done')}
                                className={`flex-1 py-1.5 px-2.5 rounded-lg border text-[11px] font-extrabold font-heading transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                                  isDone
                                    ? 'bg-emerald-600 border-emerald-600 text-white'
                                    : 'bg-slate-50 border-slate-200 text-navy-900 hover:border-emerald-500 hover:text-emerald-700'
                                }`}
                              >
                                <i className="fa-solid fa-check text-[10px]"></i>
                                <span>{isDone ? 'Feito' : 'Marcar feito'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setBlockStatus(block.id, 'missed')}
                                className={`py-1.5 px-2.5 rounded-lg border text-[11px] font-bold font-heading transition-colors cursor-pointer flex items-center justify-center gap-1 ${
                                  isMissed
                                    ? 'bg-amber-600 border-amber-600 text-white'
                                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-amber-400 hover:text-amber-800'
                                }`}
                              >
                                <i className="fa-solid fa-clock-rotate-left text-[10px]"></i>
                                <span>Não consegui</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
