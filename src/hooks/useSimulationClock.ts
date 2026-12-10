/** Continuous monitoring simulation clock: advances weather, vehicle movement, hazard scoring, and replanning. */

import { useEffect, useRef, useState } from 'react';
import { SIMULATION_TICK_MS_BASE } from '../lib/constants';
import { createEvent } from '../lib/events';
import { runAgentOrchestration } from '../lib/agents/index';
import { EventType, ReliefEvent, SimulationState } from '../lib/types';

export type ClockSpeed = 1 | 2 | 4;

export interface SimulationClockControls {
  isRunning: boolean;
  speed: ClockSpeed;
  tickCount: number;
  toggleRunning: () => void;
  setSpeed: (speed: ClockSpeed) => void;
}

/** Drive continuous monitoring ticks that update weather, hazards, and agent orchestration. */
export function useSimulationClock(
  state: SimulationState,
  dispatch: React.Dispatch<ReliefEvent>
): SimulationClockControls {
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState<ClockSpeed>(1);
  const [tickCount, setTickCount] = useState(0);
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setIsRunning(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const intervalMs = Math.max(400, Math.round(SIMULATION_TICK_MS_BASE / speed));
    const id = window.setInterval(() => {
      const current = stateRef.current;
      const nextRainfall = Math.min(350, Number((current.rainfallMm + 3.5).toFixed(1)));
      const nextRiverLevel = Number((45 + nextRainfall / 20).toFixed(2));

      dispatch(
        createEvent(EventType.RAINFALL_UPDATE, {
          rainfallMm: nextRainfall,
          riverLevelM: nextRiverLevel,
        })
      );

      const events = runAgentOrchestration({
        ...current,
        rainfallMm: nextRainfall,
        riverLevelM: nextRiverLevel,
      });
      for (const ev of events) {
        dispatch(ev);
      }

      setTickCount((c) => c + 1);
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [isRunning, speed, dispatch]);

  return {
    isRunning,
    speed,
    tickCount,
    toggleRunning: () => setIsRunning((prev) => !prev),
    setSpeed,
  };
}
