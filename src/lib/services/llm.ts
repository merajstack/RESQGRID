/** Client-side LLM service wrapper calling /api/gemini with telemetry tracking. */

import { GeminiApiResponse, GeminiTask } from '../apiContract';
import { recordServiceCall } from './telemetry';

export type { GeminiTask, GeminiApiResponse as LLMResponse };

/** Call server-side /api/gemini endpoint with specified task and payload. */
export async function callGeminiService<T = unknown>(
  task: GeminiTask,
  payload: Record<string, unknown>
): Promise<GeminiApiResponse<T>> {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, payload }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const json = (await res.json()) as Partial<GeminiApiResponse<T>>;
    const source = json.source ?? 'fallback';
    const latencyMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - start;
    recordServiceCall('gemini', {
      mode: source === 'gemini' ? 'live' : 'fallback',
      cached: false,
      latencyMs,
    });

    return {
      success: json.success ?? true,
      data: (json.data ?? {}) as T,
      source,
      ...(json.error !== undefined ? { error: json.error } : {}),
    };
  } catch (err: unknown) {
    const latencyMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - start;
    recordServiceCall('gemini', { mode: 'fallback', cached: false, latencyMs });
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      success: false,
      data: {} as T,
      source: 'fallback',
      error: message,
    };
  }
}
