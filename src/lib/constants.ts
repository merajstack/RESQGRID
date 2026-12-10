/** Centralized domain constants, thresholds, and configuration defaults for Relief Swarm. */

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';
export const GEMINI_TIMEOUT_MS = 8000;
export const GEMINI_MAX_INPUT_CHARS = 1000;

export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 30;
export const BODY_SIZE_LIMIT = '10kb';

export const HIGH_RISK_AUDIT_THRESHOLD = 0.65;
export const CRITICAL_RIVER_LEVEL_M = 53.0;
export const WARNING_RIVER_LEVEL_M = 48.0;

export const STORAGE_KEY = 'relief_swarm_state_v1';
export const DEFAULT_SCENARIO_SEED = 2026;
export const EVENT_LOG_MAX_DISPLAY = 50;

export const GODAVARI_MAP_CENTER = { lat: 17.655, lng: 80.89 } as const;
export const DEFAULT_MAP_ZOOM = 11;

export const SIMULATION_TICK_MS_BASE = 2000;
