/** Custom hook for localStorage persistence and cross-tab state synchronization. */

import { useEffect } from 'react';
import { STORAGE_KEY, DEFAULT_SCENARIO_SEED } from '../lib/constants';
import { createEvent } from '../lib/events';
import { saveState } from '../lib/storage';
import { EventType, ReliefEvent, SimulationState } from '../lib/types';

/** Persist simulation state to localStorage and sync across browser tabs. */
export function usePersistence(
  state: SimulationState,
  dispatch: React.Dispatch<ReliefEvent>
): void {
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Partial<SimulationState>;
          if (parsed && parsed.version === 1) {
            dispatch(createEvent(EventType.SIMULATION_RESET, { seed: DEFAULT_SCENARIO_SEED }));
          }
        } catch {
          // Ignore malformed cross-tab payloads
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [dispatch]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      saveState(state);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [state]);
}
