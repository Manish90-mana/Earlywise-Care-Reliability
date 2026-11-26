import { useSyncExternalStore } from 'react';

/** TEMPORARY test switch. Remove before production: see README "Removing the mode switch". */
export type DataMode = 'mock' | 'real';
const KEY = 'ew.mode';
const read = (): DataMode => { try { return localStorage.getItem(KEY) === 'real' ? 'real' : 'mock'; } catch { return 'mock'; } };
let mode: DataMode = read();
const listeners = new Set<() => void>();

export const getMode = (): DataMode => mode;
export function setMode(next: DataMode): void {
  if (next === mode) return;
  mode = next;
  try { localStorage.setItem(KEY, next); } catch { /* storage unavailable: keep in memory */ }
  listeners.forEach((l) => l());
}
export function useMode(): DataMode {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => mode, () => mode);
}
