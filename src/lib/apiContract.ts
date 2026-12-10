/** Shared API request/response contracts between /api serverless functions and src client. */

import { Priority, SupplyType } from './types';

export type GeminiTask =
  'parse_request' | 'explain_decision' | 'translate_message' | 'sitrep' | 'swarm_briefing';

export type ServiceSource = 'gemini' | 'fallback';

export interface ParsedRequestData {
  people: number;
  supplyType: SupplyType;
  locationText: string;
  urgency: Priority;
}

export interface SwarmBriefingData {
  headline: string;
  keyRisks: string[];
  recommendedAction: string;
}

export interface GeminiRequestBody {
  task: GeminiTask;
  payload: Record<string, unknown>;
}

export interface GeminiApiResponse<T = unknown> {
  success: boolean;
  data: T;
  source: ServiceSource;
  error?: string;
}
