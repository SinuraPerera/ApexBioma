import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  AI_NON_AUTHORITY_POLICY,
  CURATED_KNOWLEDGE_ENTRIES,
  CURATED_SOURCES,
  type TutorModeId,
} from './src/data/knowledgeRepository.ts';
import { ANATOMICAL_STRUCTURES } from './src/data/anatomyStructures.ts';
import { BIOLOGY_LESSONS, BIOLOGY_TOPICS } from './src/data/biologyData.ts';
import {
  auditCitationAlignment,
  auditKnowledgeProvenance,
  detectClinicalBoundaryPrompt,
  getPedagogicalStyleDefinition,
  getTutorModeDefinition,
  retrieveCuratedKnowledge,
  searchCuratedRepository,
  type JeevaMindApiResponse,
  type JeevaMindGeneratedExplanation,
  type JeevaMindLanguage,
  type JeevaMindLevel,
  type PedagogicalStyleId,
  type RetrievalResult,
} from './src/utils/knowledgeRetrieval.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';
const GEMINI_MODEL = 'gemini-4-hydrogen';

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface AiAskBody {
  prompt?: unknown;
  language?: unknown;
  tutorMode?: unknown;
  level?: unknown;
  structureId?: unknown;
  topicSlug?: unknown;
  pedagogicalStyle?: unknown;
  history?: unknown;
}

const VALID_LANGUAGES = new Set<JeevaMindLanguage>(['en', 'si', 'ta']);
const VALID_LEVELS = new Set<JeevaMindLevel>(['beginner', 'undergraduate', 'medical-student']);
const VALID_STYLES = new Set<PedagogicalStyleId>([
  'balanced',
  'step-by-step',
  'compare-contrast',
  'terminology-roots',
  'exam-prep',
]);
const VALID_TUTOR_MODES = new Set<TutorModeId>([
  'human-anatomy',
  'human-physiology',
  'cell-biology',
  'genetics',
  'molecular-biology',
  'microbiology',
  'biochemistry',
  'histology',
  'immunology',
  'pathology',
  'embryology',
  'pharmacology',
  'botany',
  'zoology',
  'ecology',
  'evolution',
  'general-biology',
]);

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    directAnswer: {
      type: Type.STRING,
      description: 'Clear, accurate educational answer tailored to the chosen academic level, study style, and language.',
    },
    scientificTerminology: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          term: { type: Type.STRING },
          rootBreakdown: { type: Type.STRING, description: 'Latin/Greek roots, prefix/suffix, or FMA/TA context.' },
          nativeTranslation: { type: Type.STRING, description: 'Sinhala, Tamil, or plain-language equivalent.' },
          definition: { type: Type.STRING },
        },
        required: ['term', 'rootBreakdown', 'nativeTranslation', 'definition'],
      },
    },
    stepByStepBreakdown: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepTitle: { type: Type.STRING },
          explanation: { type: Type.STRING },
        },
        required: ['stepTitle', 'explanation'],
      },
    },
    structuredLearningNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 to 5 concise study-ready bullet points.',
    },
    relatedConcepts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          concept: { type: Type.STRING },
          connection: { type: Type.STRING },
        },
        required: ['concept', 'connection'],
      },
    },
    followUpQuestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: '3 natural follow-up learning questions in the target language.',
    },
    knowledgeCheck: {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        correctIndex: { type: Type.INTEGER },
        explanation: { type: Type.STRING },
      },
      required: ['question', 'options', 'correctIndex', 'explanation'],
    },
    diagramRecommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          focusPoints: { type: Type.STRING },
          moduleHint: { type: Type.STRING },
        },
        required: ['title', 'focusPoints', 'moduleHint'],
      },
    },
    matchedSourceIds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'ONLY IDs from the provided CURATED_GROUNDING_CONTEXT, or empty array [] if none matched.',
    },
    uncertaintyAndLimitations: {
      type: Type.STRING,
      description: 'Transparent statement on limits, biological variability, or gaps in curated repository coverage.',
    },
  },
  required: [
    'directAnswer',
    'scientificTerminology',
    'stepByStepBreakdown',
    'structuredLearningNotes',
    'relatedConcepts',
    'followUpQuestions',
    'knowledgeCheck',
    'diagramRecommendations',
    'matchedSourceIds',
    'uncertaintyAndLimitations',
  ],
};

