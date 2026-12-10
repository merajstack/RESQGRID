/** Single source of truth for Relief Swarm problem statement clauses and context challenges. */

export interface ProblemStatementEntry {
  readonly id: string;
  readonly kind: 'core' | 'challenge';
  readonly phrase: string;
  readonly feature: string;
  readonly whatItDoes: string;
  readonly agentOrModule: string;
  readonly file: string;
  readonly testFile: string;
  readonly anchorId: string;
}

export const PROBLEM_STATEMENT_QUOTE =
  'AI-powered emergency response and supply chain coordination platform that helps manage the distribution of essential supplies during emergencies such as floods and natural disasters.';

export const PROBLEM_STATEMENT_CORE_CLAUSES: readonly ProblemStatementEntry[] = [
  {
    id: 'clause-1-continuous-monitoring',
    kind: 'core',
    phrase: 'continuously monitor weather conditions and vehicle locations',
    feature: 'Weather & Vehicle Monitoring',
    whatItDoes:
      'Simulation clock ticks advance rainfall/river levels, update vehicle telemetry, and recompute segment hazard risk.',
    agentOrModule: 'weatherMonitor / useSimulationClock',
    file: 'src/hooks/useSimulationClock.ts',
    testFile: 'tests/alignment.test.ts',
    anchorId: 'weather-vehicle-monitoring',
  },
  {
    id: 'clause-2-regional-suppliers',
    kind: 'core',
    phrase: 'identify available supplies from regional suppliers',
    feature: 'Regional Supplier Availability',
    whatItDoes:
      'SupplyScout scores active regional depots by inventory and Haversine proximity, falling back when stock runs out.',
    agentOrModule: 'supplyScout / findBestSupplier',
    file: 'src/lib/agents/supply.ts',
    testFile: 'tests/relief.test.ts',
    anchorId: 'regional-supplier-availability',
  },
  {
    id: 'clause-3-safe-routes',
    kind: 'core',
    phrase: 'determine safe delivery routes around affected areas',
    feature: 'Safe Delivery Routes',
    whatItDoes:
      'RouteGuardian evaluates Google Directions alternatives, ElevationService terrain, and hazard polygons to avoid flood zones.',
    agentOrModule: 'routeGuardian / GoogleDirectionsProvider',
    file: 'src/lib/services/routing.ts',
    testFile: 'tests/services.test.ts',
    anchorId: 'safe-delivery-routes',
  },
  {
    id: 'clause-4-autonomous-coordination',
    kind: 'core',
    phrase: 'autonomously coordinate relief orders and deliveries',
    feature: 'Autonomous Relief Orders & Deliveries',
    whatItDoes:
      'ReliefDispatcher matches prioritized shelter demand to vehicles and suppliers, emitting dispatch orders and driver instructions.',
    agentOrModule: 'reliefDispatcher / generateDispatchPlans',
    file: 'src/lib/agents/dispatcher.ts',
    testFile: 'tests/alignment.test.ts',
    anchorId: 'autonomous-relief-orders',
  },
  {
    id: 'clause-5-specialised-agents',
    kind: 'core',
    phrase: 'a collaborative network of specialised AI agents',
    feature: 'Specialised AI Agent Network',
    whatItDoes:
      'Orchestrates hazard, triage, supply, dispatch, and safety auditor agents with human-in-the-loop gating for high-risk plans.',
    agentOrModule: 'safetyAuditor / runAgentOrchestration',
    file: 'src/lib/agents/index.ts',
    testFile: 'tests/relief.test.ts',
    anchorId: 'specialised-ai-agents',
  },
] as const;

export const PROBLEM_STATEMENT_CHALLENGES: readonly ProblemStatementEntry[] = [
  {
    id: 'challenge-damaged-infrastructure',
    kind: 'challenge',
    phrase: 'damaged infrastructure',
    feature: 'Bridge & Road Closure Detection',
    whatItDoes:
      'Flags blocked road segments and triggers automatic rerouting around damaged approaches.',
    agentOrModule: 'hazard.ts',
    file: 'src/lib/agents/hazard.ts',
    testFile: 'tests/relief.test.ts',
    anchorId: 'safe-delivery-routes',
  },
  {
    id: 'challenge-disrupted-routes',
    kind: 'challenge',
    phrase: 'disrupted transportation routes',
    feature: 'Multi-Route Hazard Rerouting',
    whatItDoes:
      'Scores alternative corridors against flood polygons and selects the lowest-risk bypass.',
    agentOrModule: 'routing.ts',
    file: 'src/lib/services/routing.ts',
    testFile: 'tests/services.test.ts',
    anchorId: 'safe-delivery-routes',
  },
  {
    id: 'challenge-limited-resources',
    kind: 'challenge',
    phrase: 'limited resources',
    feature: 'Regional Supplier Fallback',
    whatItDoes:
      'Automatically switches to secondary regional depots when the nearest supplier is depleted.',
    agentOrModule: 'supply.ts',
    file: 'src/lib/agents/supply.ts',
    testFile: 'tests/relief.test.ts',
    anchorId: 'regional-supplier-availability',
  },
  {
    id: 'challenge-rapidly-changing-conditions',
    kind: 'challenge',
    phrase: 'rapidly changing conditions',
    feature: 'Continuous Simulation Clock & Replan',
    whatItDoes:
      'Advances rainfall and river levels each tick and automatically replans, audits, and dispatches.',
    agentOrModule: 'useSimulationClock.ts',
    file: 'src/hooks/useSimulationClock.ts',
    testFile: 'tests/alignment.test.ts',
    anchorId: 'weather-vehicle-monitoring',
  },
] as const;
