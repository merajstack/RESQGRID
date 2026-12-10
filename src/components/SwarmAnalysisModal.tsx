/** Centered opaque-backdrop modal showing multi-agent swarm analysis with yellow highlights for critical findings. */

import React, { useEffect } from 'react';
import { EventType, ReliefEvent, SimulationState, DispatchPlan } from '../lib/types';
import { SwarmBriefingData, ServiceSource } from '../lib/apiContract';
import { X, Zap, AlertTriangle, CheckCircle2, ShieldAlert, Truck, Activity } from 'lucide-react';

interface SwarmAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: ReliefEvent[];
  state: SimulationState;
  briefing?: (SwarmBriefingData & { source: ServiceSource }) | null;
}

export const SwarmAnalysisModal: React.FC<SwarmAnalysisModalProps> = ({
  isOpen,
  onClose,
  events,
  state,
  briefing,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hazardEvents = events.filter((e) => e.type === EventType.HAZARD_DETECTED);
  const dispatchEvents = events.filter((e) => e.type === EventType.DISPATCH_PROPOSED);
  const blockedSegments = hazardEvents.filter((e) => Boolean(e.payload.isBlocked));
  const highRiskSegments = hazardEvents.filter((e) => Number(e.payload.risk) >= 0.65);

  const proposedPlans = dispatchEvents
    .map((e) => ({
      plan: e.payload.plan as DispatchPlan,
      auditReason: String(e.payload.auditReason || ''),
    }))
    .filter((item) => Boolean(item.plan));

  const flaggedCount = proposedPlans.filter((p) => p.plan.needsApproval).length;
  const approvedCount = proposedPlans.length - flaggedCount;
  const criticalShelters = state.shelters.filter((s) => s.priority === 'CRITICAL');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-y-auto">
      <button
        type="button"
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-xs cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="swarm-modal-title"
        className="relative z-10 w-full max-w-3xl bg-white border-2 border-emerald-300 rounded-2xl shadow-2xl overflow-hidden my-auto"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-emerald-50 border-b border-emerald-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#34d399] text-[#052e16] flex items-center justify-center shadow-xs">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="swarm-modal-title" className="text-base font-bold text-slate-900">
                Multi-Agent Swarm Orchestration Analysis
              </h2>
              <p className="text-xs text-slate-600">
                Hazard Agent · Triage Agent · Supply Matcher · Dispatcher · Auditor Gate
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close swarm analysis modal"
            className="p-2 rounded-xl bg-white hover:bg-emerald-100 text-slate-700 border border-emerald-200 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Yellow Highlighted Executive Alert Banner */}
          <div className="p-4 rounded-xl bg-yellow-100 border-2 border-yellow-400 text-yellow-950 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4 text-yellow-800 shrink-0" />
              <span>Important Swarm Findings</span>
            </div>
            <p className="text-xs leading-relaxed">
              Evaluated{' '}
              <mark className="bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.5 rounded">
                {hazardEvents.length} road corridors
              </mark>{' '}
              at{' '}
              <mark className="bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.5 rounded">
                {state.rainfallMm} mm rainfall
              </mark>{' '}
              and{' '}
              <mark className="bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.5 rounded">
                {state.riverLevelM.toFixed(1)} m river level
              </mark>
              . Detected{' '}
              <mark className="bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.5 rounded">
                {highRiskSegments.length} high-risk segments
              </mark>{' '}
              ({blockedSegments.length} blocked) and prioritized{' '}
              <mark className="bg-yellow-300 text-yellow-950 font-bold px-1.5 py-0.5 rounded">
                {criticalShelters.length} CRITICAL shelters
              </mark>
              .
            </p>
            {briefing && (
              <div className="pt-2 mt-2 border-t border-yellow-300 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <strong className="text-yellow-950">
                    AI Swarm Briefing: {briefing.headline}
                  </strong>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-yellow-300 text-yellow-950 font-bold">
                    source: {briefing.source}
                  </span>
                </div>
                <p className="text-yellow-900">Action: {briefing.recommendedAction}</p>
              </div>
            )}
          </div>

          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-slate-600 block">Events Emitted</span>
              <strong className="text-lg font-mono text-slate-900">{events.length}</strong>
            </div>
            <div className="p-3 rounded-xl bg-yellow-50 border border-yellow-300">
              <span className="text-yellow-900 font-medium block">High-Risk Routes</span>
              <strong className="text-lg font-mono text-yellow-950">
                {highRiskSegments.length}
              </strong>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-slate-600 block">Auto-Approved</span>
              <strong className="text-lg font-mono text-emerald-800">{approvedCount}</strong>
            </div>
            <div className="p-3 rounded-xl bg-yellow-100 border border-yellow-400">
              <span className="text-yellow-950 font-semibold block">Human Audit Needed</span>
              <strong className="text-lg font-mono text-yellow-950">{flaggedCount}</strong>
            </div>
          </div>

          {/* Agent-by-Agent Analysis */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-emerald-700" />
              Dispatch & Auditor Gate Breakdown
            </h3>

            {proposedPlans.length === 0 ? (
              <div className="p-4 rounded-xl bg-yellow-50 border border-yellow-300 text-yellow-950 text-xs">
                No new dispatch plans were generated (all available vehicles may already be assigned
                or pending audit).
              </div>
            ) : (
              <div className="space-y-2.5">
                {proposedPlans.map(({ plan, auditReason }) => (
                  <div
                    key={plan.id}
                    className={`p-4 rounded-xl border text-xs space-y-1.5 ${
                      plan.needsApproval
                        ? 'bg-yellow-50 border-yellow-400 text-yellow-950'
                        : 'bg-emerald-50/70 border-emerald-200 text-slate-800'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-bold text-slate-900">{plan.id}</span>
                      {plan.needsApproval ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-300 text-yellow-950 font-bold">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          HIGHLIGHTED: Requires Human Audit (Risk {plan.maxRouteRisk.toFixed(2)})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-200 text-emerald-950 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Cleared (Risk {plan.maxRouteRisk.toFixed(2)})
                        </span>
                      )}
                    </div>
                    <p>
                      Assigns <strong className="font-semibold">{plan.vehicleId}</strong> with{' '}
                      <mark className="bg-yellow-200 text-yellow-950 font-semibold px-1 rounded">
                        {plan.quantity}kg {plan.supplyType}
                      </mark>{' '}
                      to <strong className="font-mono">{plan.shelterId}</strong> from{' '}
                      <strong className="font-mono">{plan.supplierId}</strong>.
                    </p>
                    <p className="text-[11px] opacity-90">Auditor Note: {auditReason}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Generated Agent Event Stream (hidden from main page, shown here on orchestration run) */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-700" />
              Orchestration Event Trace ({events.length})
            </h3>
            <div className="bg-slate-50 border border-emerald-200 rounded-xl p-3 max-h-48 overflow-y-auto space-y-2 font-mono text-[11px]">
              {events.map((ev) => (
                <div
                  key={ev.id}
                  className="p-2 bg-white border border-emerald-100 rounded-lg flex flex-wrap items-center justify-between gap-2"
                >
                  <span className="font-bold text-emerald-800">{ev.type}</span>
                  <span className="text-slate-600 truncate max-w-md">
                    {JSON.stringify(ev.payload)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-emerald-50/70 border-t border-emerald-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#34d399] hover:bg-[#10b981] text-[#052e16] text-xs font-bold rounded-xl transition-colors cursor-pointer shadow-xs"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
};
