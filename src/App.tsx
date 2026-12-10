/** Relief Swarm: AI Emergency Response & Supply Chain Coordination Platform. */

import React, { useReducer, useEffect } from 'react';
import { loadSavedState, saveState, clearSavedState } from './lib/storage';
import { simulationReducer } from './lib/reducer';
import { createEvent } from './lib/events';
import { EventType } from './lib/types';
import { MapPanel } from './components/MapPanel';
import { SimulateEventPanel } from './components/SimulateEventPanel';
import { AgentFeed } from './components/AgentFeed';
import { DecisionCards } from './components/DecisionCards';
import { ApprovalQueue } from './components/ApprovalQueue';
import { KpiPanel } from './components/KpiPanel';
import { ShieldAlert, RefreshCw, Zap, Layers, Map, MessageSquare, CheckSquare, BarChart2 } from 'lucide-react';
import { runAgentOrchestration } from './lib/agents/index';

export default function App() {
  const [state, dispatch] = useReducer(simulationReducer, loadSavedState());

  // Load persisted state & sync across tabs via storage event
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'relief_swarm_state_v1' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.version === 1) {
            dispatch(createEvent(EventType.SIMULATION_RESET, { seed: 2026 })); // reload
          }
        } catch (err) {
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
  };

  const handleReset = () => {
    const fresh = clearSavedState();
    dispatch(createEvent(EventType.SIMULATION_RESET, { seed: 2026 }));
  };

  const handleApprovePlan = (planId: string, approved: boolean) => {
    dispatchEvent(EventType.HUMAN_APPROVAL, { planId, approved });
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[var(--accent)] selection:text-white">
      {/* Skip-to-content link for accessibility */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Semantic Header */}
      <header className="border-b border-[var(--border-color)] bg-[var(--bg-surface)]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)] flex items-center justify-center text-white shadow-lg shadow-cyan-900/50">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white m-0">Relief Swarm</h1>
              <p className="text-xs text-[var(--text-muted)] m-0">AI Emergency Response & Supply Chain Coordination Platform</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleRunSwarm}
              className="px-4 py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-2 shadow-lg shadow-cyan-900/30 cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              <span>Run Swarm Orchestration</span>
            </button>
            <button
              onClick={handleReset}
              className="px-4 py-2.5 bg-[var(--bg-card)] hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-[var(--border-color)] transition-all flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset Scenario</span>
            </button>
          </div>
        </div>
      </header>

      {/* Semantic Navigation */}
      <nav aria-label="Main Navigation" className="border-b border-[var(--border-color)] bg-[var(--bg-card)]/40 px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-6 text-xs font-medium text-[var(--text-muted)] overflow-x-auto">
          <a href="#map-section-heading" className="hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5">
            <Map className="w-3.5 h-3.5" /> Sector Map
          </a>
          <a href="#simulate-heading" className="hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Simulate & SMS Parser
          </a>
          <a href="#decisions-heading" className="hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" /> AI Decisions
          </a>
          <a href="#approval-heading" className="hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5">
            <CheckSquare className="w-3.5 h-3.5" /> Auditor Queue
          </a>
          <a href="#kpi-heading" className="hover:text-white transition-colors whitespace-nowrap flex items-center gap-1.5">
            <BarChart2 className="w-3.5 h-3.5" /> KPI & Metrics
          </a>
        </div>
      </nav>

      {/* Semantic Main Content & Aside */}
      <div id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <main className="lg:col-span-2 space-y-6">
          <MapPanel state={state} />
          <SimulateEventPanel state={state} dispatchEvent={dispatchEvent} />
          <DecisionCards dispatchPlans={state.dispatchPlans} />
          <ApprovalQueue approvalQueue={state.approvalQueue} onApprove={handleApprovePlan} />
          <KpiPanel state={state} />
        </main>

        <aside aria-label="Live Telemetry Sidebar" className="space-y-6">
          <AgentFeed eventLog={state.eventLog} />
        </aside>
      </div>

      {/* Semantic Footer */}
      <footer className="border-t border-[var(--border-color)] bg-[var(--bg-surface)] py-6 px-6 text-center text-xs text-[var(--text-muted)]">
        <p>Relief Swarm Platform · Godavari Flood Emergency Response Coordination & Multi-Agent Swarm</p>
      </footer>
    </div>
  );
}
