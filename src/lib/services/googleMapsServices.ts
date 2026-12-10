/** Google Maps Elevation, Geocoding, and DistanceMatrix services with simulated fallbacks, caching, and telemetry. */

import { Coordinates } from '../types';
import { calculateDistanceKm } from '../geo';
import { recordServiceCall } from './telemetry';

export interface ElevationResult {
  elevationMeters: number;
  source: 'google' | 'fallback';
}

export interface GeocodeResult {
  coordinates: Coordinates;
  formattedAddress: string;
  source: 'google' | 'fallback';
}

export interface DistanceEtaResult {
  distanceKm: number;
  durationMinutes: number;
  source: 'google' | 'fallback';
}

export interface ElevationService {
  getElevation(coords: Coordinates): Promise<ElevationResult>;
}

export interface GeocodingService {
  geocodeLocation(locationText: string): Promise<GeocodeResult>;
}

export interface DistanceMatrixService {
  getEta(origin: Coordinates, destination: Coordinates): Promise<DistanceEtaResult>;
}

interface GoogleMapsGlobal {
  google?: {
    maps?: {
      ElevationService?: new () => {
        getElevationForLocations: (
          req: { locations: unknown[] },
          cb: (results: Array<{ elevation: number }> | null, status: string) => void
        ) => void;
      };
      Geocoder?: new () => {
        geocode: (
          req: { address: string },
          cb: (
            results: Array<{
              formatted_address?: string;
              geometry?: { location?: { lat: () => number; lng: () => number } };
            }> | null,
            status: string
          ) => void
        ) => void;
      };
      DistanceMatrixService?: new () => {
        getDistanceMatrix: (
          req: { origins: unknown[]; destinations: unknown[]; travelMode: string },
          cb: (
            res: {
              rows?: Array<{
                elements?: Array<{
                  status?: string;
                  distance?: { value?: number };
                  duration?: { value?: number };
                }>;
              }>;
            } | null,
            status: string
          ) => void
        ) => void;
      };
      LatLng?: new (lat: number, lng: number) => unknown;
    };
  };
}

const elevationCache = new Map<string, ElevationResult>();
const geocodeCache = new Map<string, GeocodeResult>();
const etaCache = new Map<string, DistanceEtaResult>();

const KNOWN_SECTOR_COORDS: Array<{ keyword: string; coords: Coordinates; label: string }> = [
  { keyword: 'sarapaka', coords: { lat: 17.6432, lng: 80.8521 }, label: 'Sarapaka, Telangana' },
  { keyword: 'burgampadu', coords: { lat: 17.6891, lng: 80.9102 }, label: 'Burgampadu, Telangana' },
  {
    keyword: 'venkatapuram',
    coords: { lat: 17.7215, lng: 80.9543 },
    label: 'Venkatapuram, Telangana',
  },
  {
    keyword: 'kunavaram',
    coords: { lat: 17.5841, lng: 81.2312 },
    label: 'Kunavaram, Andhra Pradesh',
  },
  { keyword: 'kothagudem', coords: { lat: 17.5562, lng: 80.6225 }, label: 'Kothagudem, Telangana' },
  {
    keyword: 'bhadrachalam',
    coords: { lat: 17.6684, lng: 80.8936 },
    label: 'Bhadrachalam, Telangana',
  },
];

function nowMs(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function getGoogleMaps(): GoogleMapsGlobal['google'] | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as GoogleMapsGlobal).google;
}

