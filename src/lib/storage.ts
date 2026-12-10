/** localStorage persistence with versioning, schema validation, and fallback reset. */

import { SimulationState } from './types';
import { createInitialSimulationState } from './simulator';

const STORAGE_KEY = 'relief_swarm_state_v1';

function getStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    if (typeof localStorage !== 'undefined') {
      return localStorage;
    }
  } catch {
    // ignore
  }
  return null;
}

/** Load state from localStorage with schema check and fallback. */
export function loadSavedState(): SimulationState {
  try {
    const store = getStorage();
    if (!store) return createInitialSimulationState();
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialSimulationState();
    }
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.version === 1 &&
      Array.isArray(parsed.shelters) &&
      Array.isArray(parsed.suppliers)
    ) {
      return parsed as SimulationState;
    }
    console.warn('Corrupt or outdated localStorage payload detected. Resetting to simulator seed.');
    return createInitialSimulationState();
  } catch (err) {
    console.error('Failed to load state from localStorage:', err);
    return createInitialSimulationState();
  }
}

/** Save state to localStorage with try/catch for quota/private mode. */
export function saveState(state: SimulationState): boolean {
  try {
    const store = getStorage();
    if (!store) return false;
    store.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (err) {
    console.warn('localStorage save failed (quota or private mode):', err);
    return false;
  }
}

/** Clear saved state and reset. */
export function clearSavedState(): SimulationState {
  try {
    const store = getStorage();
    if (store) {
      store.removeItem(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
  return createInitialSimulationState();
}
