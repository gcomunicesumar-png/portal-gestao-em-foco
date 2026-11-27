import React, { useEffect, useRef, useState } from 'react';

type DayKey = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';
type PlannerDisciplineType = '' | '5_semanas' | '10_semanas';

interface DayOption {
  key: DayKey;
  short: string;
  label: string;
}

interface PlannerActivityDef {
  id: string;
  label: string;
}

interface ProvaSchedule {
  periodStart: string;
  periodEnd: string;
  scheduledDate: string;
  startTime: string;
  endTime: string;
}

interface WebSource {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface PersistedSmartPlannerState {
  disciplineType: PlannerDisciplineType;
  deadlines: Record<string, string>;
  provaSchedule: ProvaSchedule;
  completedIds: string[];
  selectedDays: DayKey[];
  minutesPerDay: number;
  customQuestion: string;
  mentorReply: string;
  chatMessages: ChatMessage[];
  webSources: WebSource[];
}

interface SmartDeadlinePlannerAppProps {
  onShowToast?: (message: string) => void;
}

const STORAGE_KEY = 'gestao_em_foco_planejador_inteligente_v1';
const REFERENCE_NOW_MS = new Date('2026-11-18T07:50:19').getTime();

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

const ACTIVITIES_5_SEMANAS: PlannerActivityDef[] = [
  { id: '5s_mapa', label: 'Mapa (discursiva)' },
  { id: '5s_atv1', label: 'Atividade 1 (discursiva)' },
  { id: '5s_atv2', label: 'Atividade 2 (objetiva)' },
  { id: '5s_atv3', label: 'Atividade 3 (objetiva)' },
  { id: '5s_scg', label: 'Atividade da Semana de Conhecimentos Gerais (objetiva)' },
  { id: '5s_prova', label: 'Prova' },
];

const ACTIVITIES_10_SEMANAS: PlannerActivityDef[] = [
  { id: '10s_mapa', label: 'Mapa (discursiva)' },
  { id: '10s_atv1', label: 'Atividade de Estudo 1 (discursiva)' },
];

const ALL_ACTIVITY_IDS = new Set([
  ...ACTIVITIES_5_SEMANAS.map((a) => a.id),
  ...ACTIVITIES_10_SEMANAS.map((a) => a.id),
]);

function getActivitiesForType(type: PlannerDisciplineType): PlannerActivityDef[] {
  if (type === '10_semanas') return ACTIVITIES_10_SEMANAS;
  if (type === '5_semanas') return ACTIVITIES_5_SEMANAS;
  return [];
}

function formatDateOnlyBr(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function extractDatePart(rawVal: string): string {
  if (!rawVal) return '';
  const match = rawVal.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : '';
}

function normalizeActivityDeadline(rawVal: string): string {
  const datePart = extractDatePart(rawVal);
  if (!datePart) return '';
  return `${datePart}T23:59`;
}

function formatDeadlineBr(isoValue: string): string {
  if (!isoValue) return '';
  const match = isoValue.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
  if (match) {
    const [, yyyy, mm, dd, hh = '23', min = '59'] = match;
    return `${dd}/${mm}/${yyyy} às ${hh}:${min}`;
  }
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return isoValue;
  const dd = String(parsed.getDate()).padStart(2, '0');
  const mm = String(parsed.getMonth() + 1).padStart(2, '0');
  const yyyy = parsed.getFullYear();
  const hh = String(parsed.getHours()).padStart(2, '0');
  const min = String(parsed.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} às ${hh}:${min}`;
}

function getProvaIso(ps: ProvaSchedule): string {
  if (!ps.scheduledDate || !ps.startTime) return '';
  return `${ps.scheduledDate}T${ps.startTime}`;
}

function formatProvaSummary(ps: ProvaSchedule): string {
  if (!ps.scheduledDate || !ps.startTime) return '';
  const dateBr = formatDateOnlyBr(ps.scheduledDate);
  const timePart = ps.endTime ? `das ${ps.startTime} às ${ps.endTime}` : `às ${ps.startTime}`;
  const periodPart =
    ps.periodStart && ps.periodEnd
      ? ` (Período no Studeo: ${formatDateOnlyBr(ps.periodStart)} a ${formatDateOnlyBr(ps.periodEnd)})`
      : '';
  return `Agendada no polo em ${dateBr}, ${timePart}${periodPart}`;
}

function isDeadlineExpired(isoValue: string): boolean {
  if (!isoValue) return false;
  const parsed = new Date(isoValue);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.getTime() < REFERENCE_NOW_MS;
}

function formatMinutesPretty(totalMinutes: number): string {
  if (totalMinutes <= 0) return '0 min';
  if (totalMinutes < 60) return `${totalMinutes} min`;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return m === 0
    ? `${totalMinutes} min (${h}h)`
    : `${totalMinutes} min (${h}h${String(m).padStart(2, '0')})`;
}

interface InstantMentorship {
  greeting: string;
  prioritySummary: string;
  pedagogicalAdvice: string[];
  timePlanAdvice: string;
  expiredNote: string;
}

function buildInstantClientMentorship(
  disciplineType: PlannerDisciplineType,
  activities: PlannerActivityDef[],
  deadlines: Record<string, string>,
  provaSchedule: ProvaSchedule,
  completedIds: string[],
  selectedDays: DayOption[],
  minutesPerDay: number
): InstantMentorship {
  const weeklyTotal = selectedDays.length * minutesPerDay;

  const enriched = activities.map((act) => {
    const iso = act.id === '5s_prova' ? getProvaIso(provaSchedule) : deadlines[act.id] || '';
    const parsedMs = iso ? new Date(iso).getTime() : Infinity;
    return {
      id: act.id,
      label: act.label,
      iso,
      ms: Number.isNaN(parsedMs) ? Infinity : parsedMs,
      expired: isDeadlineExpired(iso),
      completed: completedIds.includes(act.id),
      detail: act.id === '5s_prova' ? formatProvaSummary(provaSchedule) : formatDeadlineBr(iso),
    };
  });

  const openPending = enriched
    .filter((a) => !a.completed && !a.expired)
    .sort((a, b) => a.ms - b.ms);
  const expiredPending = enriched.filter((a) => !a.completed && a.expired);
  const doneCount = enriched.filter((a) => a.completed).length;

  let greeting = '';
  if (doneCount === enriched.length && enriched.length > 0) {
    greeting =
      'Parabéns! Você já concluiu todas as atividades cadastradas desta disciplina. Agora vale apenas descansar a mente e fazer uma revisão leve se a prova ainda estiver por vir.';
  } else if (openPending.length === 0) {
    greeting =
      'Olhando a data de hoje (18/11/2026), não há entregas pendentes com prazo em aberto. Respire fundo: foque apenas no que ainda estiver vigente no seu módulo ou confirme suas notas no Studeo.';
  } else {
    greeting = `Tudo bem? Analisei o seu cenário hoje (18/11/2026) e vi que você já concluiu ${doneCount} de ${enriched.length} etapas e tem ${openPending.length} entrega(s) em aberto para organizar com calma.`;
  }

  let prioritySummary = '';
  if (openPending.length > 0) {
    const nextItem = openPending[0];
    const diffDays = Math.max(0, Math.ceil((nextItem.ms - REFERENCE_NOW_MS) / (1000 * 60 * 60 * 24)));
    const urgencyLabel =
      diffDays === 0
        ? 'vence hoje mesmo!'
        : diffDays === 1
        ? 'vence amanhã.'
        : `fecha em ${diffDays} dia(s).`;
    prioritySummary = `Sua prioridade nº 1 agora é "${nextItem.label}" (${nextItem.detail}), pois ${urgencyLabel}`;
  } else {
    prioritySummary =
      'Nenhuma atividade com prazo futuro em aberto neste momento — aproveite para revisar conteúdos no Studeo.';
  }

  const advice: string[] = [];
  const openIds = new Set(openPending.map((a) => a.id));

  if (openIds.has('5s_mapa') || openIds.has('10s_mapa') || openIds.has('10s_atv1') || openIds.has('5s_atv1')) {
    advice.push(
      'Para o MAPA / atividade discursiva em aberto: assista primeiro ao vídeo explicativo na pasta "Material da Disciplina" no Studeo, faça a leitura do livro didático com calma e, se pintar qualquer dúvida, acione o seu tutor pela ferramenta "Fale com o Mediador".'
    );
  }
  if (openIds.has('5s_atv2') || openIds.has('5s_atv3')) {
    advice.push(
      'Para as Atividades 2 e 3 (objetivas): dê uma atenção especial aos capítulos do livro didático e assista às aulas conceituais antes de abrir o questionário — isso evita erros por pressa.'
    );
  }
  if (openIds.has('5s_scg')) {
    advice.push(
      'Para a Semana de Conhecimentos Gerais: reserve um momento para assistir às palestras indicadas antes de responder.'
    );
  }
  if (openIds.has('5s_prova')) {
    advice.push(
      `Para a Prova presencial (${formatProvaSummary(provaSchedule)}): revise todo o material com antecedência — livro didático, aulas ao vivo e estudo de caso — sem deixar para a última hora.`
    );
  }
  if (openPending.length > 0) {
    advice.push(
      'Dica geral de mentor: revise todo o material (livro didático, aulas ao vivo e estudo de caso) aos poucos ao longo da semana para chegar seguro em cada entrega.'
    );
  }

  const timePlanAdvice =
    selectedDays.length > 0
      ? `Com ${formatMinutesPretty(weeklyTotal)} livres na semana (${selectedDays.map((d) => d.short).join(', ')} — ${minutesPerDay} min/dia), separe blocos curtos de ${Math.min(minutesPerDay, 30)} a ${minutesPerDay} minutos para estudar sem distrações e avançar um passo por dia.`
      : 'Selecione pelo menos um dia disponível acima para distribuirmos seus blocos semanais de estudo.';

  const expiredNote =
    expiredPending.length > 0
      ? `Observação importante (ref. 18/11/2026): ${expiredPending.map((e) => e.label).join(', ')} já está com prazo encerrado, por isso deixei de fora das suas prioridades atuais.`
      : '';

  return {
    greeting: disciplineType ? greeting : '',
    prioritySummary,
    pedagogicalAdvice: advice,
    timePlanAdvice,
    expiredNote,
  };
}

const LAST_VARIANT_MAP: Record<string, number> = {};

function pickNonRepeating(pool: string[], categoryKey: string): string {
  if (pool.length === 0) return '';
  if (pool.length === 1) return pool[0];
  const lastIdx = LAST_VARIANT_MAP[categoryKey];
  let idx = Math.floor(Math.random() * pool.length);
  if (idx === lastIdx) {
    idx = (idx + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
  }
  LAST_VARIANT_MAP[categoryKey] = idx;
  return pool[idx];
}

function generateLocalMentorReply(
  promptText: string,
  disciplineType: PlannerDisciplineType,
  activities: PlannerActivityDef[],
  deadlines: Record<string, string>,
  provaSchedule: ProvaSchedule,
  completedIds: string[],
  selectedDays: DayOption[],
  minutesPerDay: number
): string {
  const rawPrompt = promptText.trim();
  const q = rawPrompt.toLowerCase();
  const weeklyTotal = selectedDays.length * minutesPerDay;

  const enriched = activities.map((act) => {
    const iso = act.id === '5s_prova' ? getProvaIso(provaSchedule) : deadlines[act.id] || '';
    const parsedMs = iso ? new Date(iso).getTime() : Infinity;
    return {
      id: act.id,
      label: act.label,
      iso,
      ms: Number.isNaN(parsedMs) ? Infinity : parsedMs,
      expired: isDeadlineExpired(iso),
      completed: completedIds.includes(act.id),
      detail: act.id === '5s_prova' ? formatProvaSummary(provaSchedule) : formatDeadlineBr(iso),
    };
  });

  const openPending = enriched
    .filter((a) => !a.completed && !a.expired)
    .sort((a, b) => a.ms - b.ms);
  const expiredPending = enriched.filter((a) => !a.completed && a.expired);
  const doneList = enriched.filter((a) => a.completed);

  const daysUntilText = (ms: number): string => {
    const diff = Math.max(0, Math.ceil((ms - REFERENCE_NOW_MS) / (1000 * 60 * 60 * 24)));
    if (diff === 0) return 'vence hoje mesmo';
    if (diff === 1) return 'vence amanhã';
    return `fecha em ${diff} dias`;
  };

  const timeSummaryPhrase =
    selectedDays.length > 0 && minutesPerDay > 0
      ? `seus ${minutesPerDay} minutos por dia (${selectedDays.map((d) => d.short).join(', ')}, somando ${formatMinutesPretty(weeklyTotal)} na semana)`
      : 'o tempinho livre que você conseguir encaixar na semana';

  const blockSize = minutesPerDay >= 50 ? 25 : Math.max(15, Math.floor(minutesPerDay / 2));

  const studyTechniquesPool = [
    `Use o Método Feynman no final do bloco: feche o material por 2 minutinhos e explique o assunto em voz alta como se estivesse contando para um amigo. Onde você gaguejar é exatamente o trecho que vale reler.`,
    `Experimente os flashcards mentais (recuperação ativa): depois de ler uma página ou ver um vídeo, feche os olhos e tente puxar da memória 3 perguntas que poderiam cair sobre aquele tema.`,
    `Aposte em microhábitos de foco: combine com você mesmo(a) apenas 10 minutos de atenção total, sem celular por perto. Vencer a inércia inicial é 80% do caminho — depois que engata, o estudo flui leve.`,
    `Divida seu bloco em sprints de ${blockSize} minutos de foco seguidos de 5 minutos de respiro para tomar água e alongar os ombros. Ritmo constante ganha de maratona cansativa.`,
  ];

  const analogiesPool = [
    `Pense nos seus estudos como montar um quebra-cabeça: a gente sempre começa pelas bordas — pelo que está mais claro e próximo — para depois o meio se encaixar sem esforço.`,
    `Lembra que estudar na semana corrida é como dirigir à noite com o farol ligado: você não precisa enxergar os próximos 10 quilômetros, só os próximos 50 metros com segurança.`,
    `Encare esta semana como uma corrida de regularidade, não um sprint de 100 metros: um passo curto por dia mantém sua mente tranquila e evita correria às 23:59.`,
    `Organizar as entregas é igual preparar os ingredientes na bancada antes de cozinhar: quando você sabe a ordem certinha do que vai ao fogo primeiro, o preparo fica até gostoso.`,
  ];

  const empatheticOpeners = [
    `Respira fundo que a gente resolve isso passo a passo.`,
    `Pode ficar tranquilo(a), você não precisa dar conta do mundo hoje de uma vez.`,
    `Que bom você trazer isso para conversarmos — clareza já tira metade do peso das costas.`,
    `Vamos olhar para o seu cenário com calma e pé no chão, sem cobrança exagerada.`,
  ];

  const upbeatOpeners = [
    `Bora colocar ordem nisso de um jeito leve e inteligente!`,
    `Olhei seus prazos de hoje (18/11/2026) aqui e já dá para desenhar um caminho bem redondo para você.`,
    `Com o tempo que você separou na semana, dá sim para avançar com tranquilidade e sem desespero.`,
    `Separei uma estratégia sob medida para a sua rotina atual — simples de aplicar já no próximo bloco.`,
  ];

  const nextStepStudyTip = (actId: string): string => {
    if (actId === '5s_mapa' || actId === '10s_mapa' || actId === '5s_atv1' || actId === '10s_atv1') {
      return pickNonRepeating(
        [
          `Para essa entrega discursiva, comece assistindo ao vídeo explicativo na pasta "Material da Disciplina" no Studeo, leia o livro didático com calma e, se pintar dúvida, chame o tutor no "Fale com o Mediador".`,
          `Destrave essa discursiva sem perfeccionismo: veja primeiro o vídeo explicativo no Studeo ("Material da Disciplina"), anote 5 tópicos-chave do livro didático e só depois transforme em texto — qualquer dúvida, acione o "Fale com o Mediador".`,
          `Um truque ótimo para o MAPA/discursiva é assistir ao vídeo de orientação no Studeo já com um bloquinho de notas aberto e depois aplicar o Método Feynman: se você consegue explicar a proposta em 2 frases simples, já está pronto(a) para escrever.`,
        ],
        'tip_mapa'
      );
    }
    if (actId === '5s_atv2' || actId === '5s_atv3') {
      return pickNonRepeating(
        [
          `Antes de abrir o questionário objetivo, dê atenção ao livro didático e às aulas conceituais gravadas — feche o conteúdo e faça 3 flashcards mentais rápidos para testar se os conceitos ficaram claros.`,
          `Para acertar firme nas objetivas, assista às aulas conceituais e leia os capítulos-base grifando palavras-chave; fazer uma rápida recuperação ativa (tentar lembrar os conceitos antes de abrir as questões) evita pegadinhas por pressa.`,
        ],
        'tip_obj'
      );
    }
    if (actId === '5s_scg') {
      return pickNonRepeating(
        [
          `Reserve um bloco tranquilo para assistir às palestras indicadas da Semana de Conhecimentos Gerais e anote 3 ideias centrais de cada uma — isso já deixa você super preparado(a) para responder.`,
          `Assista às palestras da Semana de Conhecimentos Gerais com olhar curioso de mercado: anote os exemplos reais citados pelos palestrantes antes de abrir o questionário.`,
        ],
        'tip_scg'
      );
    }
    const provaResumo = formatProvaSummary(provaSchedule);
    return pickNonRepeating(
      [
        `Como a sua prova no polo está marcada (${provaResumo || 'conforme agendamento'}), faça revisões em camadas — um pouquinho do livro didático, das aulas ao vivo e do estudo de caso a cada dia — para chegar leve e confiante.`,
        `Para a sua prova presencial (${provaResumo || 'no polo'}), use flashcards mentais nos dias livres revisando livro didático, aulas ao vivo e estudo de caso aos poucos; assim você evita virar noite na véspera.`,
      ],
      'tip_prova'
    );
  };

  const mentionsMapa = /\bmapa\b/.test(q);
  const mentionsAtv1 = /atividad(?:e|es)\s*(?:de\s+estudo\s+)?1\b|\b(?:ativ|atv)\.?\s*1\b|\bestudo\s*1\b/.test(q);
  const mentionsAtv2 =
    /atividad(?:e|es)\s*(?:de\s+estudo\s+)?(?:1\s*(?:,|e)\s*)?2\b|\b(?:ativ|atv)\.?\s*(?:1\s*(?:,|e)\s*)?2\b|\bestudo\s*2\b|\b2\s*e\s*3\b/.test(
      q
    );
  const mentionsAtv3 =
    /atividad(?:e|es)\s*(?:de\s+estudo\s+)?(?:(?:1|2)(?:\s*(?:,|e)\s*(?:2\s*(?:,|e)\s*)?)?)?3\b|\b(?:ativ|atv)\.?\s*(?:2\s*(?:,|e)\s*)?3\b|\bestudo\s*3\b|\b2\s*e\s*3\b/.test(
      q
    );
  const mentionsScg = q.includes('conhecimentos gerais') || q.includes('palestra') || /\bscg\b/.test(q);
  const mentionsProva = /\bprova\b|\bpolo\b|presencial|agendad/.test(q);
  const mentionsDiscursivaGeneric = /discursiv/.test(q) && !mentionsMapa && !mentionsAtv1;
  const mentionsObjetivaGeneric = /objetiv/.test(q) && !mentionsAtv2 && !mentionsAtv3;

  const asksTechnique =
    q.includes('feynman') ||
    q.includes('flashcard') ||
    q.includes('memoriz') ||
    q.includes('fixa') ||
    q.includes('resum') ||
    q.includes('leitura') ||
    q.includes('ansiedad') ||
    q.includes('nervos');
  const isLostIntent =
    q.includes('perdido') ||
    q.includes('por onde começo') ||
    q.includes('por onde comeco') ||
    q.includes('começar') ||
    q.includes('travad') ||
    q.includes('desanim');
  const isTipsIntent =
    q.includes('foco') ||
    q.includes('criativ') ||
    q.includes('rotina') ||
    q.includes('concentr') ||
    q.includes('cansad') ||
    q.includes('trabalh') ||
    q.includes('procrast') ||
    q.includes('tempo livre') ||
    q.includes('microh');
  const isPlanIntent =
    q.includes('orientação com meus prazos') ||
    q.includes('orientacao com meus prazos') ||
    q.includes('montar orientação') ||
    q.includes('plano') ||
    q.includes('cronograma') ||
    q.includes('quais prazos') ||
    q.includes('o que falta');
  const isGreeting = /^(oi|olá|ola|bom dia|boa tarde|boa noite|tudo bem|ei|e aí|eae)\b/.test(q) && q.length < 35;
  const isThanks = q.includes('obrigad') || q.includes('valeu') || q.includes('ajudou muito') || q.includes('show');

  // 1. PRIORIDADE MÁXIMA: Atividade discursiva específica citada (MAPA e/ou Atividade 1)
  const citedDiscursivaIds: string[] = [];
  if (mentionsMapa) citedDiscursivaIds.push('5s_mapa', '10s_mapa');
  if (mentionsAtv1) citedDiscursivaIds.push('5s_atv1', '10s_atv1');
  if (mentionsDiscursivaGeneric) citedDiscursivaIds.push('5s_mapa', '10s_mapa', '5s_atv1', '10s_atv1');

  if (citedDiscursivaIds.length > 0 && !mentionsAtv2 && !mentionsAtv3 && !mentionsScg && !mentionsProva) {
    const targets = enriched.filter((a) => citedDiscursivaIds.includes(a.id));
    const openTargets = targets.filter((t) => !t.completed && !t.expired);
    const doneTargets = targets.filter((t) => t.completed);
    const expiredTargets = targets.filter((t) => !t.completed && t.expired);

    const paragraphs: string[] = [];
    if (openTargets.length > 0) {
      const targetNames = openTargets.map((t) => t.label).join(' e ');
      const primary = openTargets[0];
      paragraphs.push(
        pickNonRepeating(
          [
            `Para encarar ${targetNames} sem travar na folha em branco, comece pela pasta "Material da Disciplina" no Studeo e assista ao vídeo explicativo — ele mostra exatamente o que o professor espera e evita retrabalho.`,
            `Sabe o jeito mais leve de fazer ${targetNames}? Antes de escrever qualquer linha, abra a pasta "Material da Disciplina" no Studeo para ver o vídeo explicativo e ler com calma os capítulos do livro didático ligados ao tema.`,
            `Em ${targetNames}, o segredo é separar o momento de entender do momento de escrever: primeiro veja o vídeo explicativo no Studeo e leia o livro; se surgir dúvida, chame o tutor no "Fale com o Mediador".`,
          ],
          'disc_open_intro'
        )
      );
      paragraphs.push(
        pickNonRepeating(
          [
            `Uma dica de ouro para destravar o texto de ${primary.label} é usar o Método Feynman junto com um rascunho livre: tente explicar o tema em 4 ou 5 tópicos simples como se contasse para um amigo, e só depois transforme esses tópicos nos parágrafos finais.`,
            `Se pintar bloqueio na hora de redigir ${primary.label}, faça um microhábito de 10 minutos escrevendo só tópicos soltos (sem julgar o texto ainda). Depois que o esqueleto nasce, revisar e citar o conteúdo do livro didático fica bem mais natural — e o tutor no "Fale com o Mediador" está lá se precisar validar uma ideia.`,
          ],
          'disc_technique'
        )
      );
      const prazoResumo = openTargets
        .map((t) => `${t.label} ${daysUntilText(t.ms)} (${t.detail})`)
        .join(' e ');
      paragraphs.push(
        `Olhando para hoje (18/11/2026), o status é em aberto: ${prazoResumo}. Usando ${timeSummaryPhrase}, dá para dedicar o primeiro encontro ao vídeo + leitura e os seguintes ao rascunho e revisão tranquila antes das 23:59.`
      );
    } else if (doneTargets.length === targets.length && targets.length > 0) {
      paragraphs.push(
        `Conferi aqui e você já marcou ${doneTargets.map((d) => `${d.label} (prazo: ${d.detail})`).join(' e ')} como concluída(s) — excelente trabalho!`
      );
      if (openPending.length > 0) {
        paragraphs.push(
          `Se quiser aproveitar o embalo usando ${timeSummaryPhrase}, a próxima entrega que segue em aberto a partir de hoje (18/11/2026) é ${openPending[0].label} (${openPending[0].detail}, ${daysUntilText(openPending[0].ms)}).`
        );
      }
    } else if (expiredTargets.length > 0) {
      paragraphs.push(
        `Olhando o calendário de hoje (18/11/2026), o prazo de ${expiredTargets.map((e) => `${e.label} (${e.detail})`).join(' e ')} já está encerrado, então não vale gastar sua energia tentando correr atrás dela agora.`
      );
      if (openPending.length > 0) {
        paragraphs.push(
          `Vale direcionar seu foco para o que ainda soma pontos em aberto: ${openPending[0].label} (${openPending[0].detail}).`
        );
      }
    }
    return paragraphs.join('\n\n');
  }

  // 2. PRIORIDADE MÁXIMA: Atividade objetiva específica citada (Atividade 2 e/ou Atividade 3)
  const citedObjIds: string[] = [];
  if (mentionsAtv2) citedObjIds.push('5s_atv2');
  if (mentionsAtv3) citedObjIds.push('5s_atv3');
  if (mentionsObjetivaGeneric) citedObjIds.push('5s_atv2', '5s_atv3');

  if (citedObjIds.length > 0 && !mentionsScg && !mentionsProva) {
    const requestedLabel =
      mentionsAtv2 && !mentionsAtv3
        ? 'Atividade 2 (objetiva)'
        : mentionsAtv3 && !mentionsAtv2
        ? 'Atividade 3 (objetiva)'
        : 'Atividades 2 e 3 (objetivas)';

    if (disciplineType === '10_semanas') {
      return `Na disciplina de Imersão Profissional (10 semanas), não existe ${requestedLabel} — sua jornada foca exclusivamente no MAPA e na Atividade de Estudo 1.\n\n${
        openPending.length > 0
          ? `Hoje (18/11/2026), o que segue em aberto para você é ${openPending.map((o) => `${o.label} (${o.detail})`).join(' e ')}. ${nextStepStudyTip(openPending[0].id)}`
          : 'Por enquanto você já fechou o ciclo de entregas dessa disciplina — excelente trabalho!'
      }`;
    }

    const objItems = enriched.filter((a) => citedObjIds.includes(a.id));
    const openObj = objItems.filter((o) => !o.completed && !o.expired);
    const doneObj = objItems.filter((o) => o.completed);
    const expiredObj = objItems.filter((o) => !o.completed && o.expired);

    const paragraphs: string[] = [];
    if (openObj.length > 0) {
      const openNames = openObj.map((o) => o.label).join(' e ');
      paragraphs.push(
        pickNonRepeating(
          [
            `Para mandar bem na ${openNames}, o segredo é construir a base antes de clicar no questionário: leia os capítulos do livro didático e assista às aulas conceituais gravadas com calma.`,
            `Questões objetivas como a ${openNames} gostam de quem entendeu a lógica por trás do conceito, não de leitura apressada. Comece pelas aulas conceituais e pelo livro didático antes de abrir as tentativas.`,
          ],
          'obj_intro'
        )
      );
      paragraphs.push(
        pickNonRepeating(
          [
            `Experimente uma técnica de flashcards mentais antes de responder à ${openNames}: feche o livro por 2 minutos e tente recordar de cabeça 3 conceitos-chave que o professor mais enfatizou. Isso ativa a memória e reduz muito o chute na hora da questão.`,
            `Aplique o Método Feynman rapidinho após cada aula conceitual ligada à ${openNames}: resuma em uma frase simples "para que serve esse conceito na prática?". Se fizer sentido para você, as alternativas corretas saltam aos olhos.`,
          ],
          'obj_tech'
        )
      );
      paragraphs.push(
        `No seu mapa de prazos de hoje (18/11/2026), ${openObj.map((o) => `${o.label} está em aberto e ${daysUntilText(o.ms)} (${o.detail})`).join(' e ')}. Com ${timeSummaryPhrase}, você consegue revisar e enviar tudo bem antes das 23:59.`
      );
    } else if (doneObj.length === objItems.length && objItems.length > 0) {
      paragraphs.push(
        `Vi aqui que você já concluiu ${doneObj.map((d) => `${d.label} (${d.detail})`).join(' e ')} — ótimo avanço!`
      );
      if (openPending.length > 0) {
        paragraphs.push(
          `A partir de hoje (18/11/2026), seu próximo foco em aberto passa a ser ${openPending[0].label} (${openPending[0].detail}).`
        );
      }
    } else if (expiredObj.length > 0) {
      paragraphs.push(
        `Olhando para hoje (18/11/2026), o prazo de ${expiredObj.map((e) => `${e.label} (${e.detail})`).join(' e ')} já foi encerrado.`
      );
      if (openPending.length > 0) {
        paragraphs.push(
          `Para não perder pontos nas próximas etapas, concentre sua energia no que segue em aberto: ${openPending[0].label} (${openPending[0].detail}).`
        );
      }
    }
    return paragraphs.join('\n\n');
  }

  // 3. PRIORIDADE MÁXIMA: Semana de Conhecimentos Gerais / palestras citada
  if (mentionsScg && !mentionsProva) {
    if (disciplineType === '10_semanas') {
      return `Na disciplina de 10 semanas (Imersão Profissional), não existe etapa da Semana de Conhecimentos Gerais. Seu foco fica concentrado no MAPA e na Atividade de Estudo 1.\n\n${
        openPending.length > 0
          ? `Hoje (18/11/2026), o que segue em aberto é ${openPending[0].label} (${openPending[0].detail}). ${nextStepStudyTip(openPending[0].id)}`
          : ''
      }`.trim();
    }
    const scg = enriched.find((a) => a.id === '5s_scg');
    if (scg && !scg.completed && !scg.expired) {
      return pickNonRepeating(
        [
          `Para aproveitar a ${scg.label} sem correria, assista primeiro às palestras indicadas anotando 3 aprendizados práticos de cada uma (como se fossem flashcards mentais do tema). Depois disso, o questionário flui super rápido.\n\nHoje (18/11/2026), essa entrega está em aberto e ${daysUntilText(scg.ms)} (${scg.detail}). Com ${timeSummaryPhrase}, dá para assistir e responder no mesmo bloco tranquilo bem antes das 23:59.`,
          `A ${scg.label} costuma trazer olhares atuais do mercado, então vale assistir às palestras com uma xícara de café e um bloquinho para anotar os pontos principais antes de abrir as questões.\n\nOlhando seu prazo a partir de 18/11/2026, ela está em aberto e ${daysUntilText(scg.ms)} (${scg.detail}) — cabe certinho dentro de ${timeSummaryPhrase}.`,
        ],
        'scg_open'
      );
    }
    if (scg && scg.completed) {
      return `Você já tirou a ${scg.label} (${scg.detail}) do caminho — ótimo! ${
        openPending.length > 0
          ? `Olhando para hoje (18/11/2026), seu próximo passo natural em aberto é ${openPending[0].label} (${openPending[0].detail}).`
          : ''
      }`.trim();
    }
    return `Olhando a data de hoje (18/11/2026), o prazo da ${scg ? `${scg.label} (${scg.detail})` : 'Semana de Conhecimentos Gerais'} já encerrou. ${
      openPending.length > 0
        ? `Vamos concentrar sua energia no que segue em aberto, começando por ${openPending[0].label} (${openPending[0].detail}).`
        : ''
    }`.trim();
  }

  // 4. PRIORIDADE MÁXIMA: Prova Presencial / Polo citada
  if (mentionsProva) {
    if (disciplineType === '10_semanas') {
      return `Na disciplina de Imersão Profissional (10 semanas), não há Prova presencial no polo — a avaliação acontece pelo MAPA e pela Atividade de Estudo 1.\n\n${
        openPending.length > 0
          ? `Hoje (18/11/2026), o que segue em aberto para você é ${openPending.map((o) => `${o.label} (${o.detail})`).join(' e ')}.`
          : ''
      }`.trim();
    }
    const prova = enriched.find((a) => a.id === '5s_prova');
    const provaResumo = formatProvaSummary(provaSchedule);
    if (prova && !prova.completed && !prova.expired) {
      return pickNonRepeating(
        [
          `Sua Prova presencial no polo está marcada (${provaResumo}), o que a partir de hoje (18/11/2026) ${daysUntilText(prova.ms)}. Ter data e horário fechados ajuda muito a transformar ansiedade em preparação prática!\n\nAo longo de ${timeSummaryPhrase}, alterne revisões curtas do livro didático, das aulas ao vivo e do estudo de caso usando flashcards mentais (tentar lembrar os pontos-chave sem olhar a apostila). Na véspera, faça só uma releitura leve e garanta uma boa noite de sono.`,
          `Pense na preparação para sua Prova (${provaResumo}, que ${daysUntilText(prova.ms)} a partir de 18/11/2026) como quem treina regularidade: 20 a 30 minutinhos bem feitos nos seus dias livres rendem muito mais do que tentar decorar tudo de última hora.\n\nUse o Método Feynman nos tópicos mais densos do livro didático, aulas ao vivo e estudo de caso — se você consegue explicar o porquê de cada conceito com suas palavras, vai entrar no polo muito mais seguro(a).`,
        ],
        'prova_open'
      );
    }
    if (prova && prova.completed) {
      return `Como você já concluiu a Prova presencial no polo (${provaResumo}), respire aliviado(a)! ${
        openPending.length > 0
          ? `Se ainda restar alguma entrega aberta hoje (18/11/2026), seu foco fica em ${openPending[0].label} (${openPending[0].detail}).`
          : 'Você já fechou todas as etapas planejadas dessa disciplina — parabéns!'
      }`;
    }
    return `Pelo agendamento registrado para a Prova (${provaResumo || 'data passada'}), a data já passou em relação a hoje (18/11/2026). Se você reagendou no Studeo, atualize ali no passo 2 que a gente recalcula sua rota na hora.`;
  }

  // 5. Dúvida sobre técnicas de estudo, memória, leitura ou ansiedade
  if (asksTechnique && !isPlanIntent) {
    const opener = pickNonRepeating(empatheticOpeners, 'tech_open');
    const tech = pickNonRepeating(studyTechniquesPool, 'tech_body');
    const nextPart =
      openPending.length > 0
        ? `Quer testar isso na prática hoje (18/11/2026)? Aplique já no seu próximo bloco com ${timeSummaryPhrase} em ${openPending[0].label} (${openPending[0].detail}).`
        : `Como suas entregas em aberto já estão sob controle a partir de 18/11/2026, você pode testar essa técnica em revisões leves de fixação.`;
    return `${opener}\n\n${tech}\n\n${nextPart}`;
  }

  // 6. "Estou perdido, por onde começo?"
  if (isLostIntent) {
    if (openPending.length === 0) {
      return `${pickNonRepeating(empatheticOpeners, 'lost_none_open')} Olhando para hoje (18/11/2026), você não tem nenhuma entrega futura pendente para correr atrás!${
        doneList.length > 0 ? ` Você já concluiu ${doneList.length} etapa(s), o que já é uma baita conquista.` : ''
      } Aproveite para descansar a mente ou apenas conferir suas notas com calma no Studeo.`;
    }
    const next = openPending[0];
    const analogy = pickNonRepeating(analogiesPool, 'lost_analogy');
    const opener = pickNonRepeating(empatheticOpeners, 'lost_opener');
    const paragraphs: string[] = [
      `${opener} ${analogy}`,
      `Olhando os seus prazos reais a partir de hoje (18/11/2026), você só precisa olhar para um único ponto de partida agora: ${next.label}, que ${daysUntilText(next.ms)} (${next.detail}). ${nextStepStudyTip(next.id)}`,
    ];
    if (selectedDays.length > 0 && minutesPerDay > 0) {
      paragraphs.push(
        `No seu próximo dia livre (${selectedDays[0].label}), combine um microhábito simples de ${Math.min(minutesPerDay, 15)} a ${minutesPerDay} minutos só para dar o primeiro passo em ${next.label}. ${
          expiredPending.length > 0
            ? `E deixe ${expiredPending.map((e) => e.label).join(', ')} de lado sem culpa: como o prazo encerrou antes de 18/11/2026, toda sua energia vai para o que ainda vale.`
            : 'Um bloquinho por vez já muda completamente a sensação de controle.'
        }`
      );
    }
    return paragraphs.join('\n\n');
  }

  // 7. Dicas criativas de foco / rotina / tempo
  if (isTipsIntent) {
    const opener = pickNonRepeating(upbeatOpeners, 'tips_open');
    const technique1 = pickNonRepeating(studyTechniquesPool, 'tips_tech1');
    const technique2 = pickNonRepeating(studyTechniquesPool, 'tips_tech2');
    const analogy = pickNonRepeating(analogiesPool, 'tips_analogy');

    const paragraphs: string[] = [
      `${opener} ${analogy}`,
      `${technique1}`,
      `${technique2 !== technique1 ? technique2 : `Para fechar o bloco com chave de ouro dentro de ${timeSummaryPhrase}, anote em uma única frase onde você parou — assim, no dia seguinte, você retoma em segundos sem gastar tempo tentando lembrar.`}`,
    ];
    if (openPending.length > 0) {
      paragraphs.push(
        `Trazendo isso para o seu momento hoje (18/11/2026): aplique esse primeiro bloco já em ${openPending[0].label} (${openPending[0].detail}, ${daysUntilText(openPending[0].ms)}).`
      );
    }
    return paragraphs.join('\n\n');
  }

  // 8. Saudações e agradecimentos
  if (isGreeting) {
    if (openPending.length === 0) {
      return pickNonRepeating(
        [
          `Oi! Tudo ótimo por aqui — e olhando seus dados de hoje (18/11/2026), que paz ver que você não tem entregas futuras atrasando sua semana! Quer conversar sobre alguma técnica de revisão ou ajustar seu planejamento?`,
          `Olá! Seja bem-vindo(a) ao nosso papo. Hoje (18/11/2026) seu painel está livre de pendências futuras abertas. Me diz como posso te ajudar agora: revisão leve, Método Feynman ou organização de rotina?`,
        ],
        'greet_none'
      );
    }
    return pickNonRepeating(
      [
        `Oi! Tudo bem por aí? Dei uma espiada nos seus prazos de hoje (18/11/2026) e vi que a próxima meta no radar é ${openPending[0].label} (${openPending[0].detail}, ${daysUntilText(openPending[0].ms)}). Me conta: quer montar um plano para a semana ou tirar dúvida de alguma atividade?`,
        `Olá! Que bom falar com você. Considerando hoje (18/11/2026) e ${timeSummaryPhrase}, sua prioridade mais próxima é ${openPending[0].label} (${openPending[0].detail}). Por onde você prefere que a gente comece a conversar?`,
      ],
      'greet_open'
    );
  }

  if (isThanks) {
    return pickNonRepeating(
      [
        `Imagina, estou aqui justamente para caminhar junto com você! Siga leve no ritmo de ${timeSummaryPhrase} e, se bater qualquer dúvida no Studeo, é só voltar aqui para a gente conversar.`,
        `Por nada! Lembra que constância ganha de perfeição: aproveite bem seus blocos da semana e me chama sempre que precisar recalibrar a rota.`,
      ],
      'thanks'
    );
  }

  // 9. Orientação geral / Montar orientação com meus prazos / Perguntas abertas
  if (openPending.length === 0) {
    return `${pickNonRepeating(upbeatOpeners, 'plan_none')} Hoje (18/11/2026) você não tem mais entregas futuras pendentes dentro do prazo.${
      doneList.length > 0 ? ` Você já concluiu ${doneList.map((d) => d.label).join(', ')} — baita progresso!` : ''
    }${
      expiredPending.length > 0
        ? ` Como ${expiredPending.map((e) => e.label).join(', ')} já teve o prazo encerrado antes de hoje, deixei fora para você focar só no que importa agora.`
        : ''
    }`;
  }

  const next = openPending[0];
  const following = openPending.slice(1);
  const paragraphs: string[] = [];

  const introPool = [
    doneList.length > 0
      ? `Primeiro, parabéns pelo que você já riscou da lista (${doneList.map((d) => d.label).join(', ')}) — isso já tira um bom peso da semana! `
      : `${pickNonRepeating(upbeatOpeners, 'plan_intro_prefix')} `,
    doneList.length > 0
      ? `Você já deu um ótimo passo concluindo ${doneList.map((d) => d.label).join(', ')}. `
      : `${pickNonRepeating(empatheticOpeners, 'plan_intro_prefix2')} `,
  ];
  const chosenIntro = pickNonRepeating(introPool, 'plan_intro');

  paragraphs.push(
    `${chosenIntro}Olhando seus prazos reais hoje (18/11/2026), o seu próximo degrau é ${next.label}, que ${daysUntilText(next.ms)} (${next.detail}).${
      following.length > 0
        ? ` Só depois dele é que entram ${following.map((f) => `${f.label} (${f.detail})`).join(' e ')}, então não precisa tentar abraçar tudo hoje.`
        : ''
    }`
  );

  paragraphs.push(
    `${nextStepStudyTip(next.id)} ${pickNonRepeating(studyTechniquesPool, 'plan_tech')}`
  );

  if (selectedDays.length > 0 && minutesPerDay > 0) {
    const restDays = selectedDays.slice(1).map((d) => d.short).join(', ');
    paragraphs.push(
      `Costurando com a sua rotina (${timeSummaryPhrase}): que tal usar ${selectedDays[0].label} para dar a largada em ${next.label}${
        following.length > 0 && restDays
          ? ` e espalhar os blocos seguintes (${restDays}) para ir adiantando ${following[0].label} aos poucos, sem pressa perto das 23:59?`
          : ' em blocos tranquilos?'
      }${
        expiredPending.length > 0
          ? ` Ah, e fique tranquilo(a) com ${expiredPending.map((e) => e.label).join(', ')}: como venceu antes de 18/11/2026, nem entra na sua lista de foco.`
          : ` ${pickNonRepeating(analogiesPool, 'plan_analogy')}`
      }`
    );
  } else if (expiredPending.length > 0) {
    paragraphs.push(
      `Deixei ${expiredPending.map((e) => e.label).join(', ')} de fora porque o prazo fechou antes de 18/11/2026 — assim você concentra sua energia apenas no que está em aberto.`
    );
  }

  return paragraphs.join('\n\n');
}

function getDefaultProvaSchedule(): ProvaSchedule {
  return {
    periodStart: '',
    periodEnd: '',
    scheduledDate: '',
    startTime: '',
    endTime: '',
  };
}

function getDefaultState(): PersistedSmartPlannerState {
  return {
    disciplineType: '',
    deadlines: {},
    provaSchedule: getDefaultProvaSchedule(),
    completedIds: [],
    selectedDays: ['seg', 'ter', 'qua', 'qui', 'sex'],
    minutesPerDay: 60,
    customQuestion: '',
    mentorReply: '',
    chatMessages: [],
    webSources: [],
  };
}

function loadInitialState(): PersistedSmartPlannerState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedSmartPlannerState>;
    const validType: PlannerDisciplineType =
      parsed.disciplineType === '5_semanas' || parsed.disciplineType === '10_semanas'
        ? parsed.disciplineType
        : '';

    const validDayKeys = new Set<DayKey>(DAYS_OF_WEEK.map((d) => d.key));
    const selectedDays: DayKey[] = Array.isArray(parsed.selectedDays)
      ? parsed.selectedDays.filter((k): k is DayKey => validDayKeys.has(k as DayKey))
      : ['seg', 'ter', 'qua', 'qui', 'sex'];

    const completedIds = Array.isArray(parsed.completedIds)
      ? parsed.completedIds.filter((id): id is string => typeof id === 'string' && ALL_ACTIVITY_IDS.has(id))
      : [];

    const deadlines: Record<string, string> = {};
    if (parsed.deadlines && typeof parsed.deadlines === 'object') {
      for (const [k, v] of Object.entries(parsed.deadlines)) {
        if (ALL_ACTIVITY_IDS.has(k) && typeof v === 'string') {
          deadlines[k] = k === '5s_prova' ? v : normalizeActivityDeadline(v);
        }
      }
    }

    let provaSchedule: ProvaSchedule = getDefaultProvaSchedule();
    if (parsed.provaSchedule && typeof parsed.provaSchedule === 'object') {
      provaSchedule = {
        periodStart: typeof parsed.provaSchedule.periodStart === 'string' ? parsed.provaSchedule.periodStart : '',
        periodEnd: typeof parsed.provaSchedule.periodEnd === 'string' ? parsed.provaSchedule.periodEnd : '',
        scheduledDate: typeof parsed.provaSchedule.scheduledDate === 'string' ? parsed.provaSchedule.scheduledDate : '',
        startTime: typeof parsed.provaSchedule.startTime === 'string' ? parsed.provaSchedule.startTime : '',
        endTime: typeof parsed.provaSchedule.endTime === 'string' ? parsed.provaSchedule.endTime : '',
      };
    } else if (deadlines['5s_prova'] && deadlines['5s_prova'].includes('T')) {
      const [dPart, tPart] = deadlines['5s_prova'].split('T');
      provaSchedule.scheduledDate = dPart || '';
      provaSchedule.startTime = (tPart || '').slice(0, 5);
    }

    const webSources: WebSource[] = Array.isArray(parsed.webSources)
      ? parsed.webSources.filter(
          (s): s is WebSource =>
            Boolean(s && typeof s === 'object' && typeof s.title === 'string' && typeof s.uri === 'string')
        )
      : [];

    const chatMessages: ChatMessage[] = Array.isArray(parsed.chatMessages)
      ? parsed.chatMessages
          .filter(
            (m): m is ChatMessage =>
              Boolean(
                m &&
                  typeof m === 'object' &&
                  (m.role === 'user' || m.role === 'assistant') &&
                  typeof m.text === 'string'
              )
          )
          .slice(-12)
      : [];

    return {
      disciplineType: validType,
      deadlines,
      provaSchedule,
      completedIds,
      selectedDays,
      minutesPerDay:
        typeof parsed.minutesPerDay === 'number' && parsed.minutesPerDay >= 10 && parsed.minutesPerDay <= 600
          ? parsed.minutesPerDay
          : 60,
      customQuestion: typeof parsed.customQuestion === 'string' ? parsed.customQuestion : '',
      mentorReply: typeof parsed.mentorReply === 'string' ? parsed.mentorReply : '',
      chatMessages,
      webSources,
    };
  } catch {
    return getDefaultState();
  }
}

export const SmartDeadlinePlannerApp: React.FC<SmartDeadlinePlannerAppProps> = ({ onShowToast }) => {
  const [state, setState] = useState<PersistedSmartPlannerState>(() => loadInitialState());
  const [copiedWord, setCopiedWord] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const skipNextSaveRef = useRef(false);

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }, [state]);

  const activeActivities = getActivitiesForType(state.disciplineType);
  const getIsoForActivity = (actId: string): string => {
    if (actId === '5s_prova') return getProvaIso(state.provaSchedule);
    return state.deadlines[actId] || '';
  };

  const filledDeadlinesCount = activeActivities.filter((a) => Boolean(getIsoForActivity(a.id))).length;
  const allDeadlinesFilled =
    activeActivities.length > 0 && filledDeadlinesCount === activeActivities.length;

  const completedCount = activeActivities.filter((a) => state.completedIds.includes(a.id)).length;
  const totalCount = activeActivities.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const orderedSelectedDays = DAYS_OF_WEEK.filter((d) => state.selectedDays.includes(d.key));
  const weeklyTotalMinutes = state.selectedDays.length * state.minutesPerDay;

  const instantMentorship =
    state.disciplineType && allDeadlinesFilled
      ? buildInstantClientMentorship(
          state.disciplineType,
          activeActivities,
          state.deadlines,
          state.provaSchedule,
          state.completedIds,
          orderedSelectedDays,
          state.minutesPerDay
        )
      : null;

  const toggleDay = (dayKey: DayKey) => {
    setState((prev) => {
      const exists = prev.selectedDays.includes(dayKey);
      const nextDays = exists
        ? prev.selectedDays.filter((k) => k !== dayKey)
        : [...prev.selectedDays, dayKey];
      return { ...prev, selectedDays: nextDays };
    });
  };

  const toggleCompleted = (id: string) => {
    setState((prev) => {
      const exists = prev.completedIds.includes(id);
      const nextIds = exists
        ? prev.completedIds.filter((item) => item !== id)
        : [...prev.completedIds, id];
      return { ...prev, completedIds: nextIds };
    });
  };

  const handleAskMentor = (promptText: string, clearInput = false) => {
    if (!state.disciplineType || !allDeadlinesFilled) return;
    const reply = generateLocalMentorReply(
      promptText,
      state.disciplineType,
      activeActivities,
      state.deadlines,
      state.provaSchedule,
      state.completedIds,
      orderedSelectedDays,
      state.minutesPerDay
    );
    const stamp = String(Date.now());
    setState((prev) => {
      const baseHistory =
        prev.chatMessages.length > 0
          ? prev.chatMessages
          : prev.mentorReply
          ? [{ id: `${stamp}_legacy`, role: 'assistant' as const, text: prev.mentorReply }]
          : [];
      const nextMessages: ChatMessage[] = [
        ...baseHistory,
        { id: `${stamp}_u`, role: 'user' as const, text: promptText },
        { id: `${stamp}_a`, role: 'assistant' as const, text: reply },
      ].slice(-12);
      return {
        ...prev,
        customQuestion: clearInput ? '' : prev.customQuestion,
        mentorReply: reply,
        chatMessages: nextMessages,
        webSources: [],
      };
    });
  };

  const handleCopyForWord = async () => {
    const typeLabel =
      state.disciplineType === '5_semanas'
        ? 'Disciplina de 5 semanas'
        : 'Disciplina de 10 semanas (Imersão Profissional)';
    const dayLabels = orderedSelectedDays.map((d) => d.short).join(', ');

    const lines: string[] = [
      'PLANEJADOR INTELIGENTE E ASSISTENTE DE PRAZOS (IA)',
      'Data de referência: 18/11/2026',
      `Tipo de disciplina: ${typeLabel}`,
      `Dias disponíveis: ${dayLabels || 'Nenhum selecionado'}`,
      `Tempo livre por dia: ${state.minutesPerDay} min | Total semanal: ${formatMinutesPretty(weeklyTotalMinutes)}`,
      `Progresso das atividades: ${progressPercent}% (${completedCount} de ${totalCount})`,
      '',
      'ATIVIDADES E PRAZOS INFORMADOS:',
    ];

    activeActivities.forEach((act) => {
      const mark = state.completedIds.includes(act.id) ? '[x]' : '[ ]';
      const iso = getIsoForActivity(act.id);
      const detail = act.id === '5s_prova' ? formatProvaSummary(state.provaSchedule) : `Encerramento: ${formatDeadlineBr(iso)}`;
      const statusLabel = isDeadlineExpired(iso) ? ' (Prazo encerrado)' : ' (Em aberto)';
      lines.push(`${mark} ${act.label} — ${detail}${statusLabel}`);
    });

    if (instantMentorship) {
      lines.push('');
      lines.push('ANÁLISE INSTANTÂNEA DO MENTOR (REF. 18/11/2026):');
      lines.push(instantMentorship.prioritySummary);
      instantMentorship.pedagogicalAdvice.forEach((tip) => lines.push(`- ${tip}`));
    }

    if (state.mentorReply) {
      lines.push('');
      lines.push('RESPOSTA PERSONALIZADA DA I.A.:');
      lines.push(state.mentorReply);
    }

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
      onShowToast('Planejamento copiado para o Word!');
    }
    window.setTimeout(() => setCopiedWord(false), 3000);
  };

  const handleResetPlanner = () => {
    skipNextSaveRef.current = true;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setState(getDefaultState());
    setCopiedWord(false);
    setResetDone(true);
    if (onShowToast) {
      onShowToast('Planejamento reiniciado!');
    }
    window.setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho do Mini-App */}
      <div className="bg-navy-900 text-white rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-brand-blue text-white flex items-center justify-center text-xl shadow-md shrink-0">
              <i className="fa-solid fa-calendar-check"></i>
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-300 font-heading block">
                Organização de Estudos • Data base: 18/11/2026
              </span>
              <h2 className="text-xl sm:text-2xl font-black font-heading text-white">
                Planejador Inteligente e Assistente de Prazos (IA)
              </h2>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-white/10 text-sky-200 px-3 py-1.5 rounded-full border border-white/15">
              <i className="fa-solid fa-floppy-disk"></i> Salvo automaticamente
            </span>
            <button
              type="button"
              onClick={handleResetPlanner}
              title="Limpar todos os dados salvos e reiniciar planejamento"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold bg-white/5 hover:bg-red-500/20 text-slate-300 hover:text-white px-3 py-1.5 rounded-full border border-white/15 hover:border-red-300/40 transition-colors cursor-pointer"
            >
              <i className={`fa-solid ${resetDone ? 'fa-check text-emerald-300' : 'fa-trash-can'}`}></i>
              <span>{resetDone ? 'Dados limpos' : 'Limpar dados'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* PASSO 1: Seleção Obrigatória do Tipo de Disciplina */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
              1
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
              Tipo de disciplina *
            </h3>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full font-heading">
            Obrigatório
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setState((prev) => ({
                ...prev,
                disciplineType: '5_semanas',
                mentorReply: prev.disciplineType !== '5_semanas' ? '' : prev.mentorReply,
                chatMessages: prev.disciplineType !== '5_semanas' ? [] : prev.chatMessages,
                webSources: prev.disciplineType !== '5_semanas' ? [] : prev.webSources,
              }));
            }}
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
              Mapa, Atividades 1, 2 e 3, Semana de Conhecimentos Gerais e Prova no polo.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setState((prev) => ({
                ...prev,
                disciplineType: '10_semanas',
                mentorReply: prev.disciplineType !== '10_semanas' ? '' : prev.mentorReply,
                chatMessages: prev.disciplineType !== '10_semanas' ? [] : prev.chatMessages,
                webSources: prev.disciplineType !== '10_semanas' ? [] : prev.webSources,
              }));
            }}
            className={`p-4 rounded-xl border-2 text-left transition-all cursor-pointer ${
              state.disciplineType === '10_semanas'
                ? 'border-brand-blue bg-blue-50/70 shadow-xs'
                : 'border-slate-200 bg-slate-50/60 hover:border-brand-blue/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-navy-900 font-heading">
                Disciplina de 10 semanas (Imersão Profissional)
              </span>
              {state.disciplineType === '10_semanas' && (
                <i className="fa-solid fa-circle-check text-brand-blue"></i>
              )}
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Mapa (discursiva) e Atividade de Estudo 1 (discursiva).
            </p>
          </button>
        </div>

        {!state.disciplineType && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
            <i className="fa-solid fa-lock text-amber-600 text-base shrink-0"></i>
            <span>
              <strong>Primeiro passo:</strong> escolha acima o <strong>Tipo de disciplina</strong> para liberar a lista de atividades e o preenchimento dos prazos finais.
            </span>
          </div>
        )}
      </div>

      {/* PASSO 2: Exibição e Preenchimento Obrigatório dos Prazos Finais pelo Aluno */}
      {state.disciplineType && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                2
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                Prazos finais das atividades e agendamento da prova no Studeo
              </h3>
            </div>
            <span className="text-xs font-bold text-brand-blue">
              {filledDeadlinesCount} de {totalCount} preenchidos
            </span>
          </div>

          <div className="p-4 rounded-xl bg-blue-50/80 border border-blue-200 text-slate-700 text-xs sm:text-sm leading-relaxed flex items-start gap-3">
            <i className="fa-solid fa-heart-pulse text-brand-blue text-base mt-0.5 shrink-0"></i>
            <div>
              <strong className="text-navy-900 font-heading block mb-1">
                Antes de montarmos seu plano juntos, precisamos olhar os prazos reais:
              </strong>
              Abra o seu ambiente no <strong>Studeo</strong> e consulte a data de encerramento no <strong>cabeçalho de cada atividade</strong> e no <strong>calendário da disciplina</strong> (o horário final das atividades é sempre às <strong>23:59 — Horário de Brasília</strong>). Para a <strong>Prova</strong>, informe a data e o horário do seu <strong>agendamento presencial no polo</strong>.
            </div>
          </div>

          <div className="space-y-3">
            {activeActivities.map((act) => {
              if (act.id === '5s_prova') {
                const provaIso = getProvaIso(state.provaSchedule);
                const expired = provaIso ? isDeadlineExpired(provaIso) : false;
                return (
                  <div
                    key={act.id}
                    className="p-4 rounded-xl border-2 border-blue-200/80 bg-blue-50/30 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-bold text-navy-900 font-heading flex items-center gap-2">
                          <i className="fa-solid fa-building-user text-brand-blue"></i>
                          Prova — Agendamento Presencial no Polo <span className="text-red-600">*</span>
                        </span>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Informe o período da prova no Studeo (se desejar) e a data + horário que você agendou para realizar presencialmente no polo.
                        </p>
                      </div>
                      {provaIso && (
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border self-start sm:self-auto shrink-0 ${
                            expired
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {expired ? 'Data passada (ref. 18/11/2026)' : 'Agendamento futuro'}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-navy-900 mb-1">
                          Data agendada no polo *
                        </label>
                        <input
                          type="date"
                          value={state.provaSchedule.scheduledDate}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              provaSchedule: { ...prev.provaSchedule, scheduledDate: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-navy-900 mb-1">
                          Horário de início (polo) *
                        </label>
                        <input
                          type="time"
                          value={state.provaSchedule.startTime}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              provaSchedule: { ...prev.provaSchedule, startTime: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">
                          Horário de término (opcional)
                        </label>
                        <input
                          type="time"
                          value={state.provaSchedule.endTime}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              provaSchedule: { ...prev.provaSchedule, endTime: e.target.value },
                            }))
                          }
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Início período (opc.)
                          </label>
                          <input
                            type="date"
                            value={state.provaSchedule.periodStart}
                            onChange={(e) =>
                              setState((prev) => ({
                                ...prev,
                                provaSchedule: { ...prev.provaSchedule, periodStart: e.target.value },
                              }))
                            }
                            className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-[11px] font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-slate-600 mb-1">
                            Fim período (opc.)
                          </label>
                          <input
                            type="date"
                            value={state.provaSchedule.periodEnd}
                            onChange={(e) =>
                              setState((prev) => ({
                                ...prev,
                                provaSchedule: { ...prev.provaSchedule, periodEnd: e.target.value },
                              }))
                            }
                            className="w-full px-2 py-2 rounded-xl border border-slate-300 bg-white text-[11px] font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                          />
                        </div>
                      </div>
                    </div>

                    {provaIso && (
                      <div className="text-xs text-navy-900 bg-white border border-blue-200 rounded-lg px-3 py-2 font-medium">
                        <i className="fa-regular fa-calendar-check text-brand-blue mr-1.5"></i>
                        {formatProvaSummary(state.provaSchedule)}
                      </div>
                    )}
                  </div>
                );
              }

              const rawVal = state.deadlines[act.id] || '';
              const normalizedVal = normalizeActivityDeadline(rawVal);
              const dateOnlyVal = extractDatePart(normalizedVal);
              const expired = normalizedVal ? isDeadlineExpired(normalizedVal) : false;
              return (
                <div
                  key={act.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <span className="text-sm font-bold text-navy-900 font-heading block">
                      {act.label} <span className="text-red-600">*</span>
                    </span>
                    {normalizedVal ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-600">
                          Encerramento: <strong>{formatDeadlineBr(normalizedVal)} (Horário de Brasília)</strong>
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                            expired
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {expired ? 'Prazo encerrado (ref. 18/11/2026)' : 'Prazo em aberto'}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Informe a data final de entrega (encerramento automático às 23:59 — Horário de Brasília)
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="date"
                      value={dateOnlyVal}
                      onChange={(e) => {
                        const nextVal = normalizeActivityDeadline(e.target.value);
                        setState((prev) => ({
                          ...prev,
                          deadlines: { ...prev.deadlines, [act.id]: nextVal },
                        }));
                      }}
                      className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold text-navy-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                    />
                    <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-blue-200 bg-blue-50 text-xs font-extrabold text-brand-blue whitespace-nowrap">
                      <i className="fa-regular fa-clock"></i> 23:59 (Brasília)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {!allDeadlinesFilled && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-3">
              <i className="fa-solid fa-lock text-amber-600 text-base shrink-0"></i>
              <span>
                <strong>Quase lá!</strong> Preencha obrigatoriamente os prazos e o agendamento de todos os <strong>{totalCount} itens</strong> acima (faltam {totalCount - filledDeadlinesCount}) para liberar as próximas etapas e o Assistente de I.A.
              </span>
            </div>
          )}
        </div>
      )}

      {/* PASSOS 3, 4, 5 e 6 liberados SOMENTE após preenchimento obrigatório de todos os prazos */}
      {state.disciplineType && allDeadlinesFilled && (
        <>
          {/* PASSO 3: Atividades que já concluí */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 animate-fadeIn">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                3
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                Atividades que já concluí
              </h3>
            </div>

            <p className="text-xs text-slate-600">
              Marque abaixo tudo o que você já entregou para que o mentor recalcule suas prioridades na hora:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeActivities.map((act) => {
                const checked = state.completedIds.includes(act.id);
                return (
                  <label
                    key={act.id}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
                      checked
                        ? 'bg-blue-50/60 border-brand-blue/40'
                        : 'bg-slate-50/50 border-slate-200 hover:border-brand-blue/50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCompleted(act.id)}
                      className="w-4 h-4 accent-brand-blue rounded cursor-pointer shrink-0"
                    />
                    <span
                      className={`text-xs sm:text-sm font-bold font-heading ${
                        checked ? 'line-through text-slate-500' : 'text-navy-900'
                      }`}
                    >
                      {act.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* PASSO 4: Dias Disponíveis e Cálculo de Tempo */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 animate-fadeIn">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
              <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                4
              </span>
              <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                Dias disponíveis e cálculo de tempo
              </h3>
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

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <label
                  htmlFor="smp-minutes-input"
                  className="block text-xs font-extrabold uppercase tracking-wider text-navy-900 font-heading mb-2"
                >
                  Tempo livre diário (minutos)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    id="smp-minutes-input"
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

              <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 min-w-[230px]">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue font-heading block">
                  Somatório total na semana
                </span>
                <p className="text-lg font-black text-navy-900 font-heading mt-0.5">
                  {formatMinutesPretty(weeklyTotalMinutes)}
                </p>
                <span className="text-[11px] text-slate-600">
                  {state.selectedDays.length} dia(s) × {state.minutesPerDay} min/dia
                </span>
              </div>
            </div>
          </div>

          {/* PASSO 5: Assistente de I.A. (Linguagem Humanizada) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                  5
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                  Assistente de I.A. (Linguagem Humanizada)
                </h3>
              </div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-blue bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full font-heading self-start sm:self-auto">
                Mentoria Instantânea • Ref. 18/11/2026
              </span>
            </div>

            {/* Motor Local Inteligente Instantâneo (Client-Side JavaScript) */}
            {instantMentorship && (
              <div className="p-5 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                <div className="flex items-center gap-2 text-brand-blue font-extrabold text-xs uppercase tracking-wider font-heading">
                  <i className="fa-solid fa-bolt"></i> Diagnóstico e Mentoria Instantânea
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                  {instantMentorship.greeting}
                </p>
                <div className="p-3.5 rounded-xl bg-white border border-blue-200/80 text-xs sm:text-sm text-navy-900 font-bold">
                  <i className="fa-solid fa-bullseye text-brand-blue mr-1.5"></i>
                  {instantMentorship.prioritySummary}
                </div>
                {instantMentorship.pedagogicalAdvice.length > 0 && (
                  <ul className="space-y-2">
                    {instantMentorship.pedagogicalAdvice.map((tip, idx) => (
                      <li
                        key={idx}
                        className="text-xs text-slate-700 leading-relaxed flex items-start gap-2 bg-white/90 px-3.5 py-2.5 rounded-xl border border-slate-200/80"
                      >
                        <i className="fa-solid fa-heart text-brand-blue mt-0.5 shrink-0"></i>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-slate-700 leading-relaxed">
                  <strong className="text-navy-900">Sobre o seu tempo:</strong>{' '}
                  {instantMentorship.timePlanAdvice}
                </p>
                {instantMentorship.expiredNote && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <i className="fa-solid fa-clock-rotate-left mr-1.5"></i>
                    {instantMentorship.expiredNote}
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Quer aprofundar ou tirar uma dúvida específica? Clique em um dos botões ou escreva abaixo para receber orientações instantâneas com base nos seus prazos:
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleAskMentor(
                      'Me ajude a organizar o que ainda está em aberto sem me sobrecarregar, considerando meu tempo livre na semana.'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold font-heading transition-colors cursor-pointer flex items-center gap-2"
                >
                  <i className="fa-solid fa-compass"></i> Montar orientação com meus prazos
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAskMentor(
                      'Estou meio perdido com tanta entrega. Por qual atividade em aberto devo começar hoje e como estudar o material?'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold font-heading transition-colors cursor-pointer flex items-center gap-2"
                >
                  <i className="fa-solid fa-hand-holding-heart"></i> Estou perdido, por onde começo?
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleAskMentor(
                      'Traga dicas criativas de foco e organização para eu aproveitar melhor meu tempo livre semanal.'
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-brand-blue border border-blue-200 text-xs font-bold font-heading transition-colors cursor-pointer flex items-center gap-2"
                >
                  <i className="fa-solid fa-lightbulb"></i> Dicas criativas de foco
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!state.customQuestion.trim()) return;
                  handleAskMentor(state.customQuestion.trim(), true);
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={state.customQuestion}
                  onChange={(e) => setState((prev) => ({ ...prev, customQuestion: e.target.value }))}
                  placeholder="Conte ao seu mentor como está sua rotina ou tire uma dúvida..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue"
                />
                <button
                  type="submit"
                  disabled={!state.customQuestion.trim()}
                  className="px-5 py-2.5 rounded-xl bg-brand-blue hover:bg-navy-900 text-white text-xs font-bold font-heading transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 shrink-0"
                >
                  <i className="fa-solid fa-paper-plane"></i> Conversar com a I.A.
                </button>
              </form>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-blue-200/80 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-brand-blue font-extrabold text-xs uppercase tracking-wider font-heading">
                    <i className="fa-solid fa-comments"></i> Chat com seu Mentor (I.A.)
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    Conversa contextual • Ref. 18/11/2026
                  </span>
                </div>

                <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                  {state.chatMessages.length === 0 && !state.mentorReply ? (
                    <div className="flex items-start gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-brand-blue text-white flex items-center justify-center text-xs shrink-0 shadow-xs">
                        <i className="fa-solid fa-robot"></i>
                      </div>
                      <div className="bg-white border border-blue-200 text-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 text-xs sm:text-sm leading-relaxed shadow-xs max-w-[90%]">
                        Oi! Eu já estou acompanhando seus prazos (que fecham às 23:59) e seu tempo livre semanal. Clique em um dos botões acima ou me mande uma pergunta aqui embaixo — pode perguntar sobre MAPA, objetivas, Método Feynman, flashcards mentais ou só desabafar sobre a rotina!
                      </div>
                    </div>
                  ) : (
                    (state.chatMessages.length > 0
                      ? state.chatMessages
                      : [{ id: 'legacy', role: 'assistant' as const, text: state.mentorReply }]
                    ).map((msg) =>
                      msg.role === 'user' ? (
                        <div key={msg.id} className="flex justify-end">
                          <div className="bg-brand-blue text-white rounded-2xl rounded-br-sm px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs max-w-[85%]">
                            {msg.text}
                          </div>
                        </div>
                      ) : (
                        <div key={msg.id} className="flex items-start gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-navy-900 text-sky-300 flex items-center justify-center text-xs shrink-0 shadow-xs">
                            <i className="fa-solid fa-graduation-cap"></i>
                          </div>
                          <div className="bg-white border border-blue-200 text-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line shadow-xs max-w-[90%]">
                            {msg.text}
                          </div>
                        </div>
                      )
                    )
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* PASSO 6: Barra de Progresso, Salvamento e Exportação */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-7 h-7 rounded-lg bg-brand-blue text-white text-xs font-extrabold flex items-center justify-center font-heading">
                  6
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-navy-900 font-heading">
                  Progresso, salvamento e exportação
                </h3>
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

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
              <div className="flex items-center justify-between text-xs font-bold text-navy-900 mb-2">
                <span className="font-heading">Conclusão das atividades da disciplina</span>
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
          </div>
        </>
      )}
    </div>
  );
};
