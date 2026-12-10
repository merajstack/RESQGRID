/** Unit tests for Gemini LLM client wrapper and Google Maps / Routing services. */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { callGeminiService } from '../src/lib/services/llm';
import { SimulatedProvider, GoogleDirectionsProvider } from '../src/lib/services/routing';

describe('External Services & Routing Test Suite', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as any).window;
  });

  it('1. calls Gemini LLM client wrapper successfully with mock fetch', async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: { people: 100, supplyType: 'WATER', locationText: 'Bhadrachalam', urgency: 'HIGH' },
        source: 'gemini',
      }),
    });
    vi.stubGlobal('fetch', mockFetch);

    const res = await callGeminiService<{ people: number }>('parse_request', { text: '100 families need water' });
    expect(res.success).toBe(true);
    expect(res.source).toBe('gemini');
    expect(res.data.people).toBe(100);
  });

  it('2. falls back when Gemini fetch fails or errors', async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error('API Down'));
    vi.stubGlobal('fetch', mockFetch);

    const res = await callGeminiService('explain_decision', { decision: 'dispatch-1' });
    expect(res.source).toBe('fallback');
  });

  it('3. SimulatedProvider computes route and scores risk against hazard polygons', async () => {
    const provider = new SimulatedProvider();
    const origin = { lat: 17.6684, lng: 80.8936 };
    const dest = { lat: 17.6432, lng: 80.8521 };
    const hazardPolygons = [
      {
        id: 'poly-1',
        name: 'Zone A',
        riskLevel: 0.9,
        points: [
          { lat: 17.67, lng: 80.88 },
          { lat: 17.65, lng: 80.86 },
          { lat: 17.63, lng: 80.89 },
          { lat: 17.66, lng: 80.91 },
        ],
      },
    ];

    const result = await provider.computeBestRoute(origin, dest, hazardPolygons, 10);
    expect(result).toBeDefined();
    expect(result.routeId).toBeDefined();
    expect(typeof result.riskScore).toBe('number');
    expect(result.waypoints.length).toBeGreaterThanOrEqual(2);
  });

  it('4. GoogleDirectionsProvider falls back to SimulatedProvider when google.maps is missing', async () => {
    const provider = new GoogleDirectionsProvider();
    const origin = { lat: 17.5000, lng: 80.5000 };
    const dest = { lat: 17.5500, lng: 80.5500 };

    const result = await provider.computeBestRoute(origin, dest, [], 20);
    expect(result).toBeDefined();
    expect(result.routeId).toBeDefined();
  });

  it('5. GoogleDirectionsProvider uses mock google.maps.DirectionsService when present', async () => {
    const mockRoute = vi.fn((req, cb) => {
      cb({
        routes: [
          {
            summary: 'Mock Google Route',
            legs: [{ duration: { value: 1200 } }],
          },
        ],
      }, 'OK');
    });

    (globalThis as any).window = {
      google: {
        maps: {
          DirectionsService: class {
            route = mockRoute;
          },
          LatLng: class {
            constructor(public lat: number, public lng: number) {}
          },
        },
      },
    };

    const provider = new GoogleDirectionsProvider();
    const origin = { lat: 17.1000, lng: 80.1000 };
    const dest = { lat: 17.1500, lng: 80.1500 };

    const result = await provider.computeBestRoute(origin, dest, [], 30);
    expect(result.name).toBe('Mock Google Route');
    expect(result.addedMinutes).toBe(20);
  });
});
