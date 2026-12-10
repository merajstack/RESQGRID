/** Problem Statement Alignment & Google Services integration test suite. */

import fs from 'fs';
import path from 'path';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  PROBLEM_STATEMENT_CORE_CLAUSES,
  PROBLEM_STATEMENT_CHALLENGES,
} from '../src/lib/problemStatement';
import {
  GoogleElevationProvider,
  GoogleGeocoderProvider,
  GoogleDistanceMatrixProvider,
} from '../src/lib/services/googleMapsServices';
import { processGeminiRequest } from '../src/lib/server/geminiProxy';

const ROOT = process.cwd();

describe('continuously monitor weather conditions and vehicle locations', () => {
  it('maps clause-1 to existing implementation and test files', () => {
    const entry = PROBLEM_STATEMENT_CORE_CLAUSES.find(
      (c) => c.id === 'clause-1-continuous-monitoring'
    );
    expect(entry).toBeDefined();
    expect(fs.existsSync(path.resolve(ROOT, entry!.file))).toBe(true);
    expect(fs.existsSync(path.resolve(ROOT, entry!.testFile))).toBe(true);
  });
});

describe('identify available supplies from regional suppliers', () => {
  it('maps clause-2 to existing implementation and test files', () => {
    const entry = PROBLEM_STATEMENT_CORE_CLAUSES.find(
      (c) => c.id === 'clause-2-regional-suppliers'
    );
    expect(entry).toBeDefined();
    expect(fs.existsSync(path.resolve(ROOT, entry!.file))).toBe(true);
    expect(fs.existsSync(path.resolve(ROOT, entry!.testFile))).toBe(true);
  });
});

describe('determine safe delivery routes around affected areas', () => {
  it('maps clause-3 to existing implementation and test files', () => {
    const entry = PROBLEM_STATEMENT_CORE_CLAUSES.find((c) => c.id === 'clause-3-safe-routes');
    expect(entry).toBeDefined();
    expect(fs.existsSync(path.resolve(ROOT, entry!.file))).toBe(true);
    expect(fs.existsSync(path.resolve(ROOT, entry!.testFile))).toBe(true);
  });
});

describe('autonomously coordinate relief orders and deliveries', () => {
  it('maps clause-4 to existing implementation and test files', () => {
    const entry = PROBLEM_STATEMENT_CORE_CLAUSES.find(
      (c) => c.id === 'clause-4-autonomous-coordination'
    );
    expect(entry).toBeDefined();
    expect(fs.existsSync(path.resolve(ROOT, entry!.file))).toBe(true);
    expect(fs.existsSync(path.resolve(ROOT, entry!.testFile))).toBe(true);
  });
});

describe('a collaborative network of specialised AI agents', () => {
  it('maps clause-5 and all 4 challenges to existing implementation and test files', () => {
    const entry = PROBLEM_STATEMENT_CORE_CLAUSES.find(
      (c) => c.id === 'clause-5-specialised-agents'
    );
    expect(entry).toBeDefined();
    expect(fs.existsSync(path.resolve(ROOT, entry!.file))).toBe(true);
    expect(fs.existsSync(path.resolve(ROOT, entry!.testFile))).toBe(true);

    for (const ch of PROBLEM_STATEMENT_CHALLENGES) {
      expect(fs.existsSync(path.resolve(ROOT, ch.file))).toBe(true);
      expect(fs.existsSync(path.resolve(ROOT, ch.testFile))).toBe(true);
    }
  });
});

describe('Google Maps & Gemini Services (mocked, zero network)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as Record<string, unknown>)['window'];
  });

  it('Elevation, Geocoder, and DistanceMatrix fall back cleanly when google.maps is absent', async () => {
    const elev = await new GoogleElevationProvider().getElevation({ lat: 17.66, lng: 80.89 });
    expect(elev.source).toBe('fallback');
    expect(typeof elev.elevationMeters).toBe('number');

    const geo = await new GoogleGeocoderProvider().geocodeLocation('Sarapaka camp');
    expect(geo.source).toBe('fallback');
    expect(geo.coordinates.lat).toBeCloseTo(17.6432, 3);

    const eta = await new GoogleDistanceMatrixProvider().getEta(
      { lat: 17.6684, lng: 80.8936 },
      { lat: 17.6432, lng: 80.8521 }
    );
    expect(eta.source).toBe('fallback');
    expect(eta.distanceKm).toBeGreaterThan(0);
  });

  it('processGeminiRequest returns structured swarm_briefing fallback without GEMINI_API_KEY', async () => {
    const prevKey = process.env['GEMINI_API_KEY'];
    delete process.env['GEMINI_API_KEY'];
    const res = await processGeminiRequest({
      task: 'swarm_briefing',
      payload: { blockedCount: 1, flaggedCount: 2 },
    });
    if (prevKey !== undefined) process.env['GEMINI_API_KEY'] = prevKey;

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.source).toBe('fallback');
  });
});
