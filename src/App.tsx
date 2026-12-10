/** Relief Swarm: AI Emergency Response & Supply Chain Coordination Platform. */

import React, { useReducer, useEffect, useState } from 'react';
import { loadSavedState, saveState, clearSavedState } from './lib/storage';
import { simulationReducer } from './lib/reducer';
import { createEvent } from './lib/events';
import { EventType, ReliefEvent } from './lib/types';
import { MapPanel } from './components/MapPanel';
import { DisasterGallerySection } from './components/DisasterGallerySection';
import { SimulateEventPanel } from './components/SimulateEventPanel';
import { DecisionCards } from './components/DecisionCards';
import { ApprovalQueue } from './components/ApprovalQueue';
import { KpiPanel } from './components/KpiPanel';
import { SwarmAnalysisModal } from './components/SwarmAnalysisModal';
import { OpeningRouteSplash } from './components/OpeningRouteSplash';
import {
  ShieldAlert,
  RefreshCw,
  Zap,
  Layers,
  Map,
  MessageSquare,
  CheckSquare,
  BarChart2,
  Droplets,
  Waves,
  Truck,
  Camera,
} from 'lucide-react';
import { runAgentOrchestration } from './lib/agents/index';

const NAV_SECTIONS = [
  { href: '#map-section-heading', label: 'Sector Map', icon: Map },
  { href: '#disasters-heading', label: 'Disaster Gallery', icon: Camera },
  { href: '#simulate-heading', label: 'Simulate & SMS Parser', icon: MessageSquare },
  { href: '#decisions-heading', label: 'AI Decisions', icon: Layers },
  { href: '#approval-heading', label: 'Auditor Queue', icon: CheckSquare },
  { href: '#kpi-heading', label: 'KPI & Metrics', icon: BarChart2 },
];

export default function App() {
  const [state, dispatch] = useReducer(simulationReducer, loadSavedState());
  const [showIntro, setShowIntro] = useState(true);
  const [swarmModalOpen, setSwarmModalOpen] = useState(false);
  const [lastOrchestrationEvents, setLastOrchestrationEvents] = useState<ReliefEvent[]>([]);

  // Load persisted state & sync across tabs via storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'relief_swarm_state_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.version === 1) {
            dispatch(createEvent(EventType.SIMULATION_RESET, { seed: 2026 }));
          }
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  // Save state on change
  useEffect(() => {
    saveState(state);
  }, [state]);

  const dispatchEvent = (type: EventType, payload: Record<string, any>) => {
    dispatch(createEvent(type, payload));
  };

  const handleRunSwarm = () => {
    const events = runAgentOrchestration(state);
    for (const ev of events) {
      dispatch(ev);
    }
    setLastOrchestrationEvents(events);
    setSwarmModalOpen(true);
  };

  const handleReset = () => {
    clearSavedState();
    setSwarmModalOpen(false);
    setLastOrchestrationEvents([]);
    dispatch(createEvent(EventType.SIMULATION_RESET, { seed: 2026 }));
  };

  const handleApprovePlan = (planId: string, approved: boolean) => {
    dispatchEvent(EventType.HUMAN_APPROVAL, { planId, approved });
  };

  const activeVehicles = state.vehicles.filter((v) => v.status !== 'MAINTENANCE').length;

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[#34d399] selection:text-[#052e16]">
      {showIntro && <OpeningRouteSplash onComplete={() => setShowIntro(false)} />}
      {/* Skip-to-content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* White & Mint Green Navbar */}
      <header className="border-b border-emerald-200 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-2xs">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#34d399] flex items-center justify-center text-[#052e16] shadow-sm shadow-emerald-200">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900 m-0">Relief Swarm</h1>
              <p className="text-xs text-slate-600 m-0">AI Emergency Response & Supply Chain Platform</p>
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleRunSwarm}
              className="px-4 py-2.5 bg-[#34d399] hover:bg-[#10b981] text-[#052e16] text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm shadow-emerald-200 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Run Swarm Orchestration</span>
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-semibold rounded-xl border border-emerald-300 transition-all flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 text-emerald-700" />
              <span>Reset Scenario</span>
            </button>
          </div>
        </div>

        {/* Single-Page Section Navigation Bar */}
        <nav aria-label="Main Navigation" className="border-t border-emerald-100 bg-emerald-50/60 px-6 py-2">
          <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/90 text-slate-700 hover:bg-[#34d399] hover:text-[#052e16] border border-emerald-200/80 transition-all whitespace-nowrap flex items-center gap-1.5"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.href === '#approval-heading' && state.approvalQueue.length > 0 && (
                    <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-amber-100 text-amber-900 font-bold">
                      {state.approvalQueue.length}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Live Sector Status Strip */}
      <div className="bg-white border-b border-emerald-100 px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
              <Droplets className="w-3.5 h-3.5 text-emerald-700" />
              Rainfall: <strong className="font-mono">{state.rainfallMm} mm</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
              <Waves className="w-3.5 h-3.5 text-emerald-700" />
              Godavari Level: <strong className="font-mono">{state.riverLevelM.toFixed(1)} m</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium">
              <Truck className="w-3.5 h-3.5 text-emerald-700" />
              Active Fleet: <strong className="font-mono">{activeVehicles} units</strong>
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-emerald-800 font-semibold">
            <ShieldAlert className="w-3.5 h-3.5" />
            Godavari Basin Command View
          </span>
        </div>
      </div>

      {/* Full-Width Single-Page Main Content (Agent Activity Feed hidden until Run Swarm Orchestration) */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        <MapPanel state={state} />
        <DisasterGallerySection />
        <SimulateEventPanel state={state} dispatchEvent={dispatchEvent} />
        <DecisionCards dispatchPlans={state.dispatchPlans} />
        <ApprovalQueue approvalQueue={state.approvalQueue} onApprove={handleApprovePlan} />
        <KpiPanel state={state} />
      </main>

      {/* White & Mint Green Footer */}
      <footer className="border-t border-emerald-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#34d399] flex items-center justify-center text-[#052e16]">
                <ShieldAlert className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-900 text-sm">Relief Swarm</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Godavari Basin flood emergency coordination platform powered by real-time GIS telemetry, Gemini AI SMS parsing, and deterministic multi-agent routing.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">Sections</h2>
            <ul className="space-y-2 text-xs">
              {NAV_SECTIONS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-slate-700 hover:text-emerald-800 font-medium">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">System Readiness</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">Google Maps GIS</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">Gemini AI Parser</span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">Swarm Engine v1</span>
            </div>
            <p className="text-xs text-slate-600">
              Bhadrachalam Operations Sector · Deterministic Audit Mode Active
            </p>
          </div>
        </div>

        <div className="border-t border-emerald-100 bg-emerald-50/70 py-4 px-6 text-center text-xs text-slate-700">
          <p className="m-0">
            Relief Swarm Platform · Mint Command Interface · Godavari Flood Emergency Response Coordination
          </p>
        </div>
      </footer>

      {/* Swarm Orchestration Popup Analysis Modal */}
      <SwarmAnalysisModal
        isOpen={swarmModalOpen}
        onClose={() => setSwarmModalOpen(false)}
        events={lastOrchestrationEvents}
        state={state}
      />
    </div>
  );
}
