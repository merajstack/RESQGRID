# Requirements Traceability Matrix

| Clause / Challenge | Feature | Implementing File | Test File |
|---|---|---|---|
| `continuously monitor weather conditions and vehicle locations` | Weather & Vehicle Monitoring | `src/hooks/useSimulationClock.ts` | `tests/alignment.test.ts` |
| `identify available supplies from regional suppliers` | Regional Supplier Availability | `src/lib/agents/supply.ts` | `tests/relief.test.ts` |
| `determine safe delivery routes around affected areas` | Safe Delivery Routes | `src/lib/services/routing.ts` | `tests/services.test.ts` |
| `autonomously coordinate relief orders and deliveries` | Autonomous Relief Orders & Deliveries | `src/lib/agents/dispatcher.ts` | `tests/alignment.test.ts` |
| `a collaborative network of specialised AI agents` | Specialised AI Agent Network | `src/lib/agents/index.ts` | `tests/relief.test.ts` |
| `damaged infrastructure` | Bridge & Road Closure Detection | `src/lib/agents/hazard.ts` | `tests/relief.test.ts` |
| `disrupted transportation routes` | Multi-Route Hazard Rerouting | `src/lib/services/routing.ts` | `tests/services.test.ts` |
| `limited resources` | Regional Supplier Fallback | `src/lib/agents/supply.ts` | `tests/relief.test.ts` |
| `rapidly changing conditions` | Continuous Simulation Clock & Replan | `src/hooks/useSimulationClock.ts` | `tests/alignment.test.ts` |
