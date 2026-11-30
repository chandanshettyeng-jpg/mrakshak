import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import fs from 'fs';
import path from 'path';

export const STAGE1_MODELS = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
export const STAGE2_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

export function resolveApiKey(): string {
  if (cachedApiKey) {
    return cachedApiKey;
  }

  // 1. Check process.env first
  const envKey = process.env.GEMINI_API_KEY;
  if (envKey && envKey.trim() !== '' && envKey !== 'MY_GEMINI_API_KEY') {
    cachedApiKey = envKey.trim().replace(/^["']|["']$/g, '');
    return cachedApiKey;
  }

  // 2. Direct read from .env.local or .env in case dev server didn't load it
  try {
    const cwd = process.cwd();
    const envCandidates = ['.env.local', '.env'];
    for (const file of envCandidates) {
      const fullPath = path.join(cwd, file);
      if (fs.existsSync(fullPath)) {
        const text = fs.readFileSync(fullPath, 'utf8');
        const match = text.match(/^\s*GEMINI_API_KEY\s*=\s*(.+)$/m);
        if (match && match[1]) {
          const val = match[1].trim().replace(/^["']|["']$/g, '');
          if (val && val !== 'MY_GEMINI_API_KEY') {
            cachedApiKey = val;
            return cachedApiKey;
          }
        }
      }
    }
  } catch (err) {
    console.error('Error reading env files for GEMINI_API_KEY:', err);
  }

  throw new Error(
    'GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets or in the .env file.'
  );
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = resolveApiKey();
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedClient;
}

export interface FallbackOptions {
  contents: unknown;
  config?: any;
}

function isHighDemandError(msg: string): boolean {
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('high-demand') ||
    msg.includes('overloaded')
  );
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    isHighDemandError(msg) ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('Quota exceeded') ||
    msg.includes('quota') ||
    msg.includes('NOT_FOUND') ||
    msg.includes('404')
  );
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Executes generateContent with automatic retry and model fallback.
 * If any model encounters 503 (high demand) or 429 (quota), it automatically falls back
 * in order to the next model in the chain before showing an error.
 */
export async function generateContentWithFallback(
  ai: GoogleGenAI,
  options: FallbackOptions,
  models: string[] = STAGE2_MODELS
) {
  let lastError: unknown = null;

  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    const isLastModel = i === models.length - 1;

    // Tailor thinking config per model capabilities
    const modelConfig = options.config ? { ...options.config } : {};
    if (modelConfig.thinkingConfig) {
      if (model.includes('3.1-flash-lite')) {
        modelConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.MINIMAL };
      } else if (model.includes('3.5-flash-lite') || model.includes('3.8-flash')) {
        modelConfig.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
      }
    }

    try {
      const response = await ai.models.generateContent({
        model,
        contents: options.contents as any,
        config: modelConfig,
      });
      return { response, modelUsed: model };
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);

      console.warn(
        `[Mrakshak AI] Model "${model}" failed: ${errMsg.slice(0, 120)}`
      );

      // On 503 high-demand, immediately fall back to the next model without waiting!
      if (isHighDemandError(errMsg) && !isLastModel) {
        console.warn(
          `[Mrakshak AI] High demand (503) on "${model}". Instantly falling back to: ${models[i + 1]}`
        );
        continue;
      }

      // If retryable (e.g. 429 quota or temporary blip), try 2nd attempt after short backoff or advance
      if (isRetryableError(err) && !isLastModel) {
        console.warn(
          `[Mrakshak AI] Rate limit/Error encountered on "${model}". Falling back to: ${models[i + 1]}`
        );
        await delay(200);
        continue;
      }

      if (!isLastModel) {
        continue;
      }
    }
  }

  throw lastError;
}

export function extractGeminiErrorMessage(err: unknown): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return { status: 500, message: raw };
  }
  if (
    raw.includes('403') ||
    raw.includes('PERMISSION_DENIED') ||
    raw.includes('API_KEY_INVALID')
  ) {
    return {
      status: 403,
      message:
        'Gemini API key was rejected or invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Gemini API quota exceeded across models. Please wait a moment and try again, or check your quota in Settings > Secrets.',
    };
  }
  if (
    raw.includes('503') ||
    raw.includes('UNAVAILABLE') ||
    raw.includes('high demand') ||
    raw.includes('high-demand')
  ) {
    return {
      status: 503,
      message:
        'Gemini models are experiencing high demand right now. Please try again in a few moments.',
    };
  }
  if (raw.includes('404') || raw.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'Requested Gemini model was not found or is unavailable.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to reach Gemini threat analysis service.',
  };
}
