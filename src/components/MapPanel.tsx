/** Map panel component with visual canvas and accessible text data table alternative. */

import React from 'react';
import { SimulationState } from '../lib/types';
import { MapPin, Truck, ShieldAlert, Navigation } from 'lucide-react';

interface MapPanelProps {
  state: SimulationState;
}

export const MapPanel: React.FC<MapPanelProps> = ({ state }) => {
  return (
    <section aria-labelledby="map-section-heading" className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-6 space-y-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 id="map-section-heading" className="text-lg font-bold">Godavari Basin Sector Map & Telemetry</h2>
          <p className="text-xs text-[var(--text-muted)]">Real-time geospatial hazard zones, active vehicle telemetry, and route alternatives</p>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/20">
          GIS Active · Godavari Basin
        </span>
      </div>

      {/* Visual Map Canvas Representation */}
      <div 
        role="region" 
        aria-label="Godavari sector hazard map visualization" 
        className="relative w-full h-[400px] bg-slate-950 border border-[var(--border-color)] rounded-xl overflow-hidden flex items-center justify-center shadow-inner"
      >
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:28px_28px]" />

        {/* River & Routes SVG */}
        <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M 40 120 Q 320 280 640 180 T 1100 320" fill="none" stroke="#0284c7" strokeWidth="6" opacity="0.7" />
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
            <div key={sh.id} className="absolute bg-slate-900/90 border border-slate-700 p-2.5 rounded-lg shadow flex items-center gap-2" style={{ top: `${15 + idx * 20}%`, left: `${10 + idx * 24}%` }}>
              <MapPin className="w-4 h-4 text-rose-500" />
              <div>
                <div className="text-xs font-bold text-white">{sh.name}</div>
                <div className="text-[10px] text-slate-400">Needs: {Object.values(sh.needs).reduce((a, b) => a + b, 0)}kg</div>
              </div>
            </div>
          ))}

          {state.vehicles.map((v, idx) => (
            <div key={v.id} className="absolute bg-slate-900/90 border border-cyan-700 p-2 rounded-lg shadow flex items-center gap-2" style={{ bottom: `${15 + idx * 15}%`, right: `${15 + idx * 20}%` }}>
              <Truck className="w-3.5 h-3.5 text-cyan-400" />
              <div>
                <div className="text-xs font-bold text-cyan-300">{v.name}</div>
                <div className="text-[10px] text-slate-400">Status: {v.status}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Accessible Data Table Alternative */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[var(--text-main)]">Route Risk & Vehicle Telemetry Data Table</h3>
        <div className="overflow-x-auto border border-[var(--border-color)] rounded-lg">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[var(--bg-card)] border-b border-[var(--border-color)] text-[var(--text-muted)]">
              <tr>
                <th scope="col" className="p-3">Segment / Route ID</th>
                <th scope="col" className="p-3">Elevation (m)</th>
                <th scope="col" className="p-3">River Prox. (km)</th>
                <th scope="col" className="p-3">Risk Score</th>
                <th scope="col" className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {state.segments.map((seg) => (
                <tr key={seg.id} className="hover:bg-[var(--bg-card)]/50">
                  <td className="p-3 font-medium text-white">{seg.name}</td>
                  <td className="p-3 tabular-nums">{seg.elevation}m</td>
                  <td className="p-3 tabular-nums">{seg.riverProximity}km</td>
                  <td className="p-3 tabular-nums">
                    <span className={`px-2 py-0.5 rounded ${seg.currentRisk > 0.5 ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                      {seg.currentRisk.toFixed(2)}
                    </span>
                  </td>
                  <td className="p-3">
                    {seg.isBlocked ? (
                      <span className="flex items-center gap-1 text-rose-400">
                        <ShieldAlert className="w-3.5 h-3.5" /> Blocked
                      </span>
                    ) : (
                      <span className="text-emerald-400">Open</span>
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
