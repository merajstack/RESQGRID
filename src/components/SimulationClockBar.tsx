/** Live sector telemetry strip with continuous monitoring simulation clock controls. */

import React from 'react';
import { Droplets, Pause, Play, Truck, Waves } from 'lucide-react';
import { ClockSpeed, SimulationClockControls } from '../hooks/useSimulationClock';

interface SimulationClockBarProps {
  rainfallMm: number;
  riverLevelM: number;
  activeVehicles: number;
  clock: SimulationClockControls;
}

const SPEEDS: ClockSpeed[] = [1, 2, 4];

export const SimulationClockBar: React.FC<SimulationClockBarProps> = ({
  rainfallMm,
  riverLevelM,
  activeVehicles,
  clock,
}) => {
  return (
    <section
      id="weather-vehicle-monitoring"
      aria-labelledby="monitoring-bar-heading"
      className="bg-white border-b border-emerald-100 px-6 py-3"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <h2 id="monitoring-bar-heading" className="text-xs font-bold text-emerald-950 m-0">
            Weather &amp; Vehicle Monitoring:
          </h2>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
            <Droplets className="w-3.5 h-3.5 text-emerald-700" />
            Rainfall: <strong className="font-mono">{rainfallMm} mm</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
            <Waves className="w-3.5 h-3.5 text-emerald-700" />
            Godavari Level: <strong className="font-mono">{riverLevelM.toFixed(1)} m</strong>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
            <Truck className="w-3.5 h-3.5 text-emerald-700" />
            Active Fleet: <strong className="font-mono">{activeVehicles} units</strong>
          </span>
          <span className="text-[11px] font-mono text-slate-600">
            Last autonomous action:{' '}
            {clock.tickCount > 0
              ? `weatherMonitor + reliefDispatcher (tick ${clock.tickCount})`
              : 'safetyAuditor (initialised)'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clock.toggleRunning}
            aria-label={
              clock.isRunning ? 'Pause continuous monitoring' : 'Start continuous monitoring'
            }
            className={`px-3 py-1.5 rounded-xl font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
              clock.isRunning
                ? 'bg-amber-100 text-amber-950 border-amber-300'
                : 'bg-[#34d399] text-[#052e16] border-emerald-400'
            }`}
          >
            {clock.isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>
              {clock.isRunning ? `Monitoring (${clock.tickCount})` : 'Start Live Monitor'}
            </span>
          </button>

          <div
            className="flex items-center gap-1 bg-emerald-50 p-1 rounded-xl border border-emerald-200"
            role="group"
            aria-label="Simulation clock speed"
          >
            {SPEEDS.map((spd) => (
              <button
                key={spd}
                type="button"
                onClick={() => clock.setSpeed(spd)}
                className={`px-2 py-1 rounded-lg font-mono font-semibold cursor-pointer ${
                  clock.speed === spd
                    ? 'bg-[#34d399] text-[#052e16]'
                    : 'text-slate-700 hover:bg-emerald-100'
                }`}
              >
                {spd}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
