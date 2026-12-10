/** Map panel component with live Google Maps satellite/hybrid view, fallback visual canvas, and accessible text data table alternative. */

import React, { useEffect, useRef, useState } from 'react';
import { SimulationState } from '../lib/types';
import { MapPin, Truck, ShieldAlert } from 'lucide-react';
import { loadGoogleMapsScript } from '../lib/services/maps';

interface MapPanelProps {
  state: SimulationState;
}

type MapStatus = 'loading' | 'ready' | 'fallback';

const DEFAULT_CENTER = { lat: 17.655, lng: 80.89 };

interface GoogleMapOverlay {
  setMap: (map: unknown | null) => void;
}

interface GoogleMapsNamespace {
  Map?: new (el: HTMLElement, opts: Record<string, unknown>) => unknown;
  InfoWindow?: new () => {
    setContent: (html: string) => void;
    open: (opts: { anchor: unknown; map: unknown }) => void;
  };
  Polygon?: new (opts: Record<string, unknown>) => GoogleMapOverlay;
  Polyline?: new (opts: Record<string, unknown>) => GoogleMapOverlay;
  Marker?: new (opts: Record<string, unknown>) => GoogleMapOverlay & {
    addListener: (event: string, cb: () => void) => void;
  };
  SymbolPath?: { CIRCLE: unknown; FORWARD_CLOSED_ARROW: unknown };
}

function getGoogleMaps(): GoogleMapsNamespace | undefined {
  return (window as unknown as { google?: { maps?: GoogleMapsNamespace } }).google?.maps;
}

