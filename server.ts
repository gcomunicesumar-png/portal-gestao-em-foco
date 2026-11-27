import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

interface SelectedDayInput {
  key: string;
  label: string;
}

interface ActivityInput {
  id: string;
  label: string;
  deadlineTag: string;
  completed: boolean;
}

interface MaterialInput {
  title: string;
  detail: string;
}

interface BlockInput {
  id: string;
  dayKey: string;
  dayLabel: string;
  group: string;
  title: string;
  description: string;
  durationMinutes: number;
  status: 'pending' | 'done' | 'missed';
  microSteps?: string[];
}

interface StudyAssistantRequestBody {
  action?: 'quick_prompt' | 'custom_message' | 'generate_plan' | 'rebalance_week';
  promptText?: string;
  disciplineType?: '5_semanas' | 'imersao_10';
  disciplineName?: string;
  selectedDays?: SelectedDayInput[];
  minutesPerDay?: number;
  materials?: MaterialInput[];
  activities?: ActivityInput[];
  currentBlocks?: BlockInput[];
  todayDayKey?: string;
  todayDayLabel?: string;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const status = (error as { status?: number })?.status;
      const isRetryable = status === 429 || (typeof status === 'number' && status >= 500);
      if (!isRetryable || attempt === maxRetries) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }
  throw lastError;
}

