import type { LanguageCode } from '../i18n/types';
import type {
  CuratedKnowledgeEntry,
  CuratedSourceRecord,
  TutorModeId,
} from '../data/knowledgeRepository';
import type {
  JeevaMindApiResponse,
  JeevaMindLevel,
  KnowledgeProvenanceAuditSummary,
  PedagogicalStyleId,
  RetrievalResult,
} from '../utils/knowledgeRetrieval';

export interface AiTurn {
  role: 'user' | 'assistant';
  text: string;
  response?: JeevaMindApiResponse;
}

export interface AskJeevaMindParams {
  prompt: string;
  language: LanguageCode;
  tutorMode: TutorModeId;
  level: JeevaMindLevel;
  structureId?: string | null;
  topicSlug?: string | null;
  pedagogicalStyle?: PedagogicalStyleId;
  history: Array<{ role: 'user' | 'assistant'; text: string }>;
}

export class AiServiceError extends Error {
  code?: string;
  groundedKnowledge?: JeevaMindApiResponse['groundedKnowledge'];

  constructor(
    message: string,
    code?: string,
    groundedKnowledge?: JeevaMindApiResponse['groundedKnowledge']
  ) {
    super(message);
    this.name = 'AiServiceError';
    this.code = code;
    this.groundedKnowledge = groundedKnowledge;
  }
}

export async function askJeevaMind(params: AskJeevaMindParams): Promise<JeevaMindApiResponse> {
  const response = await fetch('/api/ai/ask', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const data = (await response.json()) as Partial<JeevaMindApiResponse> & {
    error?: string;
    code?: string;
  };

  if (!response.ok) {
    throw new AiServiceError(
      data.error || `Request failed with status ${response.status}`,
      data.code,
      data.groundedKnowledge
    );
  }

  if (!data.generatedExplanation) {
    throw new AiServiceError('Incomplete structured response received from JeevaMind server.');
  }

  return data as JeevaMindApiResponse;
}

export async function askJeevaMindStream(
  params: AskJeevaMindParams,
  callbacks?: {
    signal?: AbortSignal;
    onGrounded?: (payload: {
      clinicalBoundaryTriggered: boolean;
      groundedKnowledge: JeevaMindApiResponse['groundedKnowledge'];
    }) => void;
    onProgress?: (progress: { chars: number; stage: string }) => void;
  }
): Promise<JeevaMindApiResponse> {
  const response = await fetch('/api/ai/ask/stream', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    signal: callbacks?.signal,
    body: JSON.stringify(params),
  });

  const contentType = response.headers.get('content-type') || '';

  if (!response.ok || !contentType.includes('text/event-stream') || !response.body) {
    let data: Partial<JeevaMindApiResponse> & { error?: string; code?: string } = {};
    try {
      data = (await response.json()) as typeof data;
    } catch {
      // Non-JSON response
    }
    if (!response.ok) {
      throw new AiServiceError(
        data.error || `Request failed with status ${response.status}`,
        data.code,
        data.groundedKnowledge
      );
    }
    if (data.generatedExplanation) {
      return data as JeevaMindApiResponse;
    }
    return askJeevaMind(params);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalResponse: JeevaMindApiResponse | null = null;
  let streamError: AiServiceError | null = null;

  const processBlock = (rawBlock: string) => {
    const lines = rawBlock.split('\n');
    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) return;
    const rawData = dataLines.join('\n');
    try {
      const parsed = JSON.parse(rawData);
      if (eventName === 'grounded') {
        callbacks?.onGrounded?.(parsed);
      } else if (eventName === 'progress') {
        callbacks?.onProgress?.(parsed);
      } else if (eventName === 'complete') {
        finalResponse = parsed as JeevaMindApiResponse;
      } else if (eventName === 'error') {
        streamError = new AiServiceError(
          parsed.error || 'Upstream Gemini streaming error.',
          parsed.code,
          parsed.groundedKnowledge
        );
      }
    } catch {
      // Ignore partial JSON frame
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let separatorIndex = buffer.indexOf('\n\n');
    while (separatorIndex !== -1) {
      const block = buffer.slice(0, separatorIndex).trim();
      buffer = buffer.slice(separatorIndex + 2);
      if (block) {
        processBlock(block);
      }
      separatorIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    processBlock(buffer.trim());
  }

  if (streamError) {
    throw streamError;
  }

  if (!finalResponse) {
    throw new AiServiceError('Stream ended before a complete structured explanation was received.');
  }

  return finalResponse;
}

export async function fetchCuratedKnowledgeLookup(params: {
  query?: string;
  tutorMode?: TutorModeId | 'all';
  structureId?: string | null;
  topicSlug?: string | null;
  sourceId?: string;
}): Promise<{
  totalEntries: number;
  sources: CuratedSourceRecord[];
  entries: Array<CuratedKnowledgeEntry & { source: CuratedSourceRecord }>;
  retrieval: RetrievalResult;
  provenanceAudit: KnowledgeProvenanceAuditSummary;
}> {
  const search = new URLSearchParams();
  if (params.query) search.set('q', params.query);
  if (params.tutorMode) search.set('mode', params.tutorMode);
  if (params.structureId) search.set('structureId', params.structureId);
  if (params.topicSlug) search.set('topicSlug', params.topicSlug);
  if (params.sourceId) search.set('sourceId', params.sourceId);

  const response = await fetch(`/api/ai/knowledge?${search.toString()}`);
  if (!response.ok) {
    throw new Error('Unable to load curated repository lookup.');
  }
  return (await response.json()) as {
    totalEntries: number;
    sources: CuratedSourceRecord[];
    entries: Array<CuratedKnowledgeEntry & { source: CuratedSourceRecord }>;
    retrieval: RetrievalResult;
    provenanceAudit: KnowledgeProvenanceAuditSummary;
  };
}

export async function checkAiHealth(): Promise<{
  aiConfigured: boolean;
  model?: string;
  streamingSupported?: boolean;
}> {
  try {
    const response = await fetch('/api/health');
    if (!response.ok) return { aiConfigured: false };
    const data = (await response.json()) as {
      aiConfigured?: boolean;
      model?: string;
      streamingSupported?: boolean;
    };
    return {
      aiConfigured: Boolean(data.aiConfigured),
      model: data.model,
      streamingSupported: Boolean(data.streamingSupported),
    };
  } catch {
    return { aiConfigured: false };
  }
}
