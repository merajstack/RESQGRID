/** Relief Swarm: AI Emergency Response & Supply Chain Coordination Platform. */

import React, { Suspense, lazy, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { SimulationClockBar } from './components/SimulationClockBar';
import { MapPanel } from './components/MapPanel';
import { ProblemStatementCoverage } from './components/ProblemStatementCoverage';
import { ChallengesStrip } from './components/ChallengesStrip';
import { GoogleServicesStatusPanel } from './components/GoogleServicesStatusPanel';
import { SimulateEventPanel } from './components/SimulateEventPanel';
import { DecisionCards } from './components/DecisionCards';
import { ApprovalQueue } from './components/ApprovalQueue';
import { KpiPanel } from './components/KpiPanel';
import { Footer } from './components/Footer';
import { useSwarmState } from './hooks/useSwarmState';

const SwarmAnalysisModal = lazy(() =>
  import('./components/SwarmAnalysisModal').then((m) => ({ default: m.SwarmAnalysisModal }))
);

const OpeningRouteSplash = lazy(() =>
  import('./components/OpeningRouteSplash').then((m) => ({ default: m.OpeningRouteSplash }))
);
const DisasterGallerySection = lazy(() =>
  import('./components/DisasterGallerySection').then((m) => ({ default: m.DisasterGallerySection }))
);

export default function App() {
  const {
    state,
    clock,
    swarmModalOpen,
    setSwarmModalOpen,
    lastOrchestrationEvents,
    swarmBriefing,
    dispatchEvent,
    handleRunSwarm,
    handleReset,
    handleApprovePlan,
  } = useSwarmState();

  const [showIntro, setShowIntro] = useState(true);
  const activeVehicles = state.vehicles.filter((v) => v.status !== 'MAINTENANCE').length;

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col font-sans selection:bg-[#34d399] selection:text-[#052e16]">
        {showIntro && (
          <Suspense fallback={null}>
            <OpeningRouteSplash onComplete={() => setShowIntro(false)} />
          </Suspense>
        )}

        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <Navbar
          pendingApprovals={state.approvalQueue.length}
          onRunSwarm={handleRunSwarm}
          onReset={handleReset}
        />

        <SimulationClockBar
          rainfallMm={state.rainfallMm}
          riverLevelM={state.riverLevelM}
          activeVehicles={activeVehicles}
          clock={clock}
        />

        <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
          <MapPanel state={state} />
          <SimulateEventPanel state={state} dispatchEvent={dispatchEvent} />
          <DecisionCards dispatchPlans={state.dispatchPlans} />
          <ApprovalQueue approvalQueue={state.approvalQueue} onApprove={handleApprovePlan} />
          <KpiPanel state={state} />
          <Suspense fallback={null}>
            <DisasterGallerySection />
          </Suspense>
          <GoogleServicesStatusPanel />
          <ChallengesStrip />
          <ProblemStatementCoverage
            tickCount={clock.tickCount}
            dispatchCount={state.dispatchPlans.length}
            pendingAudits={state.approvalQueue.length}
          />
        </main>

        <Footer />

        {swarmModalOpen && (
          <Suspense fallback={null}>
            <SwarmAnalysisModal
              isOpen={swarmModalOpen}
              onClose={() => setSwarmModalOpen(false)}
              events={lastOrchestrationEvents}
              state={state}
              briefing={swarmBriefing}
            />
          </Suspense>
        )}
      </div>
    </ErrorBoundary>
  );
}
