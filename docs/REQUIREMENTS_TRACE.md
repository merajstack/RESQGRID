# Requirements Traceability Matrix

This document maps each clause of the problem statement to the implementing source code file and the corresponding automated unit/UI test that proves its correctness.

| Problem Statement Clause | Implementing File(s) | Verifying Test |
| :--- | :--- | :--- |
| **Monitor Weather & River Levels** | `src/lib/agents/hazard.ts`, `src/lib/simulator.ts`, `src/components/SimulateEventPanel.tsx` | `tests/relief.test.ts` (Tests 15, 26) |
| **Track Vehicle Locations & Telemetry** | `src/lib/simulator.ts`, `src/components/MapPanel.tsx` | `tests/relief.test.ts` (Test 11) |
| **Find Regional Supplies & Inventory** | `src/lib/agents/supply.ts`, `src/lib/simulator.ts` | `tests/relief.test.ts` (Tests 16, 17, 21) |
| **Determine Safe Routes Around Hazards** | `src/lib/agents/hazard.ts`, `src/lib/geo.ts`, `src/lib/services/routing.ts` | `tests/relief.test.ts` (Test 9), `tests/services.test.ts` (Test 3) |
| **Autonomously Coordinate Relief Orders** | `src/lib/agents/dispatcher.ts`, `src/lib/agents/index.ts`, `src/lib/reducer.ts` | `tests/relief.test.ts` (Tests 13, 24, 25) |
| **Collaborating Specialised Agents** | `src/lib/agents/hazard.ts`, `src/lib/agents/supply.ts`, `src/lib/agents/triage.ts`, `src/lib/agents/dispatcher.ts`, `src/lib/agents/auditor.ts`, `src/lib/agents/index.ts` | `tests/relief.test.ts` (Tests 15-20) |
| **Gemini AI Integration & Fallbacks** | `server.ts`, `src/lib/services/llm.ts`, `src/components/SimulateEventPanel.tsx` | `tests/services.test.ts` (Tests 1, 2) |
| **Google Maps Routing & Fallbacks** | `src/lib/services/maps.ts`, `src/lib/services/routing.ts` | `tests/services.test.ts` (Tests 4, 5) |
| **Accessibility & WCAG AA Compliance** | `src/App.tsx`, `src/components/*.tsx`, `src/index.css` | `tests/ui.test.tsx` (Tests 1, 2, 3) |
