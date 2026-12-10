/** Tiny typed validators for Relief Swarm domain inputs and state schemas. */

import { Priority, SupplyType, EventType } from './types';

export type ValidationResult<T> = { ok: true; value: T } | { ok: false; error: string };

/** Validate latitude and longitude bounds. */
export function validateCoordinates(
  lat: unknown,
  lng: unknown
): ValidationResult<{ lat: number; lng: number }> {
  if (typeof lat !== 'number' || isNaN(lat) || lat < -90 || lat > 90) {
    return { ok: false, error: `Invalid latitude: ${lat}` };
  }
  if (typeof lng !== 'number' || isNaN(lng) || lng < -180 || lng > 180) {
    return { ok: false, error: `Invalid longitude: ${lng}` };
  }
  return { ok: true, value: { lat, lng } };
}

/** Validate quantity > 0. */
export function validateQuantity(qty: unknown): ValidationResult<number> {
  if (typeof qty !== 'number' || isNaN(qty) || qty <= 0 || qty > 1_000_000) {
    return { ok: false, error: `Invalid quantity (must be 0 < q <= 1,000,000): ${qty}` };
  }
  return { ok: true, value: qty };
}

/** Validate string with maximum length cap. */
export function validateString(val: unknown, maxLength: number = 256): ValidationResult<string> {
  if (typeof val !== 'string' || val.trim().length === 0) {
    return { ok: false, error: 'Invalid string: expected non-empty string' };
  }
  if (val.length > maxLength) {
    return { ok: false, error: `String exceeds max length of ${maxLength}: length ${val.length}` };
  }
  return { ok: true, value: val.trim() };
}

/** Validate Priority enum. */
export function validatePriority(val: unknown): ValidationResult<Priority> {
  if (typeof val === 'string' && val in Priority) {
    return { ok: true, value: val as Priority };
  }
  return { ok: false, error: `Invalid Priority: ${val}` };
}

/** Validate SupplyType enum. */
export function validateSupplyType(val: unknown): ValidationResult<SupplyType> {
  if (typeof val === 'string' && val in SupplyType) {
    return { ok: true, value: val as SupplyType };
  }
  return { ok: false, error: `Invalid SupplyType: ${val}` };
}

/** Validate EventType enum. */
export function validateEventType(val: unknown): ValidationResult<EventType> {
  if (typeof val === 'string' && val in EventType) {
    return { ok: true, value: val as EventType };
  }
  return { ok: false, error: `Invalid EventType: ${val}` };
}
