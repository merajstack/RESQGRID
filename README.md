# Relief Swarm (RESQGRID)

> "AI-powered emergency response and supply chain coordination platform" that helps manage "the distribution of essential supplies during emergencies" such as floods and natural disasters. It must: (1) "continuously monitor weather conditions and vehicle locations", (2) "identify available supplies from regional suppliers", (3) "determine safe delivery routes around affected areas", (4) "autonomously coordinate relief orders and deliveries", (5) through "a collaborative network of specialised AI agents".

## Problem Statement Alignment

| Clause | Feature | File | Test |
|---|---|---|---|
| `continuously monitor weather conditions and vehicle locations` | Weather & Vehicle Monitoring | `src/hooks/useSimulationClock.ts` | `tests/alignment.test.ts` |
| `identify available supplies from regional suppliers` | Regional Supplier Availability | `src/lib/agents/supply.ts` | `tests/relief.test.ts` |
| `determine safe delivery routes around affected areas` | Safe Delivery Routes | `src/lib/services/routing.ts` | `tests/services.test.ts` |
| `autonomously coordinate relief orders and deliveries` | Autonomous Relief Orders & Deliveries | `src/lib/agents/dispatcher.ts` | `tests/alignment.test.ts` |
| `a collaborative network of specialised AI agents` | Specialised AI Agent Network | `src/lib/agents/index.ts` | `tests/relief.test.ts` |

## Evaluation Map

| Parameter | Key Files |
|---|---|
| **Code Quality** | `tsconfig.json`, `eslint.config.mjs`, `.prettierrc`, `src/lib/constants.ts`, `src/hooks/*`, `src/components/ErrorBoundary.tsx` |
| **Security** | `src/lib/server/geminiProxy.ts`, `vercel.json`, `server.ts`, `api/gemini.ts` |
| **Efficiency** | `src/lib/services/routing.ts`, `src/lib/services/googleMapsServices.ts`, `src/App.tsx` (lazy-loaded splash & gallery) |
| **Testing** | `tests/relief.test.ts`, `tests/services.test.ts`, `tests/ui.test.tsx`, `tests/alignment.test.ts` |
| **Accessibility** | `src/index.css`, `src/components/ProblemStatementCoverage.tsx`, `src/components/SwarmAnalysisModal.tsx` |
| **Problem Statement Alignment** | `src/lib/problemStatement.ts`, `docs/REQUIREMENTS_TRACE.md`, `src/components/ChallengesStrip.tsx` |
| **Google Services** | `src/lib/services/llm.ts`, `src/lib/services/maps.ts`, `src/lib/services/routing.ts`, `src/lib/services/googleMapsServices.ts`, `src/components/GoogleServicesStatusPanel.tsx` |

## Google Services Usage

- **Gemini API (`/api/gemini` -> `src/lib/server/geminiProxy.ts`):** Server-side proxy using `responseSchema` for `parse_request` and `swarm_briefing`, plus `explain_decision`, `translate_message` (English/Telugu/Hindi), and `sitrep`. Every response returns `source: "gemini" | "fallback"`.
- **Google Maps JS API (`src/lib/services/maps.ts`, `routing.ts`, `googleMapsServices.ts`):** Live `hybrid` map rendering, `DirectionsService` (`provideRouteAlternatives: true`), `ElevationService`, `Geocoder`, and `DistanceMatrixService` with caching and deterministic fallbacks.

## Verification

```bash
bun run verify
```