/** Google Maps ElevationService with deterministic terrain fallback and coordinate cache. */
export class GoogleElevationProvider implements ElevationService {
  async getElevation(coords: Coordinates): Promise<ElevationResult> {
    const start = nowMs();
    const key = `${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
    const cached = elevationCache.get(key);
    if (cached) {
      recordServiceCall('elevation', {
        mode: cached.source === 'google' ? 'live' : 'fallback',
        cached: true,
        latencyMs: nowMs() - start,
      });
      return cached;
    }

    const gmaps = getGoogleMaps()?.maps;
    if (gmaps?.ElevationService && gmaps.LatLng) {
      try {
        const svc = new gmaps.ElevationService();
        const LatLngCtor = gmaps.LatLng;
        const elevationMeters = await new Promise<number>((resolve, reject) => {
          svc.getElevationForLocations(
            { locations: [new LatLngCtor(coords.lat, coords.lng)] },
            (results, status) => {
              const first = results?.[0];
              if (status === 'OK' && first && typeof first.elevation === 'number') {
                resolve(Number(first.elevation.toFixed(1)));
              } else {
                reject(new Error(`Elevation failed: ${status}`));
              }
            }
          );
        });
        const result: ElevationResult = { elevationMeters, source: 'google' };
        elevationCache.set(key, result);
        recordServiceCall('elevation', { mode: 'live', cached: false, latencyMs: nowMs() - start });
        return result;
      } catch {
        // Fall through to simulated elevation
      }
    }

    const simulated: ElevationResult = {
      elevationMeters: Number(
        (35 + Math.abs(Math.sin(coords.lat * 10 + coords.lng * 10)) * 15).toFixed(1)
      ),
      source: 'fallback',
    };
    elevationCache.set(key, simulated);
    recordServiceCall('elevation', { mode: 'fallback', cached: false, latencyMs: nowMs() - start });
    return simulated;
  }
}

/** Google Maps Geocoder with regional Godavari fallback and address cache. */
export class GoogleGeocoderProvider implements GeocodingService {
  async geocodeLocation(locationText: string): Promise<GeocodeResult> {
    const start = nowMs();
    const normalized = locationText.trim().toLowerCase();
    const cached = geocodeCache.get(normalized);
    if (cached) {
      recordServiceCall('geocoder', {
        mode: cached.source === 'google' ? 'live' : 'fallback',
        cached: true,
        latencyMs: nowMs() - start,
      });
      return cached;
    }

    const gmaps = getGoogleMaps()?.maps;
    if (gmaps?.Geocoder) {
      try {
        const geocoder = new gmaps.Geocoder();
        const resolved = await new Promise<GeocodeResult>((resolve, reject) => {
          geocoder.geocode({ address: locationText }, (results, status) => {
            const first = results?.[0];
            const loc = first?.geometry?.location;
            if (status === 'OK' && loc) {
              resolve({
                coordinates: { lat: loc.lat(), lng: loc.lng() },
                formattedAddress: first?.formatted_address || locationText,
                source: 'google',
              });
            } else {
              reject(new Error(`Geocode failed: ${status}`));
            }
          });
        });
        geocodeCache.set(normalized, resolved);
        recordServiceCall('geocoder', { mode: 'live', cached: false, latencyMs: nowMs() - start });
        return resolved;
      } catch {
        // Fall through to regional fallback
      }
    }

    const matched = KNOWN_SECTOR_COORDS.find((item) => normalized.includes(item.keyword));
    const fallbackResult: GeocodeResult = matched
      ? { coordinates: matched.coords, formattedAddress: matched.label, source: 'fallback' }
      : {
          coordinates: { lat: 17.6684, lng: 80.8936 },
          formattedAddress: `${locationText || 'Bhadrachalam'} (Sector Default)`,
          source: 'fallback',
        };
    geocodeCache.set(normalized, fallbackResult);
    recordServiceCall('geocoder', { mode: 'fallback', cached: false, latencyMs: nowMs() - start });
    return fallbackResult;
  }
}

/** Google Maps DistanceMatrixService with Haversine ETA fallback and route-pair cache. */
export class GoogleDistanceMatrixProvider implements DistanceMatrixService {
  async getEta(origin: Coordinates, destination: Coordinates): Promise<DistanceEtaResult> {
    const start = nowMs();
    const key = `${origin.lat.toFixed(4)},${origin.lng.toFixed(4)}|${destination.lat.toFixed(4)},${destination.lng.toFixed(4)}`;
    const cached = etaCache.get(key);
    if (cached) {
      recordServiceCall('distanceMatrix', {
        mode: cached.source === 'google' ? 'live' : 'fallback',
        cached: true,
        latencyMs: nowMs() - start,
      });
      return cached;
    }

    const gmaps = getGoogleMaps()?.maps;
    if (gmaps?.DistanceMatrixService && gmaps.LatLng) {
      try {
        const svc = new gmaps.DistanceMatrixService();
        const LatLngCtor = gmaps.LatLng;
        const eta = await new Promise<DistanceEtaResult>((resolve, reject) => {
          svc.getDistanceMatrix(
            {
              origins: [new LatLngCtor(origin.lat, origin.lng)],
              destinations: [new LatLngCtor(destination.lat, destination.lng)],
              travelMode: 'DRIVING',
            },
            (res, status) => {
              const el = res?.rows?.[0]?.elements?.[0];
              if (
                status === 'OK' &&
                el?.status === 'OK' &&
                el.distance?.value &&
                el.duration?.value
              ) {
                resolve({
                  distanceKm: Number((el.distance.value / 1000).toFixed(2)),
                  durationMinutes: Math.max(1, Math.round(el.duration.value / 60)),
                  source: 'google',
                });
              } else {
                reject(new Error(`DistanceMatrix failed: ${status}`));
              }
            }
          );
        });
        etaCache.set(key, eta);
        recordServiceCall('distanceMatrix', {
          mode: 'live',
          cached: false,
          latencyMs: nowMs() - start,
        });
        return eta;
      } catch {
        // Fall through to Haversine fallback
      }
    }

    const distKm = Number(calculateDistanceKm(origin, destination).toFixed(2));
    const fallbackEta: DistanceEtaResult = {
      distanceKm: distKm,
      durationMinutes: Math.max(5, Math.round((distKm / 35) * 60)),
      source: 'fallback',
    };
    etaCache.set(key, fallbackEta);
    recordServiceCall('distanceMatrix', {
      mode: 'fallback',
      cached: false,
      latencyMs: nowMs() - start,
    });
    return fallbackEta;
  }
}
