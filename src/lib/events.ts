/** Event types and append-only event log helpers for Relief Swarm. */

import { ReliefEvent, EventType } from './types';

/** Create a new immutable relief event. */
export function createEvent(type: EventType, payload: Record<string, unknown>): ReliefEvent {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    type,
    timestamp: Date.now(),
    payload,
  };
}

/** Append event to log immutably. */
export function appendEvent(eventLog: ReliefEvent[], event: ReliefEvent): ReliefEvent[] {
  return [...eventLog, event];
}
