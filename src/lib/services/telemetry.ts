/** Live telemetry tracker for Google Maps & Gemini API services (calls, cache hits, latency, mode). */

export type GoogleServiceId = 'gemini' | 'directions' | 'elevation' | 'geocoder' | 'distanceMatrix';

export type ServiceMode = 'idle' | 'live' | 'fallback';

export interface ServiceMetrics {
  id: GoogleServiceId;
  label: string;
  mode: ServiceMode;
  calls: number;
  cacheHits: number;
  fallbacks: number;
  lastLatencyMs: number;
  avgLatencyMs: number;
}

const INITIAL_METRICS: Record<GoogleServiceId, ServiceMetrics> = {
  gemini: {
    id: 'gemini',
    label: 'Gemini AI Proxy',
    mode: 'idle',
    calls: 0,
    cacheHits: 0,
    fallbacks: 0,
    lastLatencyMs: 0,
    avgLatencyMs: 0,
  },
  directions: {
    id: 'directions',
    label: 'Directions API',
    mode: 'idle',
    calls: 0,
    cacheHits: 0,
    fallbacks: 0,
    lastLatencyMs: 0,
    avgLatencyMs: 0,
  },
  elevation: {
    id: 'elevation',
    label: 'Elevation API',
    mode: 'idle',
    calls: 0,
    cacheHits: 0,
    fallbacks: 0,
    lastLatencyMs: 0,
    avgLatencyMs: 0,
  },
  geocoder: {
    id: 'geocoder',
    label: 'Geocoder API',
    mode: 'idle',
    calls: 0,
    cacheHits: 0,
    fallbacks: 0,
    lastLatencyMs: 0,
    avgLatencyMs: 0,
  },
  distanceMatrix: {
    id: 'distanceMatrix',
    label: 'Distance Matrix API',
    mode: 'idle',
    calls: 0,
    cacheHits: 0,
    fallbacks: 0,
    lastLatencyMs: 0,
    avgLatencyMs: 0,
  },
};

const metricsState: Record<GoogleServiceId, ServiceMetrics> = structuredClone(INITIAL_METRICS);
const listeners = new Set<() => void>();

/** Record a service invocation outcome for live status reporting. */
export function recordServiceCall(
  id: GoogleServiceId,
  opts: { mode: 'live' | 'fallback'; cached: boolean; latencyMs: number }
): void {
  const prev = metricsState[id];
  const nextCalls = prev.calls + 1;
  const totalLatency = prev.avgLatencyMs * prev.calls + opts.latencyMs;
  metricsState[id] = {
    ...prev,
    mode: opts.mode,
    calls: nextCalls,
    cacheHits: prev.cacheHits + (opts.cached ? 1 : 0),
    fallbacks: prev.fallbacks + (opts.mode === 'fallback' ? 1 : 0),
    lastLatencyMs: Math.round(opts.latencyMs),
    avgLatencyMs: Math.round(totalLatency / nextCalls),
  };
  listeners.forEach((cb) => cb());
}

/** Return a snapshot of all Google service metrics. */
export function getServiceTelemetry(): ServiceMetrics[] {
  return Object.values(metricsState);
}

/** Subscribe to telemetry updates; returns an unsubscribe function. */
export function subscribeServiceTelemetry(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
