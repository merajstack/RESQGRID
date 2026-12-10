/** Client-side LLM service wrapper calling /api/gemini. */

export type GeminiTask = 'parse_request' | 'explain_decision' | 'translate_message' | 'sitrep';

export interface LLMResponse<T = any> {
  success: boolean;
  data: T;
  source: 'gemini' | 'fallback';
  error?: string;
}

/** Call server-side /api/gemini endpoint with specified task and payload. */
export async function callGeminiService<T = any>(task: GeminiTask, payload: Record<string, any>): Promise<LLMResponse<T>> {
  try {
    const res = await fetch('/api/gemini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task, payload }),
    });

    if (!res.ok) {
      throw new Error(`Server returned status ${res.status}`);
    }

    const json = await res.json();
    return {
      success: json.success ?? true,
      data: json.data,
      source: json.source ?? 'fallback',
      error: json.error,
    };
  } catch (err: any) {
    console.warn('Gemini client wrapper fallback triggered due to network error:', err);
    return {
      success: false,
      data: {} as T,
      source: 'fallback',
      error: err?.message || 'Network error',
    };
  }
}