export const MapPanel: React.FC<MapPanelProps> = ({ state }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const overlaysRef = useRef<GoogleMapOverlay[]>([]);
  const infoWindowRef = useRef<{
    setContent: (html: string) => void;
    open: (opts: { anchor: unknown; map: unknown }) => void;
  } | null>(null);
  const [mapStatus, setMapStatus] = useState<MapStatus>('loading');

  // Load Google Maps script once on mount
  useEffect(() => {
    let cancelled = false;

    const handleAuthFailure = () => {
      if (!cancelled) {
        setMapStatus('fallback');
      }
    };

    window.addEventListener('gmp-auth-failure', handleAuthFailure);

    loadGoogleMapsScript(handleAuthFailure)
      .then(() => {
        if (!cancelled && getGoogleMaps()) {
          setMapStatus('ready');
        } else if (!cancelled) {
          setMapStatus('fallback');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMapStatus('fallback');
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener('gmp-auth-failure', handleAuthFailure);
    };
  }, []);

  // Initialize Google Map instance once script is ready
  useEffect(() => {
    if (mapStatus !== 'ready' || !mapContainerRef.current || mapInstanceRef.current) {
      return;
    }

    const gmaps = getGoogleMaps();
    if (!gmaps?.Map) {
      return;
    }

    const map = new gmaps.Map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: 11,
      mapTypeId: 'hybrid',
      mapTypeControl: true,
      mapTypeControlOptions: {
        mapTypeIds: ['hybrid', 'satellite', 'terrain', 'roadmap'],
      },
      streetViewControl: true,
      fullscreenControl: true,
    });

    mapInstanceRef.current = map;
    if (gmaps.InfoWindow) {
      infoWindowRef.current = new gmaps.InfoWindow();
    }
  }, [mapStatus]);

  // Sync markers, routes, and hazard polygons whenever state updates
  useEffect(() => {
    if (mapStatus !== 'ready' || !mapInstanceRef.current) {
      return;
    }

    const gmaps = getGoogleMaps();
    const map = mapInstanceRef.current;
    if (!gmaps || !map || !gmaps.Polygon || !gmaps.Polyline || !gmaps.Marker) return;

    // Clear previous overlays
    for (const overlay of overlaysRef.current) {
      overlay.setMap(null);
    }
    overlaysRef.current = [];

    const openInfo = (anchor: unknown, html: string) => {
      if (!infoWindowRef.current) return;
      infoWindowRef.current.setContent(html);
      infoWindowRef.current.open({ anchor, map });
    };

    // Hazard polygons
    for (const poly of state.hazardPolygons) {
      const polygon = new gmaps.Polygon({
        paths: poly.points,
        strokeColor: '#ef4444',
        strokeOpacity: 0.9,
        strokeWeight: 2,
        fillColor: '#ef4444',
        fillOpacity: Math.min(0.45, Math.max(0.15, poly.riskLevel * 0.45)),
        map,
      });
      overlaysRef.current.push(polygon);
    }

    // Road segments
    for (const seg of state.segments) {
      const color = seg.isBlocked ? '#ef4444' : seg.currentRisk > 0.5 ? '#f59e0b' : '#10b981';
      const lineOptions: Record<string, unknown> = {
        path: [seg.start, seg.end],
        geodesic: true,
        strokeColor: color,
        strokeOpacity: seg.isBlocked ? 0.65 : 0.95,
        strokeWeight: 4,
        map,
      };
      if (seg.isBlocked && gmaps.SymbolPath) {
        lineOptions.strokeOpacity = 0;
        lineOptions.icons = [
          {
            icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: color, scale: 3 },
            offset: '0',
            repeat: '14px',
          },
        ];
      }
      const polyline = new gmaps.Polyline(lineOptions);
      overlaysRef.current.push(polyline);
    }

    // Supplier depots
    for (const sup of state.suppliers) {
      const marker = new gmaps.Marker({
        position: sup.location,
        map,
        title: sup.name,
        icon: gmaps.SymbolPath
          ? {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#10b981',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }
          : undefined,
      });
      marker.addListener('click', () => {
        openInfo(
          marker,
          `<div style="color:#0f172a;font-size:12px;"><strong>${sup.name}</strong><br/>Depot · Capacity: ${sup.capacity}kg</div>`
        );
      });
      overlaysRef.current.push(marker);
    }

    // Shelters
    for (const sh of state.shelters) {
      const totalNeeds = Object.values(sh.needs).reduce((a, b) => a + b, 0);
      const marker = new gmaps.Marker({
        position: sh.location,
        map,
        title: sh.name,
        icon: gmaps.SymbolPath
          ? {
              path: gmaps.SymbolPath.CIRCLE,
              scale: 9,
              fillColor: sh.priority === 'CRITICAL' ? '#f43f5e' : '#f59e0b',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2,
            }
          : undefined,
      });
      marker.addListener('click', () => {
        openInfo(
          marker,
          `<div style="color:#0f172a;font-size:12px;"><strong>${sh.name}</strong><br/>People: ${sh.peopleCount} · Priority: ${sh.priority}<br/>Needs: ${totalNeeds}kg (${sh.status})</div>`
        );
      });
      overlaysRef.current.push(marker);
    }

    // Vehicles
    for (const v of state.vehicles) {
      const marker = new gmaps.Marker({
        position: v.location,
        map,
        title: `${v.name} (${v.type})`,
        icon: gmaps.SymbolPath
          ? {
              path: gmaps.SymbolPath.FORWARD_CLOSED_ARROW,
              scale: 5,
              fillColor: '#06b6d4',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 1.5,
            }
          : undefined,
      });
      marker.addListener('click', () => {
        openInfo(
          marker,
          `<div style="color:#0f172a;font-size:12px;"><strong>${v.name}</strong><br/>Type: ${v.type} · Status: ${v.status}<br/>Load: ${v.currentLoadKg}/${v.capacityKg}kg</div>`
        );
      });
      overlaysRef.current.push(marker);
    }
  }, [mapStatus, state]);

  return (
    <section
      id="safe-delivery-routes"
      aria-labelledby="map-section-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="map-section-heading" className="text-lg font-bold text-slate-900">
            Safe Delivery Routes — Godavari Basin Sector Map
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Real-time geospatial hazard zones, active vehicle telemetry, and route alternatives
          </p>
        </div>
        <span className="text-xs font-mono font-semibold px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
          {mapStatus === 'ready'
            ? 'Google Maps Live · Satellite Hybrid'
            : 'GIS Active · Godavari Basin'}
        </span>
      </div>

      {/* Live Google Map or Fallback Visual Map Canvas */}
      <div
        role="region"
        aria-label="Godavari sector hazard map visualization"
        className="relative w-full h-[400px] bg-slate-950 border border-emerald-200 rounded-xl overflow-hidden flex items-center justify-center shadow-inner"
      >
        {mapStatus === 'ready' ? (
          <div ref={mapContainerRef} className="w-full h-full" />
        ) : (
          <>
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:28px_28px]" />

            {/* River & Routes SVG */}
            <svg
              className="absolute inset-0 w-full h-full"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M 40 120 Q 320 280 640 180 T 1100 320"
                fill="none"
                stroke="#0284c7"
                strokeWidth="6"
                opacity="0.7"
              />
              {state.segments.map((seg, idx) => (
                <line
                  key={seg.id}
                  x1={120 + idx * 200}
                  y1={100 + idx * 70}
                  x2={280 + idx * 200}
                  y2={220 + idx * 50}
                  stroke={seg.isBlocked ? '#ef4444' : seg.currentRisk > 0.5 ? '#f59e0b' : '#10b981'}
                  strokeWidth="4"
                  strokeDasharray={seg.isBlocked ? '8 8' : 'none'}
                />
              ))}
            </svg>

            {/* Shelters & Vehicles */}
            <div className="absolute inset-0 p-6 flex flex-wrap items-around justify-around">
              {state.shelters.map((sh, idx) => (
                <div
                  key={sh.id}
                  className="absolute bg-slate-900/90 border border-slate-700 p-2.5 rounded-lg shadow flex items-center gap-2"
                  style={{ top: `${15 + idx * 20}%`, left: `${10 + idx * 24}%` }}
                >
                  <MapPin className="w-4 h-4 text-rose-500" />
                  <div>
                    <div className="text-xs font-bold text-white">{sh.name}</div>
                    <div className="text-[10px] text-slate-400">
                      Needs: {Object.values(sh.needs).reduce((a, b) => a + b, 0)}kg
                    </div>
                  </div>
                </div>
              ))}

              {state.vehicles.map((v, idx) => (
                <div
                  key={v.id}
                  className="absolute bg-slate-900/90 border border-cyan-700 p-2 rounded-lg shadow flex items-center gap-2"
                  style={{ bottom: `${15 + idx * 15}%`, right: `${15 + idx * 20}%` }}
                >
                  <Truck className="w-3.5 h-3.5 text-cyan-400" />
                  <div>
                    <div className="text-xs font-bold text-cyan-300">{v.name}</div>
                    <div className="text-[10px] text-slate-400">Status: {v.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Accessible Data Table Alternative */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Route Risk & Vehicle Telemetry Data Table
        </h3>
        <div className="overflow-x-auto border border-emerald-200 rounded-xl bg-white">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-emerald-50 border-b border-emerald-200 text-emerald-950">
              <tr>
                <th scope="col" className="p-3 font-semibold">
                  Segment / Route ID
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Elevation (m)
                </th>
                <th scope="col" className="p-3 font-semibold">
                  River Prox. (km)
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Risk Score
                </th>
                <th scope="col" className="p-3 font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-100">
              {state.segments.map((seg) => (
                <tr key={seg.id} className="hover:bg-emerald-50/60 transition-colors">
                  <td className="p-3 font-medium text-slate-900">{seg.name}</td>
                  <td className="p-3 tabular-nums text-slate-700">{seg.elevation}m</td>
                  <td className="p-3 tabular-nums text-slate-700">{seg.riverProximity}km</td>
                  <td className="p-3 tabular-nums">
                    <span
                      className={`px-2 py-0.5 rounded font-semibold ${seg.currentRisk > 0.5 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}
                    >
                      {seg.currentRisk.toFixed(2)}
                    </span>
                  </td>
                  <td className="p-3">
                    {seg.isBlocked ? (
                      <span className="flex items-center gap-1 text-rose-700 font-semibold">
                        <ShieldAlert className="w-3.5 h-3.5" /> Blocked
                      </span>
                    ) : (
                      <span className="text-emerald-700 font-semibold">Open</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
