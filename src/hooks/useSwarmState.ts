/** Custom hook managing Relief Swarm state, orchestration modal, and Gemini swarm briefing. */

import { useCallback, useReducer, useState } from 'react';
import { DEFAULT_SCENARIO_SEED } from '../lib/constants';
import { ServiceSource, SwarmBriefingData } from '../lib/apiContract';
import { runAgentOrchestration } from '../lib/agents/index';
import { createEvent } from '../lib/events';
import { simulationReducer } from '../lib/reducer';
import { callGeminiService } from '../lib/services/llm';
import { clearSavedState, loadSavedState } from '../lib/storage';
import { DispatchPlan, EventType, ReliefEvent } from '../lib/types';
import { usePersistence } from './usePersistence';
import { useSimulationClock } from './useSimulationClock';

export function useSwarmState() {
  const [state, dispatch] = useReducer(simulationReducer, undefined, loadSavedState);
  const [swarmModalOpen, setSwarmModalOpen] = useState(false);
  const [lastOrchestrationEvents, setLastOrchestrationEvents] = useState<ReliefEvent[]>([]);
  const [swarmBriefing, setSwarmBriefing] = useState<
    (SwarmBriefingData & { source: ServiceSource }) | null
  >(null);

  usePersistence(state, dispatch);
  const clock = useSimulationClock(state, dispatch);

  const dispatchEvent = useCallback((type: EventType, payload: Record<string, unknown>) => {
    dispatch(createEvent(type, payload));
  }, []);

  const handleRunSwarm = useCallback(() => {
    const events = runAgentOrchestration(state);
    for (const ev of events) {
      dispatch(ev);
    }
    setLastOrchestrationEvents(events);
    setSwarmModalOpen(true);

    const blockedCount = events.filter(
      (e) => e.type === EventType.HAZARD_DETECTED && Boolean(e.payload['isBlocked'])
    ).length;
    const flaggedCount = events.filter(
      (e) =>
        e.type === EventType.DISPATCH_PROPOSED &&
        Boolean((e.payload['plan'] as DispatchPlan | undefined)?.needsApproval)
    ).length;

    void callGeminiService<SwarmBriefingData>('swarm_briefing', {
      blockedCount,
      flaggedCount,
      rainfallMm: state.rainfallMm,
      riverLevelM: state.riverLevelM,
    }).then((res) => {
      if (res.success && res.data) {
        setSwarmBriefing({ ...res.data, source: res.source });
      }
    });
  }, [state]);

  const handleReset = useCallback(() => {
    clearSavedState();
    setSwarmModalOpen(false);
    setLastOrchestrationEvents([]);
    setSwarmBriefing(null);
    dispatch(createEvent(EventType.SIMULATION_RESET, { seed: DEFAULT_SCENARIO_SEED }));
  }, []);

  const handleApprovePlan = useCallback(
    (planId: string, approved: boolean) => {
      dispatchEvent(EventType.HUMAN_APPROVAL, { planId, approved });
    },
    [dispatchEvent]
  );

  return {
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
  };
}
