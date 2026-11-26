import { request } from '@/api/http';

export interface PortalCase {
  id: string; patientId: string; resultTypeName: string; stage: string; stageLabel: string; step: number; nextStep: string; closed: boolean;
  owner: { name: string; role: string } | null; promise: { text: string; dueAt: string; status: 'open' | 'kept' | 'missed'; madeAt: string } | null;
  confidence: number | null; updatedAt: string;
  consults: { id: string; question: string; status: 'open' | 'answered'; answer?: string; answeredAt?: string; dueAt: string; createdAt: string }[];
}
export interface PatientProfile {
  fullName: string; dateOfBirth: string; sex: 'female' | 'male' | 'intersex' | 'prefer_not_to_say'; phone?: string; altPhone?: string;
  address?: { line1?: string; line2?: string; city?: string; state?: string; postalCode?: string; country?: string };
  emergencyContact?: { name?: string; relationship?: string; phone?: string };
  bloodGroup?: string; allergies: string[]; conditions: string[]; medications: string[]; preferredContactTime?: string; accessibilityNeeds?: string; updatedAt: string;
}
export type ProfileInput = Omit<PatientProfile, 'updatedAt'> & { language?: string; preferredChannel?: 'email' | 'telegram'; needsSupport?: boolean };
export interface PortalAccount { hasPassword: boolean; mustChangePassword: boolean; profileComplete: boolean; signedInByCode: boolean; patientId: string | null }
export interface PortalMessage { id: string; channel: 'email' | 'telegram'; kind: string; subject: string | null; text: string; caseId: string | null; sentAt: string; status: string }
export interface PortalMe {
  email: string; telegramAvailable: boolean; account: PortalAccount; profile: PatientProfile | null;
  patients: { id: string; name: string; firstName: string; language: string; preferredChannel: 'email' | 'telegram'; consentContact: boolean; telegramLinked: boolean }[]; cases: PortalCase[];
}

const KEY = 'ew.portal';
export const portalToken = (): string | null => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
export const setPortalToken = (t: string | null) => { try { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY); } catch { /* ignore */ } };

const call = <T,>(path: string, body?: unknown, method: 'GET' | 'POST' | 'PUT' = body === undefined ? 'GET' : 'POST') => request<T>(`/portal${path}`, { method, body, auth: false, token: portalToken() ?? undefined });

export const portal = {
  requestCode: (email: string) => request<{ ok: true; message: string }>('/portal/auth/request', { method: 'POST', body: { email }, auth: false }),
  verify: async (email: string, code: string) => { const r = await request<{ token: string }>('/portal/auth/verify', { method: 'POST', body: { email, code }, auth: false }); setPortalToken(r.token); },
  login: async (email: string, password: string) => { const r = await request<{ token: string; mustChangePassword: boolean }>('/portal/auth/login', { method: 'POST', body: { email, password }, auth: false }); setPortalToken(r.token); return r; },
  resetPassword: async (email: string, code: string, newPassword: string) => { const r = await request<{ token: string }>('/portal/auth/reset', { method: 'POST', body: { email, code, newPassword }, auth: false }); setPortalToken(r.token); },
  changePassword: async (newPassword: string, currentPassword?: string) => { const r = await call<{ token: string }>('/auth/change-password', { newPassword, currentPassword }); setPortalToken(r.token); },
  saveProfile: (p: ProfileInput) => call<{ profile: PatientProfile; profileComplete: boolean }>('/profile', p, 'PUT'),
  messages: () => call<{ messages: PortalMessage[] }>('/messages'),
  me: () => call<PortalMe>('/me'),
  consent: (patientId: string, contact: boolean) => call<{ consentContact: boolean }>('/consent', { patientId, contact }),
  telegramLink: (patientId: string) => call<{ code: string; deepLink: string | null }>('/telegram-link', { patientId }),
  talk: (caseId: string) => call<{ ok: true }>(`/cases/${caseId}/talk`, {}),
  confidence: (caseId: string, score: number) => call<{ score: number }>(`/cases/${caseId}/confidence`, { score }),
  ask: (caseId: string, question: string) => call<{ id: string }>(`/cases/${caseId}/consults`, { question }),
  signOut: () => setPortalToken(null),
};
