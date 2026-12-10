# Relief Swarm Architecture

## Data-Flow Diagram

```mermaid
flowchart LR
  UI["React UI & Simulation Clock"] -->|ReliefEvent| Reducer["Pure Reducer (reducer.ts)"]
  UI -->|Trigger / Tick| Agents["Specialised AI Agents (index.ts)"]
  Agents -->|Hazard, Triage, Supply, Dispatch, Audit| Events["Emitted ReliefEvents"]
  Events --> Reducer
  Reducer -->|Immutable SimulationState| UI
  Reducer -->|Debounced Persist| Storage["localStorage (storage.ts)"]
  UI -->|SMS / Briefing| Proxy["/api/gemini (geminiProxy.ts)"]
  UI -->|Maps / Routes / Elevation / ETA| GMaps["Google Maps JS API + Fallbacks"]
```

## Architecture Decision Records (ADRs)

### ADR-001: Pure-Function Agents
- **Decision:** All domain agents (`hazard.ts`, `triage.ts`, `supply.ts`, `dispatcher.ts`, `auditor.ts`) are pure functions `(state) -> events/plans` with deterministic outputs.
- **Why:** Enables 100% reproducible scenario replay, property-based testing (`fast-check`), and zero side-effect coupling.

### ADR-002: Client-Side `localStorage` Persistence
- **Decision:** State persists in `localStorage` (`relief_swarm_state_v1`) with schema validation and corrupt-payload fallback, rather than an external database.
- **Why:** Satisfies zero-env-var deployment and instant offline-resilient recovery.

### ADR-003: LLM Never Decides Safety
- **Decision:** Gemini (`/api/gemini`) only parses unstructured SMS text and generates explanations/briefings. Route safety gating is enforced exclusively by deterministic `auditDispatchPlan` in `auditor.ts`.
- **Why:** Prevents prompt-injection or model hallucination from bypassing human-in-the-loop safety gates.
