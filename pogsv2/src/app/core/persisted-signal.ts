import { effect, signal, WritableSignal } from '@angular/core';

/**
 * A writable signal backed by localStorage. Must be created in an injection
 * context (e.g. a service field initializer) because it registers an effect.
 */
export function persistedSignal<T>(
  key: string,
  fallback: () => T,
  isValid: (value: unknown) => value is T,
): WritableSignal<T> {
  const state = signal<T>(read(key, isValid) ?? fallback());
  effect(() => {
    const value = state();
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable (private mode): keep working in memory.
    }
  });
  return state;
}

function read<T>(key: string, isValid: (value: unknown) => value is T): T | undefined {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return undefined;
    const parsed: unknown = JSON.parse(raw);
    return isValid(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}