function buildSystemInstruction(params: {
  language: JeevaMindLanguage;
  tutorMode: TutorModeId;
  level: JeevaMindLevel;
  pedagogicalStyle: PedagogicalStyleId;
  clinicalBoundaryTriggered: boolean;
  retrievalSummary: string;
}): string {
  const {
    language,
    tutorMode,
    level,
    pedagogicalStyle,
    clinicalBoundaryTriggered,
    retrievalSummary,
  } = params;
  const modeDef = getTutorModeDefinition(tutorMode);
  const styleDef = getPedagogicalStyleDefinition(pedagogicalStyle);

  const languageLabel =
    language === 'si'
      ? 'Sinhala (සිංහල) — write clear, natural Sinhala medical/educational prose across ALL JSON text fields, keeping standard Latin/English scientific terms in parentheses where helpful for students.'
      : language === 'ta'
      ? 'Tamil (தமிழ்) — write clear, natural Tamil medical/educational prose across ALL JSON text fields, keeping standard Latin/English scientific terms in parentheses where appropriate for students.'
      : 'English — write clear, scientifically rigorous educational prose.';

  const levelDirective =
    level === 'beginner'
      ? 'SCHOOL / BEGINNER LEVEL: Use accessible everyday analogies, clear definitions, and structured foundational steps suitable for school learners, caregivers, and general health literacy.'
      : level === 'undergraduate'
      ? 'UNDERGRADUATE / NURSING LEVEL: Balance quantitative physiological mechanisms, clear pathway causality, and standard textbook terminology suitable for university science and nursing students.'
      : 'ADVANCED MEDICAL STUDENT LEVEL: Use precise Terminologia Anatomica / FMA nomenclature, physiological pathways, histological/embryological correlates, and university-level clinical-science rigor.';

  const safetyExtra = clinicalBoundaryTriggered
    ? 'IMPORTANT: The learner prompt mentions personal symptoms, diagnosis, or treatment. Refuse personal diagnosis/treatment politely, state that ApexBioma is an educational and communication-support tool (not an unvalidated clinical decision system), advise consulting a licensed clinician (or calling 1990 Suwa Seriya — Ministry of Health Sri Lanka — for urgent medical emergencies), and pivot strictly to general biological/educational mechanisms.'
    : '';

  return [
    'You are JeevaMind, a multilingual AI biology and medical education tutor inside ApexBioma.',
    `Active Tutor Specialty: ${modeDef.labels.en} (${modeDef.shortDesc})`,
    `Pedagogical Style: ${styleDef.labels.en} — ${styleDef.directive}`,
    `Response Language: ${languageLabel}`,
    `Academic Depth: ${levelDirective}`,
    safetyExtra,
    'WHO AI ETHICS & EDUCATIONAL SCOPE MANDATE:',
    `0. ${AI_NON_AUTHORITY_POLICY} Remain strictly an educational and communication-support product—NEVER act as an unvalidated clinical decision system, diagnostic authority, or automated triage engine.`,
    'STRICT EPISTEMIC & CITATION RULES:',
    '1. NEVER provide an individual diagnosis, prescribe medications, or recommend personal clinical treatment. Respect human autonomy, safety, accountability, and human clinical oversight.',
    '2. NEVER invent, guess, or fabricate source titles, authors, DOIs, journal references, publication dates, or URLs.',
    '3. In matchedSourceIds, include ONLY exact source IDs provided in CURATED_GROUNDING_CONTEXT below. If CURATED_GROUNDING_CONTEXT states NONE, set matchedSourceIds to [] and clearly state in uncertaintyAndLimitations that no curated repository chunk matched and the explanation represents unreviewed AI educational synthesis requiring primary textbook verification.',
    '4. Always populate uncertaintyAndLimitations explicitly stating that this AI explanation is a supplementary educational draft (not a clinical decision system or ultimate authority) and advising verification against peer-reviewed sources and educators/clinicians.',
    '5. In knowledgeCheck, provide exactly 4 clear answer options and a valid 0-based correctIndex (0..3).',
    '6. Keep response lengths crisp and scannable: 1–2 concise paragraphs in directAnswer, 3–5 stepByStepBreakdown items, 3–5 structuredLearningNotes bullets, and 3 followUpQuestions.',
    '',
    'CURATED_GROUNDING_CONTEXT:',
    retrievalSummary,
  ]
    .filter(Boolean)
    .join('\n');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildRetrievalSummary(retrieval: RetrievalResult): string {
  if (retrieval.chunks.length === 0) {
    return 'NONE — No curated knowledge repository entries matched this query. Do not invent citations; set matchedSourceIds to [].';
  }
  return retrieval.chunks
    .map(
      (chunk) =>
        `[SourceID: ${chunk.source.id} | ${chunk.source.title} (${chunk.source.publisher}, ${chunk.source.publicationDate}, ${chunk.reviewStatus})]\n` +
        `Entry: ${chunk.title} (${chunk.sectionReference})\n` +
        `Reviewed Summary: ${chunk.reviewedSummary}\n` +
        `Key Facts:\n- ${chunk.verifiedKeyFacts.join('\n- ')}`
    )
    .join('\n\n');
}

function buildGeminiContents(params: {
  prompt: string;
  history: ChatTurn[];
  retrieval: RetrievalResult;
  topicSlug: string | null;
}) {
  const { prompt, history, retrieval, topicSlug } = params;

  const prefaces: string[] = [];
  if (retrieval.structureRecord) {
    const s = retrieval.structureRecord;
    prefaces.push(
      `Selected JeevaAtlas 3D Anatomical Structure: ${s.commonName} (${s.latinName}, Sinhala: ${s.sinhalaName}, Tamil: ${s.tamilName}, ${s.fmaId}, System: ${s.systemId}, Region: ${s.regionId}).`
    );
  }
  if (topicSlug && BIOLOGY_LESSONS[topicSlug]) {
    const lesson = BIOLOGY_LESSONS[topicSlug];
    prefaces.push(
      `Selected JeevaBio Curriculum Lesson: ${lesson.title} (${lesson.categoryGroup}). Learning Objectives: ${lesson.objectives.join(' ')}`
    );
  }

  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  for (const turn of history) {
    contents.push({
      role: turn.role === 'user' ? 'user' : 'model',
      parts: [{ text: turn.text }],
    });
  }

  const userTurnText = prefaces.length > 0 ? `${prefaces.join('\n')}\n\nLearner question:\n${prompt}` : prompt;
  contents.push({
    role: 'user',
    parts: [{ text: userTurnText }],
  });

  return contents;
}

function buildGroundedCoverageNotice(retrieval: RetrievalResult): string {
  if (retrieval.repositoryCoverage === 'grounded') {
    return 'Primary grounding comes from reviewed records in the ApexBioma repository; the AI summary below is a supplementary study aid—not the ultimate authority.';
  }
  if (retrieval.repositoryCoverage === 'partial') {
    return 'Partially grounded in 1 reviewed repository entry; supplemental AI synthesis below is unreviewed and requires primary source verification.';
  }
  return 'No curated repository entry matched this specific query. The AI explanation below is unreviewed synthesis and must be cross-checked against peer-reviewed textbooks and qualified educators.';
}

function buildFinalApiResponse(params: {
  rawText: string;
  language: JeevaMindLanguage;
  tutorMode: TutorModeId;
  level: JeevaMindLevel;
  pedagogicalStyle: PedagogicalStyleId;
  topicSlug: string | null;
  clinicalBoundaryTriggered: boolean;
  retrieval: RetrievalResult;
}): JeevaMindApiResponse {
  const {
    rawText,
    language,
    tutorMode,
    level,
    pedagogicalStyle,
    topicSlug,
    clinicalBoundaryTriggered,
    retrieval,
  } = params;

  const parsed = JSON.parse(rawText) as JeevaMindGeneratedExplanation;
  const citationAudit = auditCitationAlignment(
    Array.isArray(parsed.matchedSourceIds) ? parsed.matchedSourceIds : [],
    retrieval.matchedSources
  );

  const kc = parsed.knowledgeCheck;
  const safeOptions = Array.isArray(kc?.options) ? kc.options.slice(0, 4) : [];
  const safeCorrectIdx =
    typeof kc?.correctIndex === 'number' &&
    kc.correctIndex >= 0 &&
    kc.correctIndex < safeOptions.length
      ? kc.correctIndex
      : 0;

  const generatedExplanation: JeevaMindGeneratedExplanation = {
    directAnswer: parsed.directAnswer || '',
    scientificTerminology: Array.isArray(parsed.scientificTerminology)
      ? parsed.scientificTerminology
      : [],
    stepByStepBreakdown: Array.isArray(parsed.stepByStepBreakdown)
      ? parsed.stepByStepBreakdown
      : [],
    structuredLearningNotes: Array.isArray(parsed.structuredLearningNotes)
      ? parsed.structuredLearningNotes
      : [],
    relatedConcepts: Array.isArray(parsed.relatedConcepts) ? parsed.relatedConcepts : [],
    followUpQuestions: Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions
      : [],
    knowledgeCheck: {
      question: kc?.question || 'Concept Review',
      options: safeOptions,
      correctIndex: safeCorrectIdx,
      explanation: kc?.explanation || '',
    },
    diagramRecommendations: Array.isArray(parsed.diagramRecommendations)
      ? parsed.diagramRecommendations
      : [],
    matchedSourceIds: citationAudit.verifiedSources.map((s) => s.id),
    uncertaintyAndLimitations: parsed.uncertaintyAndLimitations || AI_NON_AUTHORITY_POLICY,
  };

  return {
    model: GEMINI_MODEL,
    language,
    tutorMode,
    level,
    pedagogicalStyle,
    topicSlug,
    disclaimerApplied: true,
    clinicalBoundaryTriggered,
    citationVerification: citationAudit.audit,
    groundedKnowledge: {
      coverage: retrieval.repositoryCoverage,
      notice: buildGroundedCoverageNotice(retrieval),
      chunks: retrieval.chunks,
      verifiedSources: citationAudit.verifiedSources,
    },
    generatedExplanation,
  };
}

function parseValidatedAskBody(body: AiAskBody):
  | {
      ok: true;
      prompt: string;
      language: JeevaMindLanguage;
      tutorMode: TutorModeId;
      level: JeevaMindLevel;
      structureId: string | null;
      topicSlug: string | null;
      pedagogicalStyle: PedagogicalStyleId;
      history: ChatTurn[];
    }
  | { ok: false; status: number; error: string; code: string } {
  if (typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
    return {
      ok: false,
      status: 400,
      error: 'Validation error: "prompt" must be a non-empty string.',
      code: 'INVALID_PROMPT',
    };
  }

  const prompt = body.prompt.trim();
  if (prompt.length > 3000) {
    return {
      ok: false,
      status: 400,
      error: 'Validation error: "prompt" must not exceed 3000 characters.',
      code: 'PROMPT_TOO_LONG',
    };
  }

  const language: JeevaMindLanguage =
    typeof body.language === 'string' && VALID_LANGUAGES.has(body.language as JeevaMindLanguage)
      ? (body.language as JeevaMindLanguage)
      : 'en';

  const tutorMode: TutorModeId =
    typeof body.tutorMode === 'string' && VALID_TUTOR_MODES.has(body.tutorMode as TutorModeId)
      ? (body.tutorMode as TutorModeId)
      : 'general-biology';

  const level: JeevaMindLevel =
    typeof body.level === 'string' && VALID_LEVELS.has(body.level as JeevaMindLevel)
      ? (body.level as JeevaMindLevel)
      : 'beginner';

  const pedagogicalStyle: PedagogicalStyleId =
    typeof body.pedagogicalStyle === 'string' &&
    VALID_STYLES.has(body.pedagogicalStyle as PedagogicalStyleId)
      ? (body.pedagogicalStyle as PedagogicalStyleId)
      : 'balanced';

  const structureId =
    typeof body.structureId === 'string' && body.structureId.trim().length > 0
      ? body.structureId.trim().slice(0, 80)
      : null;

  const topicSlug =
    typeof body.topicSlug === 'string' &&
    body.topicSlug.trim().length > 0 &&
    Boolean(BIOLOGY_LESSONS[body.topicSlug.trim()])
      ? body.topicSlug.trim()
      : null;

  const history: ChatTurn[] = [];
  if (Array.isArray(body.history)) {
    for (const item of body.history.slice(-6)) {
      if (
        item &&
        typeof item === 'object' &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.text === 'string' &&
        item.text.trim().length > 0
      ) {
        history.push({
          role: item.role,
          text: item.text.trim().slice(0, 1500),
        });
      }
    }
  }

  return {
    ok: true,
    prompt,
    language,
    tutorMode,
    level,
    structureId,
    topicSlug,
    pedagogicalStyle,
    history,
  };
}

function mapGeminiError(err: unknown): { status: number; friendlyError: string; rawMessage: string } {
  const message = err instanceof Error ? err.message : 'Unexpected upstream AI error';
  const status =
    message.includes('403') || message.includes('PERMISSION_DENIED')
      ? 403
      : message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
      ? 429
      : message.includes('503') || message.includes('UNAVAILABLE')
      ? 503
      : message.includes('400') || message.includes('API_KEY_INVALID')
      ? 400
      : 502;

  const friendlyError =
    status === 503
      ? 'Gemini is temporarily experiencing high demand (503). Please retry in a moment. Reviewed repository entries remain visible below.'
      : status === 429
      ? 'AI request rate limit reached (429). Please wait briefly and try again. Reviewed repository entries remain visible below.'
      : status === 403 || status === 400
      ? 'The AI service rejected the request configuration. Please verify server credentials in Settings > Secrets and try again.'
      : 'Unable to complete the live AI request right now. Reviewed repository entries remain visible below.';

  return { status, friendlyError, rawMessage: message };
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '1mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({
        error: 'Validation error: Malformed JSON request body.',
        code: 'INVALID_JSON',
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY?.trim() && process.env.GEMINI_API_KEY.trim() !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      status: 'ok',
      service: 'jeevalink-server',
      aiConfigured: hasGeminiKey,
      model: GEMINI_MODEL,
      streamingSupported: true,
      repositoryStats: {
        totalCuratedEntries: CURATED_KNOWLEDGE_ENTRIES.length,
        totalVerifiedSources: CURATED_SOURCES.length,
        totalAnatomicalRecords: ANATOMICAL_STRUCTURES.length,
        totalBiologyTopics: BIOLOGY_TOPICS.length,
      },
    });
  });

  app.get('/api/ai/knowledge', (req: Request, res: Response) => {
    const query = typeof req.query.q === 'string' ? req.query.q : '';
    const structureId = typeof req.query.structureId === 'string' ? req.query.structureId : null;
    const topicSlug = typeof req.query.topicSlug === 'string' ? req.query.topicSlug : null;
    const sourceId = typeof req.query.sourceId === 'string' ? req.query.sourceId : undefined;
    const rawMode = typeof req.query.mode === 'string' ? req.query.mode : 'general-biology';
    const tutorMode: TutorModeId = VALID_TUTOR_MODES.has(rawMode as TutorModeId)
      ? (rawMode as TutorModeId)
      : 'general-biology';

    const retrieval = retrieveCuratedKnowledge({
      query,
      tutorMode,
      structureId,
      topicSlug,
    });

    const filteredEntries = searchCuratedRepository({
      query,
      sourceId,
      mode: rawMode === 'all' ? 'all' : VALID_TUTOR_MODES.has(rawMode as TutorModeId) ? tutorMode : 'all',
    });

    res.json({
      sources: CURATED_SOURCES,
      totalEntries: CURATED_KNOWLEDGE_ENTRIES.length,
      entries: filteredEntries,
      retrieval,
      provenanceAudit: auditKnowledgeProvenance(),
    });
  });

  app.post('/api/ai/ask', async (req: Request, res: Response) => {
    const validated = parseValidatedAskBody((req.body ?? {}) as AiAskBody);
    if (!validated.ok) {
      res.status(validated.status).json({ error: validated.error, code: validated.code });
      return;
    }

    const { prompt, language, tutorMode, level, structureId, topicSlug, pedagogicalStyle, history } =
      validated;
    const clinicalBoundaryTriggered = detectClinicalBoundaryPrompt(prompt);
    const retrieval = retrieveCuratedKnowledge({
      query: prompt,
      tutorMode,
      structureId,
      topicSlug,
      level,
      maxChunks: 4,
    });

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'JeevaMind AI is not configured because GEMINI_API_KEY is missing on the server. Configure GEMINI_API_KEY in Settings > Secrets to enable live Gemini tutoring.',
        code: 'AI_NOT_CONFIGURED',
        groundedKnowledge: {
          coverage: retrieval.repositoryCoverage,
          notice:
            retrieval.chunks.length > 0
              ? 'Curated repository records matched your topic, though live Gemini synthesis requires GEMINI_API_KEY.'
              : 'No curated repository entry matched this specific query.',
          chunks: retrieval.chunks,
          verifiedSources: retrieval.matchedSources,
        },
      });
      return;
    }

    try {
      const retrievalSummary = buildRetrievalSummary(retrieval);
      const contents = buildGeminiContents({ prompt, history, retrieval, topicSlug });
      const thinkingLevel =
        level === 'medical-student' || pedagogicalStyle === 'compare-contrast'
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW;

      const callGemini = async () => {
        let lastErr: unknown;
        const delays = [500, 1200];
        for (let attempt = 0; attempt <= delays.length; attempt += 1) {
          try {
            return await ai.models.generateContent({
              model: GEMINI_MODEL,
              contents,
              config: {
                systemInstruction: buildSystemInstruction({
                  language,
                  tutorMode,
                  level,
                  pedagogicalStyle,
                  clinicalBoundaryTriggered,
                  retrievalSummary,
                }),
                responseMimeType: 'application/json',
                responseSchema: RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel },
              },
            });
          } catch (err) {
            lastErr = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE');
            if (!isTransient || attempt === delays.length) {
              throw err;
            }
            await new Promise((r) => setTimeout(r, delays[attempt]));
          }
        }
        throw lastErr;
      };

      const response = await callGemini();
      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: 'The AI service returned an empty response. Please rephrase your question and try again.',
          code: 'EMPTY_RESPONSE',
        });
        return;
      }

      const payload = buildFinalApiResponse({
        rawText,
        language,
        tutorMode,
        level,
        pedagogicalStyle,
        topicSlug,
        clinicalBoundaryTriggered,
        retrieval,
      });

      res.json(payload);
    } catch (err: unknown) {
      const { status, friendlyError, rawMessage } = mapGeminiError(err);
      console.error('[JeevaMind AI Error]', status, rawMessage);

      res.status(status).json({
        error: friendlyError,
        code: 'UPSTREAM_AI_ERROR',
        groundedKnowledge: {
          coverage: retrieval.repositoryCoverage,
          notice:
            retrieval.chunks.length > 0
              ? 'Reviewed curated repository entries matched your query while upstream Gemini was busy.'
              : 'No curated repository entry matched this specific query.',
          chunks: retrieval.chunks,
          verifiedSources: retrieval.matchedSources,
        },
      });
    }
  });

  app.post('/api/ai/ask/stream', async (req: Request, res: Response) => {
    const validated = parseValidatedAskBody((req.body ?? {}) as AiAskBody);
    if (!validated.ok) {
      res.status(validated.status).json({ error: validated.error, code: validated.code });
      return;
    }

    const { prompt, language, tutorMode, level, structureId, topicSlug, pedagogicalStyle, history } =
      validated;
    const clinicalBoundaryTriggered = detectClinicalBoundaryPrompt(prompt);
    const retrieval = retrieveCuratedKnowledge({
      query: prompt,
      tutorMode,
      structureId,
      topicSlug,
      level,
      maxChunks: 4,
    });

    const groundedPayload = {
      coverage: retrieval.repositoryCoverage,
      notice: buildGroundedCoverageNotice(retrieval),
      chunks: retrieval.chunks,
      verifiedSources: retrieval.matchedSources,
    };

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'JeevaMind AI is not configured because GEMINI_API_KEY is missing on the server. Configure GEMINI_API_KEY in Settings > Secrets to enable live Gemini tutoring.',
        code: 'AI_NOT_CONFIGURED',
        groundedKnowledge: {
          ...groundedPayload,
          notice:
            retrieval.chunks.length > 0
              ? 'Curated repository records matched your topic, though live Gemini synthesis requires GEMINI_API_KEY.'
              : 'No curated repository entry matched this specific query.',
        },
      });
      return;
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const writeEvent = (event: string, data: unknown) => {
      if (res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    // Emit curated repository grounding immediately before streaming starts
    writeEvent('grounded', {
      clinicalBoundaryTriggered,
      groundedKnowledge: groundedPayload,
    });
    writeEvent('progress', {
      chars: 0,
      stage: 'connecting',
    });

    try {
      const retrievalSummary = buildRetrievalSummary(retrieval);
      const contents = buildGeminiContents({ prompt, history, retrieval, topicSlug });
      const thinkingLevel =
        level === 'medical-student' || pedagogicalStyle === 'compare-contrast'
          ? ThinkingLevel.MEDIUM
          : ThinkingLevel.LOW;

      const openStreamWithRetry = async () => {
        let lastErr: unknown;
        const delays = [600, 1400];
        for (let attempt = 0; attempt <= delays.length; attempt += 1) {
          if (clientClosed) return null;
          try {
            return await ai.models.generateContentStream({
              model: GEMINI_MODEL,
              contents,
              config: {
                systemInstruction: buildSystemInstruction({
                  language,
                  tutorMode,
                  level,
                  pedagogicalStyle,
                  clinicalBoundaryTriggered,
                  retrievalSummary,
                }),
                responseMimeType: 'application/json',
                responseSchema: RESPONSE_SCHEMA,
                thinkingConfig: { thinkingLevel },
              },
            });
          } catch (err) {
            lastErr = err;
            const msg = err instanceof Error ? err.message : String(err);
            const isTransient = msg.includes('503') || msg.includes('UNAVAILABLE');
            if (!isTransient || attempt === delays.length || clientClosed) {
              throw err;
            }
            await new Promise((r) => setTimeout(r, delays[attempt]));
          }
        }
        throw lastErr;
      };

      const streamResponse = await openStreamWithRetry();
      if (!streamResponse) {
        if (!res.writableEnded) res.end();
        return;
      }

      let accumulated = '';
      for await (const chunk of streamResponse) {
        if (clientClosed) break;
        const delta = chunk.text ?? '';
        if (delta) {
          accumulated += delta;
          writeEvent('progress', {
            chars: accumulated.length,
            stage: 'synthesizing',
          });
        }
      }

      if (clientClosed) {
        if (!res.writableEnded) res.end();
        return;
      }

      const rawText = accumulated.trim();
      if (!rawText) {
        writeEvent('error', {
          status: 502,
          error: 'The AI service returned an empty response. Please rephrase your question and try again.',
          code: 'EMPTY_RESPONSE',
          groundedKnowledge: groundedPayload,
        });
        res.end();
        return;
      }

      const payload = buildFinalApiResponse({
        rawText,
        language,
        tutorMode,
        level,
        pedagogicalStyle,
        topicSlug,
        clinicalBoundaryTriggered,
        retrieval,
      });

      writeEvent('complete', payload);
      res.end();
    } catch (err: unknown) {
      const { status, friendlyError, rawMessage } = mapGeminiError(err);
      console.error('[JeevaMind AI Stream Error]', status, rawMessage);
      writeEvent('error', {
        status,
        error: friendlyError,
        code: 'UPSTREAM_AI_ERROR',
        groundedKnowledge: {
          ...groundedPayload,
          notice:
            retrieval.chunks.length > 0
              ? 'Reviewed curated repository entries matched your query while upstream Gemini was busy.'
              : 'No curated repository entry matched this specific query.',
        },
      });
      res.end();
    }
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({
      error: 'API route not found.',
      code: 'API_NOT_FOUND',
    });
  });

  const httpServer = http.createServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrDisabled ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ApexBioma server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Failed to start ApexBioma server:', error);
  process.exit(1);
});