function sanitizeUpdatedBlocks(
  rawBlocks: unknown,
  selectedDays: SelectedDayInput[],
  minutesPerDay: number
) {
  if (!Array.isArray(rawBlocks) || selectedDays.length === 0) return [];
  const validDayKeys = new Set(selectedDays.map((d) => d.key));
  const fallbackDay = selectedDays[0].key;
  const maxBlockMinutes = Math.max(15, Math.min(240, minutesPerDay));

  return rawBlocks
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .slice(0, selectedDays.length * 3)
    .map((item) => {
      const rawDayKey = typeof item.dayKey === 'string' ? item.dayKey.trim().toLowerCase() : '';
      const dayKey = validDayKeys.has(rawDayKey) ? rawDayKey : fallbackDay;

      const rawGroup = typeof item.group === 'string' ? item.group.trim().toLowerCase() : 'aulas';
      const group: 'aulas' | 'atividades' | 'revisao' =
        rawGroup === 'atividades' || rawGroup === 'revisao' ? rawGroup : 'aulas';

      const defaultTag =
        group === 'atividades' ? 'Atividade' : group === 'revisao' ? 'Revisão' : 'O que estudar';
      const tagLabel =
        typeof item.tagLabel === 'string' && item.tagLabel.trim()
          ? item.tagLabel.trim().slice(0, 40)
          : defaultTag;

      const title =
        typeof item.title === 'string' && item.title.trim()
          ? item.title.trim().slice(0, 120)
          : 'Bloco de estudo guiado';

      const description =
        typeof item.description === 'string' && item.description.trim()
          ? item.description.trim().slice(0, 240)
          : 'Siga as microetapas abaixo com calma.';

      const deadlineTag =
        typeof item.deadlineTag === 'string' ? item.deadlineTag.trim().slice(0, 100) : '';

      const rawDur = Number(item.durationMinutes);
      const durationMinutes = Number.isFinite(rawDur)
        ? Math.max(10, Math.min(maxBlockMinutes, Math.round(rawDur)))
        : Math.min(30, maxBlockMinutes);

      const microSteps = Array.isArray(item.microSteps)
        ? item.microSteps
            .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
            .map((s) => s.trim().slice(0, 140))
            .slice(0, 4)
        : [];

      return {
        dayKey,
        group,
        tagLabel,
        title,
        description,
        deadlineTag,
        durationMinutes,
        microSteps:
          microSteps.length > 0
            ? microSteps
            : ['Abrir o material indicado no Studeo', 'Fazer o trecho principal sem distrações'],
      };
    });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/study-assistant', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as StudyAssistantRequestBody;
      const ai = getAiClient();

      if (!ai) {
        res.status(503).json({
          error:
            'Chave da IA não configurada no servidor. Configure a GEMINI_API_KEY nas configurações de Secrets do ambiente.',
        });
        return;
      }

      const disciplineType = body.disciplineType;
      if (disciplineType !== '5_semanas' && disciplineType !== 'imersao_10') {
        res.status(400).json({
          error: 'Selecione primeiro o tipo de disciplina (5 semanas ou Imersão 10 semanas).',
        });
        return;
      }

      const selectedDays = Array.isArray(body.selectedDays) ? body.selectedDays : [];
      if (selectedDays.length === 0) {
        res.status(400).json({
          error: 'Selecione pelo menos um dia da semana disponível antes de pedir o plano à IA.',
        });
        return;
      }

      const minutesPerDay = Math.max(15, Math.min(600, Math.round(Number(body.minutesPerDay) || 60)));
      const disciplineName = String(body.disciplineName ?? '').trim() || 'Disciplina atual';
      const action = body.action || 'custom_message';
      const promptText = String(body.promptText ?? '').trim();
      const materials = Array.isArray(body.materials) ? body.materials : [];
      const activities = Array.isArray(body.activities) ? body.activities : [];
      const currentBlocks = Array.isArray(body.currentBlocks) ? body.currentBlocks : [];

      const doneBlocks = currentBlocks.filter((b) => b.status === 'done');
      const missedBlocks = currentBlocks.filter((b) => b.status === 'missed');
      const pendingBlocks = currentBlocks.filter((b) => b.status === 'pending');

      const pendingActivities = activities.filter((a) => !a.completed);
      const completedActivities = activities.filter((a) => a.completed);

      const typeLabel =
        disciplineType === '5_semanas'
          ? 'Disciplina de 5 semanas (Livro PDF, 4 Aulas Conceituais, 1 Estudo de Caso, 4 Aulas ao Vivo às quartas, MAPA, Atividades 1/2/3, Semana de Conhecimentos Gerais e Prova Presencial)'
          : 'Disciplina de Imersão Profissional — 10 semanas (1 E-book, 3 Aulas Gravadas desde a semana 1, 1 Aula ao Vivo na 5ª semana às quartas 20h40, Atividade 1 e Atividade MAPA)';

      const systemInstruction = `Você é o "Assistente de Organização e Execução de Estudos (IA)" do Portal Gestão em Foco (curso de Gestão Comercial).
Sua missão é ajudar alunos universitários — inclusive alunos com dificuldade de foco, pouco tempo ou atraso — usando linguagem simples, humana, acolhedora, encorajadora e prática em português do Brasil.

Regras obrigatórias:
1. Fale de forma simples, direta e gentil. Evite termos difíceis ou textos longos.
2. Nunca invente notas, pontuação ou regras fora dos dados enviados.
3. Divida as tarefas em microetapas curtas e executáveis (5 a 20 minutos por passo), fáceis de começar hoje mesmo.
4. Gere ou ajuste blocos semanais SOMENTE usando os valores de "dayKey" presentes na lista de dias disponíveis do aluno.
5. Respeite o tempo livre diário informado pelo aluno (${minutesPerDay} minutos por dia, divididos em 1 ou 2 blocos curtos por dia).
6. Quando houver blocos marcados como "missed" (não consegui fazer) ou o usuário pedir para reajustar/estiver atrasado, redistribua apenas o que faltou sem sobrecarregar um único dia, priorizando prazos mais próximos.
7. Defina sempre um "focusToday" bem concreto e realizável hoje, mesmo se o aluno tiver pouco tempo.`;

      const userContext = {
        acaoSolicitada: action,
        pedidoDoAluno: promptText || 'Organizar minha semana de estudos com microetapas simples.',
        disciplina: disciplineName,
        tipoDeDisciplina: typeLabel,
        hoje: body.todayDayLabel
          ? `${body.todayDayLabel} (key: ${body.todayDayKey})`
          : selectedDays[0]?.label,
        diasDisponiveis: selectedDays,
        tempoLivrePorDiaMinutos: minutesPerDay,
        materiaisDisponiveis: materials,
        atividadesConcluidas: completedActivities.map((a) => a.label),
        atividadesPendentes: pendingActivities.map((a) => `${a.label} (${a.deadlineTag})`),
        blocosJaFeitos: doneBlocks.map((b) => `${b.dayLabel}: ${b.title}`),
        blocosNaoConseguidosParaReajustar: missedBlocks.map(
          (b) => `${b.dayLabel}: ${b.title} (${b.durationMinutes} min)`
        ),
        blocosPendentesAtuais: pendingBlocks.map(
          (b) => `${b.dayLabel}: ${b.title} (${b.durationMinutes} min)`
        ),
      };

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Com base no contexto do aluno abaixo, responda em JSON estruturado seguindo exatamente o schema:\n${JSON.stringify(userContext, null, 2)}`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                assistantMessage: {
                  type: Type.STRING,
                  description:
                    'Mensagem acolhedora, clara e prática (2 a 4 frases curtas) orientando o aluno e explicando os ajustes.',
                },
                focusToday: {
                  type: Type.OBJECT,
                  properties: {
                    title: {
                      type: Type.STRING,
                      description: 'Título curto da prioridade nº 1 de hoje.',
                    },
                    why: {
                      type: Type.STRING,
                      description: 'Motivo simples em 1 frase explicando por que começar por aqui.',
                    },
                    durationMinutes: {
                      type: Type.INTEGER,
                      description: 'Tempo estimado em minutos para cumprir o foco de hoje.',
                    },
                    microSteps: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: 'Lista de 3 microetapas bem pequenas e práticas para executar hoje.',
                    },
                  },
                  required: ['title', 'why', 'durationMinutes', 'microSteps'],
                },
                updatedBlocks: {
                  type: Type.ARRAY,
                  description:
                    'Lista de blocos organizados para os dias disponíveis (não inclua blocos já concluídos; foque no que falta cumprir e nos blocos reajustados).',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      dayKey: {
                        type: Type.STRING,
                        description: 'Deve ser exatamente um dos dayKey disponíveis informados.',
                      },
                      group: {
                        type: Type.STRING,
                        description: 'Deve ser aulas, atividades ou revisao.',
                      },
                      tagLabel: {
                        type: Type.STRING,
                        description: 'Rótulo curto como O que estudar, Atividade ou Revisão.',
                      },
                      title: {
                        type: Type.STRING,
                        description: 'Título curto e direto da tarefa do bloco.',
                      },
                      description: {
                        type: Type.STRING,
                        description: 'Explicação simples em 1 frase.',
                      },
                      deadlineTag: {
                        type: Type.STRING,
                        description: 'Prazo relacionado, se aplicável, ou string vazia.',
                      },
                      durationMinutes: {
                        type: Type.INTEGER,
                        description: 'Duração em minutos compatível com o tempo livre diário.',
                      },
                      microSteps: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: '2 a 3 microetapas bem concretas para executar este bloco.',
                      },
                    },
                    required: [
                      'dayKey',
                      'group',
                      'tagLabel',
                      'title',
                      'description',
                      'durationMinutes',
                      'microSteps',
                    ],
                  },
                },
              },
              required: ['assistantMessage', 'focusToday', 'updatedBlocks'],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'A IA retornou uma resposta vazia. Tente novamente em instantes.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        assistantMessage?: unknown;
        focusToday?: Record<string, unknown>;
        updatedBlocks?: unknown;
      };

      const focusRaw = parsed.focusToday ?? {};
      const focusMicroSteps = Array.isArray(focusRaw.microSteps)
        ? focusRaw.microSteps
            .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
            .map((s) => s.trim())
            .slice(0, 4)
        : [];

      const sanitized = {
        assistantMessage:
          typeof parsed.assistantMessage === 'string' && parsed.assistantMessage.trim()
            ? parsed.assistantMessage.trim()
            : 'Organizei sua semana em passos menores para facilitar o seu ritmo. Comece pelo Foco de hoje!',
        focusToday: {
          title:
            typeof focusRaw.title === 'string' && focusRaw.title.trim()
              ? focusRaw.title.trim()
              : 'Dar o primeiro passo de 15 minutos',
          why:
            typeof focusRaw.why === 'string' && focusRaw.why.trim()
              ? focusRaw.why.trim()
              : 'Começar pequeno ajuda a destravar o estudo sem cansaço.',
          durationMinutes: Math.max(
            10,
            Math.min(minutesPerDay, Math.round(Number(focusRaw.durationMinutes) || 20))
          ),
          microSteps:
            focusMicroSteps.length > 0
              ? focusMicroSteps
              : [
                  'Abra o Studeo e entre na disciplina',
                  'Separe apenas 15 minutos sem celular por perto',
                  'Conclua o primeiro tópico e marque como feito',
                ],
        },
        updatedBlocks: sanitizeUpdatedBlocks(parsed.updatedBlocks, selectedDays, minutesPerDay),
      };

      res.json(sanitized);
    } catch (error) {
      const errObj = error as { status?: number; message?: string };
      console.error('Erro em /api/study-assistant:', errObj);

      if (errObj?.status === 400 || errObj?.status === 403) {
        res.status(errObj.status).json({
          error:
            'Não foi possível validar a chave da IA. Verifique a GEMINI_API_KEY no painel Settings > Secrets.',
        });
        return;
      }

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'Muitas solicitações para a IA no momento. Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Erro temporário ao falar com o Assistente de IA. Tente novamente em instantes.',
      });
    }
  });

  app.post('/api/checklist-assistant', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        action?: 'start_today' | 'short_time' | 'custom_message';
        promptText?: string;
        disciplineType?: '5_semanas' | 'imersao_10';
        disciplineName?: string;
        selectedDays?: SelectedDayInput[];
        minutesPerDay?: number;
        deliveries?: Array<{ label: string; deadline: string; completed: boolean }>;
      };

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Chave da IA não configurada no servidor. Configure a GEMINI_API_KEY nas configurações de Secrets do ambiente.',
        });
        return;
      }

      const disciplineType = body.disciplineType;
      if (disciplineType !== '5_semanas' && disciplineType !== 'imersao_10') {
        res.status(400).json({
          error: 'Selecione primeiro o tipo de disciplina (5 semanas ou Imersão 10 semanas).',
        });
        return;
      }

      const selectedDays = Array.isArray(body.selectedDays) ? body.selectedDays : [];
      const minutesPerDay = Math.max(10, Math.min(600, Math.round(Number(body.minutesPerDay) || 60)));
      const disciplineName = String(body.disciplineName ?? '').trim() || 'Disciplina sem nome informado';
      const promptText = String(body.promptText ?? '').trim();
      const deliveries = Array.isArray(body.deliveries) ? body.deliveries : [];

      const typeLabel =
        disciplineType === '5_semanas'
          ? 'Disciplina de 5 semanas'
          : 'Disciplina de Imersão Profissional — 10 semanas';

      const systemInstruction = `Você é o assistente rápido do "Checklist de Prazos e Metas (IA)" do Portal Gestão em Foco.
Responda em português do Brasil com linguagem simples, objetiva e acolhedora.
Regras obrigatórias:
1. Resposta CURTA (1 a 2 frases no máximo em "shortAnswer").
2. Defina exatamente 1 "focusToday" prático considerando as entregas pendentes, seus prazos reais e o tempo livre informado (${minutesPerDay} minutos por dia).
3. Liste 3 microetapas curtas e acionáveis que caibam dentro de ${minutesPerDay} minutos.
4. Nunca invente datas ou entregas fora da lista enviada.`;

      const userContext = {
        acao: body.action || 'custom_message',
        perguntaDoAluno: promptText || 'Por onde começo hoje?',
        tipoDeDisciplina: typeLabel,
        disciplina: disciplineName,
        diasDisponiveis: selectedDays.map((d) => d.label),
        tempoLivrePorDiaMinutos: minutesPerDay,
        entregas: deliveries,
      };

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Responda em JSON estruturado com base nos dados do aluno:\n${JSON.stringify(userContext, null, 2)}`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                shortAnswer: {
                  type: Type.STRING,
                  description: 'Resposta direta e curta (1 a 2 frases) respondendo à dúvida do aluno.',
                },
                focusToday: {
                  type: Type.STRING,
                  description: 'Definição objetiva do Foco de hoje (1 frase curta).',
                },
                microSteps: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 microetapas práticas e curtas ajustadas ao tempo livre diário.',
                },
              },
              required: ['shortAnswer', 'focusToday', 'microSteps'],
            },
          },
        })
      );

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'A IA retornou uma resposta vazia. Tente novamente em instantes.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        shortAnswer?: unknown;
        focusToday?: unknown;
        microSteps?: unknown;
      };

      const microSteps = Array.isArray(parsed.microSteps)
        ? parsed.microSteps
            .filter((s): s is string => typeof s === 'string' && Boolean(s.trim()))
            .map((s) => s.trim().slice(0, 140))
            .slice(0, 4)
        : [];

      res.json({
        shortAnswer:
          typeof parsed.shortAnswer === 'string' && parsed.shortAnswer.trim()
            ? parsed.shortAnswer.trim()
            : 'Comece pela entrega pendente com o prazo mais próximo sem tentar fazer tudo de uma vez.',
        focusToday:
          typeof parsed.focusToday === 'string' && parsed.focusToday.trim()
            ? parsed.focusToday.trim()
            : 'Abrir a próxima entrega pendente e cumprir o primeiro passo.',
        microSteps:
          microSteps.length > 0
            ? microSteps
            : [
                'Leia o enunciado da entrega com prazo mais próximo (5 min)',
                'Separe o material de apoio necessário no Studeo (5 min)',
                'Execute a primeira parte sem distrações no tempo restante',
              ],
      });
    } catch (error) {
      const errObj = error as { status?: number; message?: string };
      console.error('Erro em /api/checklist-assistant:', errObj);

      if (errObj?.status === 400 || errObj?.status === 403) {
        res.status(errObj.status).json({
          error:
            'Não foi possível validar a chave da IA. Verifique a GEMINI_API_KEY no painel Settings > Secrets.',
        });
        return;
      }

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'Muitas solicitações para a IA no momento. Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Erro temporário ao consultar a IA. Tente novamente em instantes.',
      });
    }
  });

  app.post('/api/smart-planner-assistant', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        promptText?: string;
        disciplineType?: '5_semanas' | '10_semanas';
        selectedDays?: SelectedDayInput[];
        minutesPerDay?: number;
        activities?: Array<{
          id: string;
          label: string;
          deadlineIso: string;
          deadlineBr: string;
          scheduleDetail?: string;
          completed: boolean;
        }>;
      };

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Chave da IA não configurada no servidor. Configure a GEMINI_API_KEY nas configurações de Secrets do ambiente.',
        });
        return;
      }

      const disciplineType = body.disciplineType;
      if (disciplineType !== '5_semanas' && disciplineType !== '10_semanas') {
        res.status(400).json({
          error: 'Selecione primeiro o tipo de disciplina (5 semanas ou 10 semanas).',
        });
        return;
      }

      const activities = Array.isArray(body.activities) ? body.activities : [];
      if (activities.length === 0 || activities.some((a) => !a.deadlineIso)) {
        res.status(400).json({
          error: 'Preencha todos os prazos finais antes de conversar com o Assistente de I.A.',
        });
        return;
      }

      const selectedDays = Array.isArray(body.selectedDays) ? body.selectedDays : [];
      const minutesPerDay = Math.max(10, Math.min(600, Math.round(Number(body.minutesPerDay) || 60)));
      const weeklyTotalMinutes = selectedDays.length * minutesPerDay;
      const promptText =
        String(body.promptText ?? '').trim() ||
        'Monte uma orientação acolhedora para eu organizar meus estudos respeitando meus prazos e meu tempo livre semanal.';

      const REFERENCE_NOW = new Date('2026-11-18T05:56:38');

      const enrichedActivities = activities.map((act) => {
        const parsed = new Date(act.deadlineIso);
        const isValid = !Number.isNaN(parsed.getTime());
        const isExpired = isValid ? parsed.getTime() < REFERENCE_NOW.getTime() : false;
        return {
          id: act.id,
          label: act.label,
          deadlineBr: act.deadlineBr || act.deadlineIso,
          scheduleDetail: act.scheduleDetail ? String(act.scheduleDetail).trim() : '',
          completed: Boolean(act.completed),
          isExpired,
        };
      });

      const openPending = enrichedActivities.filter((a) => !a.completed && !a.isExpired);
      const expiredNotDone = enrichedActivities.filter((a) => !a.completed && a.isExpired);
      const completedItems = enrichedActivities.filter((a) => a.completed);

      const typeLabel =
        disciplineType === '5_semanas'
          ? 'Disciplina de 5 semanas'
          : 'Disciplina de 10 semanas (Imersão Profissional)';

      const systemInstruction = `Você é um mentor de estudos humano, acolhedor, próximo e encorajador do Portal Gestão em Foco (curso de Gestão Comercial).
Converse em português do Brasil com naturalidade — como um professor/mentor atencioso falando diretamente com o aluno, sem tom robótico, sem jargões frios e sem listas engessadas.

DATA ATUAL DE REFERÊNCIA OBRIGATÓRIA: 18/11/2026.

REGRAS CRÍTICAS DE DECISÃO:
1. NUNCA, em hipótese alguma, sugira que o aluno faça, foque ou priorize atividades listadas em "ATIVIDADES COM PRAZO ENCERRADO" (cujo prazo já passou antes de 18/11/2026). Se houver atividades encerradas, no máximo acolha com leveza e siga adiante focando APENAS nas que ainda estão com prazo em aberto.
2. Cruze sempre: a data atual (18/11/2026), os prazos das atividades ainda abertas (incluindo o agendamento presencial da Prova no polo, se informado), o que o aluno já concluiu e o tempo total livre na semana (${weeklyTotalMinutes} minutos distribuídos em ${selectedDays.length} dia(s) de ${minutesPerDay} min/dia).
3. Diretrizes pedagógicas (traduza de forma natural e criativa conforme o que estiver em aberto e pendente):
   - Se houver MAPA ou Atividade de Estudo 1 em aberto: lembre com carinho de assistir ao vídeo explicativo na pasta "Material da Disciplina" no Studeo, reforce a leitura do livro didático e incentive a usar a ferramenta "Fale com o Mediador" sempre que pintar dúvida.
   - Se houver Atividade 2 ou Atividade 3 em aberto: recomende atenção aos conteúdos do livro didático e assistir às aulas conceituais antes de responder.
   - Se houver Atividade da Semana de Conhecimentos Gerais em aberto: oriente assistir às palestras.
   - Orientações gerais de mentor: incentive revisar todo o material (livro didático, aulas ao vivo e estudo de caso) com antecedência, sem deixar para a última hora.
4. Use a busca na web (Google Search) para incluir 2 ou 3 dicas práticas e criativas de organização de estudos/foco/gestão de tempo adaptadas à rotina desse aluno.
5. Organize sua resposta de forma clara e gostosa de ler (com parágrafos curtos e tópicos leves, sem markdown excessivo).`;

      const contextPayload = {
        dataAtualReferencia: '18/11/2026',
        tipoDisciplina: typeLabel,
        diasDisponiveis: selectedDays.map((d) => d.label),
        tempoLivrePorDiaMinutos: minutesPerDay,
        tempoTotalDisponivelNaSemanaMinutos: weeklyTotalMinutes,
        atividadesJaConcluidas: completedItems.map((a) => `${a.label} (${a.scheduleDetail || a.deadlineBr})`),
        atividadesEmAbertoParaPriorizar: openPending.map((a) => `${a.label} (${a.scheduleDetail || 'fecha em: ' + a.deadlineBr})`),
        atividadesComPrazoEncerradoProibidoSugerir: expiredNotDone.map(
          (a) => `${a.label} (${a.scheduleDetail || 'encerrou em: ' + a.deadlineBr})`
        ),
        pedidoOuDuvidaDoAluno: promptText,
      };

      const response = await generateWithRetry(() =>
        ai.models.generateContent({
          model: MODEL_NAME,
          contents: `Contexto atual do aluno:\n${JSON.stringify(contextPayload, null, 2)}`,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleSearch: {} }],
          },
        })
      );

      const mentorReply = (response.text ?? '').trim();
      if (!mentorReply) {
        res.status(502).json({
          error: 'O Assistente de I.A. retornou uma resposta vazia. Tente novamente em instantes.',
        });
        return;
      }

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const webSources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();
      if (Array.isArray(rawChunks)) {
        for (const chunk of rawChunks) {
          const web = (chunk as { web?: { uri?: string; title?: string } })?.web;
          if (web?.uri && !seenUris.has(web.uri)) {
            seenUris.add(web.uri);
            webSources.push({
              title: web.title?.trim() || web.uri,
              uri: web.uri,
            });
          }
          if (webSources.length >= 4) break;
        }
      }

      res.json({
        mentorReply,
        webSources,
      });
    } catch (error) {
      const errObj = error as { status?: number; message?: string };
      console.error('Erro em /api/smart-planner-assistant:', errObj);

      if (errObj?.status === 400 || errObj?.status === 403) {
        res.status(errObj.status).json({
          error:
            'Não foi possível validar a chave da IA. Verifique a GEMINI_API_KEY no painel Settings > Secrets.',
        });
        return;
      }

      if (errObj?.status === 429) {
        res.status(429).json({
          error: 'Muitas solicitações para a IA no momento. Aguarde alguns segundos e tente novamente.',
        });
        return;
      }

      res.status(500).json({
        error: 'Erro temporário ao falar com o Assistente de I.A. Tente novamente em instantes.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Gestão em Foco server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
