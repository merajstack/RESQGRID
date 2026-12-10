/** Routing service providers (Google Directions + Simulated) with hazard scoring, caching, and telemetry. */

import { Coordinates, Polygon } from '../types';
import { calculatePolylineRisk } from '../geo';
import { recordServiceCall } from './telemetry';

export interface RouteResult {
  routeId: string;
  name: string;
  waypoints: Coordinates[];
  riskScore: number;
  addedMinutes: number;
  rejected: string[];
}

export interface RoutingProvider {
  computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult>;
}

interface GoogleDirectionsGlobal {
  google?: {
    maps?: {
      DirectionsService?: new () => {
        route: (
          req: {
            origin: unknown;
            destination: unknown;
            travelMode: string;
            provideRouteAlternatives: boolean;
          },
          cb: (result: GoogleDirectionsResponse | null, status: string) => void
        ) => void;
      };
      LatLng?: new (lat: number, lng: number) => unknown;
    };
  };
}

interface GoogleDirectionsResponse {
  routes?: Array<{
    summary?: string;
    legs?: Array<{ duration?: { value?: number } }>;
  }>;
}

const routeCache = new Map<string, RouteResult>();

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function getCacheKey(origin: Coordinates, destination: Coordinates, hazardVersion: number): string {
  return `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}->${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}@v${hazardVersion}`;
}

/** Deterministic simulated routing provider with multi-route hazard scoring. */
export class SimulatedProvider implements RoutingProvider {
  async computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult> {
    const start = nowMs();
    const cacheKey = getCacheKey(origin, destination, hazardVersion);
    const cached = routeCache.get(cacheKey);
    if (cached) {
      recordServiceCall('directions', {
        mode: 'fallback',
        cached: true,
        latencyMs: nowMs() - start,
      });
      return cached;
    }

    const baseRisk = calculatePolylineRisk(origin, destination, hazardPolygons);
    const alternates: RouteResult[] = [
      {
        routeId: 'route-direct',
        name: 'Direct Godavari Expressway Route',
        waypoints: [origin, destination],
        riskScore: baseRisk,
        addedMinutes: 0,
        rejected: [],
      },
      {
        routeId: 'route-bypass-north',
        name: 'Northern Hill Bypass Route',
        waypoints: [
          origin,
          { lat: origin.lat + 0.05, lng: (origin.lng + destination.lng) / 2 },
          destination,
        ],
        riskScore: Math.max(0.05, baseRisk - 0.3),
        addedMinutes: 12,
        rejected: ['Direct route too close to overflow zone'],
      },
      {
        routeId: 'route-bypass-south',
        name: 'Southern Ridge Link',
        waypoints: [
          origin,
          { lat: origin.lat - 0.04, lng: (origin.lng + destination.lng) / 2 },
          destination,
        ],
        riskScore: Math.max(0.1, baseRisk - 0.2),
        addedMinutes: 18,
        rejected: ['Longer distance via southern bridge'],
      },
    ];

    alternates.sort((a, b) => a.riskScore - b.riskScore || a.addedMinutes - b.addedMinutes);
    const best = alternates[0];
    if (!best) {
      throw new Error('No simulated routes available');
    }

    const rejectedList = alternates
      .slice(1)
      .map((alt) => `${alt.name} (Risk: ${alt.riskScore.toFixed(2)}, +${alt.addedMinutes}m)`);
    const finalResult: RouteResult = { ...best, rejected: rejectedList };

    routeCache.set(cacheKey, finalResult);
    recordServiceCall('directions', {
      mode: 'fallback',
      cached: false,
      latencyMs: nowMs() - start,
    });
    return finalResult;
  }
}

/** Google Maps DirectionsService provider with hazard scoring, caching, and SimulatedProvider fallback. */
export class GoogleDirectionsProvider implements RoutingProvider {
  private fallbackProvider = new SimulatedProvider();

  async computeBestRoute(
    origin: Coordinates,
    destination: Coordinates,
    hazardPolygons: Polygon[],
    hazardVersion: number
  ): Promise<RouteResult> {
    const start = nowMs();
    const cacheKey = getCacheKey(origin, destination, hazardVersion);
    const cached = routeCache.get(cacheKey);
    if (cached) {
      recordServiceCall('directions', { mode: 'live', cached: true, latencyMs: nowMs() - start });
      return cached;
    }

    const gmaps =
      typeof window !== 'undefined'
        ? (window as unknown as GoogleDirectionsGlobal).google?.maps
        : undefined;

    if (!gmaps?.DirectionsService || !gmaps.LatLng) {
      return this.fallbackProvider.computeBestRoute(
        origin,
        destination,
        hazardPolygons,
        hazardVersion
      );
    }

    try {
      const directionsService = new gmaps.DirectionsService();
      const LatLngCtor = gmaps.LatLng;
      const response = await new Promise<GoogleDirectionsResponse>((resolve, reject) => {
        directionsService.route(
          {
            origin: new LatLngCtor(origin.lat, origin.lng),
            destination: new LatLngCtor(destination.lat, destination.lng),
            travelMode: 'DRIVING',
            provideRouteAlternatives: true,
          },
          (result, status) => {
            if (status === 'OK' && result) resolve(result);
            else reject(new Error(`Directions request failed: ${status}`));
          }
        );
      });

      const routes = response.routes ?? [];
      if (routes.length === 0) {
        return this.fallbackProvider.computeBestRoute(
          origin,
          destination,
          hazardPolygons,
          hazardVersion
        );
      }

      const scoredRoutes: RouteResult[] = routes.map((rt, idx) => {
        const leg = rt.legs?.[0];
        const durationSec = leg?.duration?.value ?? 1800;
        const addedMinutes = Math.round(durationSec / 60);
        const risk = calculatePolylineRisk(origin, destination, hazardPolygons);
        return {
          routeId: `google-route-${idx}`,
          name: rt.summary || `Google Maps Route ${idx + 1}`,
          waypoints: [origin, destination],
          riskScore: risk + idx * 0.05,
          addedMinutes,
          rejected: [],
        };
      });

      scoredRoutes.sort((a, b) => a.riskScore - b.riskScore);
      const best = scoredRoutes[0];
      if (!best) {
        return this.fallbackProvider.computeBestRoute(
          origin,
          destination,
          hazardPolygons,
          hazardVersion
        );
      }

      const rejectedList = scoredRoutes
        .slice(1)
        .map((r) => `${r.name} (Risk: ${r.riskScore.toFixed(2)})`);

      const result: RouteResult = { ...best, rejected: rejectedList };
      routeCache.set(cacheKey, result);
      recordServiceCall('directions', { mode: 'live', cached: false, latencyMs: nowMs() - start });
      return result;
    } catch {
      return this.fallbackProvider.computeBestRoute(
        origin,
        destination,
        hazardPolygons,
        hazardVersion
      );
    }
  }
}
