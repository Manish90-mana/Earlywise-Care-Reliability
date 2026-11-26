import { useSyncExternalStore } from 'react';

export interface SessionUser { id: string; email: string; name: string; role: 'coordinator' | 'patient_navigator' | 'nurse' | 'clinician' | 'quality_lead' | 'administrator'; isSupervisor: boolean; mustChangePassword: boolean; telegramLinked: boolean; notifyEmail: boolean; notifyTelegram: boolean; initials: string }
export interface Session { accessToken: string; refreshToken: string; user: SessionUser }

const KEY = 'ew.session';
function load(): Session | null { try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as Session) : null; } catch { return null; } }
let session: Session | null = load();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const getSession = () => session;
export function setSession(s: Session): void { session = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } emit(); }
export function clearSession(): void { session = null; try { localStorage.removeItem(KEY); } catch { /* ignore */ } emit(); }
export function useSession(): Session | null { return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => session, () => session); }

// keep tabs in sync (sign out in one tab signs out all)
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { session = load(); emit(); } });
