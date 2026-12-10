/** Accessible panel displaying live vs fallback status, call counts, cache hits, and latency for Google services. */

import React, { useEffect, useState } from 'react';
import {
  getServiceTelemetry,
  ServiceMetrics,
  subscribeServiceTelemetry,
} from '../lib/services/telemetry';
import { Activity } from 'lucide-react';

export const GoogleServicesStatusPanel: React.FC = () => {
  const [metrics, setMetrics] = useState<ServiceMetrics[]>(() => getServiceTelemetry());

  useEffect(() => {
    return subscribeServiceTelemetry(() => {
      setMetrics(getServiceTelemetry());
    });
  }, []);

  return (
    <section
      aria-labelledby="google-services-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-700" />
          <div>
            <h2 id="google-services-heading" className="text-lg font-bold text-slate-900">
              Google Services Status &amp; Telemetry
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Live vs deterministic fallback mode, call counts, cache hits, and latency
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {metrics.map((svc) => {
          const badgeClass =
            svc.mode === 'live'
              ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
              : svc.mode === 'fallback'
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-slate-100 text-slate-700 border-slate-200';

          return (
            <div
              key={svc.id}
              className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-200 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900 truncate">{svc.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border uppercase ${badgeClass}`}
                >
                  {svc.mode}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1 font-mono text-[11px] text-slate-700 pt-1 border-t border-emerald-100">
                <div>
                  <span className="text-slate-500 block">Calls</span>
                  <strong className="text-slate-900">{svc.calls}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Cache</span>
                  <strong className="text-emerald-800">{svc.cacheHits}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Latency</span>
                  <strong className="text-slate-900">{svc.avgLatencyMs}ms</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
