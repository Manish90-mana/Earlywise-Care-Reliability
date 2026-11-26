import { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MousePointerClick, Pause, Play } from 'lucide-react';
import { Badge, Card, PillTabs, SectionLabel } from '@/components/ui';
import { tokens } from '@/theme/tokens';

/* ------------------------------------------------------------------ data */

type Status = 'core' | 'optional' | 'planned';
type Layer = 'users' | 'experience' | 'api' | 'data' | 'planned';

interface NodeDef {
  id: string; layer: Layer; x: number; y: number; w: number; h: number;
  title: string; sub: string; status: Status;
  what: string; how: string[]; rules: string[]; code: string[];
}

const C = tokens.colors;
type Seed = Omit<NodeDef, 'x' | 'y' | 'w' | 'h'>;

function place(seeds: Seed[], x0: number, y0: number, w: number, h: number, gapX: number, gapY: number, cols: number): NodeDef[] {
  return seeds.map((s, i) => ({ ...s, x: x0 + (i % cols) * (w + gapX), y: y0 + Math.floor(i / cols) * (h + gapY), w, h }));
}

const users = place([
  { id: 'patients', layer: 'users', title: 'Patients and caregivers', sub: 'Link, portal, Telegram', status: 'core',
    what: 'People whose screening result needs follow-up. They reach EARLYWISE in three ways: a secure Patient Link, the passwordless My care portal, and a Telegram bot.',
    how: ['See only their own cases, promises made to them, and consent controls.', 'Answer teach-back, pick a stall reason, rate confidence (1 to 5), ask a question.', '"Talk to a person" is available at all times.'],
    rules: ['Contact only with consent, re-checked before every send.', 'Screening information is always labelled as not a diagnosis.'], code: ['frontend/src/pages/PatientLink.tsx', 'frontend/src/pages/Portal.tsx'] },
  { id: 'staff', layer: 'users', title: 'Staff', sub: 'Five care roles', status: 'core',
    what: 'Coordinators, patient navigators, nurses, clinicians and quality leads. Each role sees only what it needs.',
    how: ['Coordinators and navigators own cases and chase stalls.', 'Clinicians review results, sign off closure and handle escalations.', 'Quality leads see aggregates and redacted lists.'],
    rules: ['Access rules are enforced in the data layer, not only in the interface.', 'No view or endpoint ranks individual clinicians.'], code: ['backend/src/lib/ (role checks)', 'frontend/src/lib/role.ts'] },
  { id: 'admin', layer: 'users', title: 'Administrator', sub: 'Users, SLAs, health', status: 'core',
    what: 'Creates users, configures SLA values, and monitors delivery and scheduler health.',
    how: ['SLA changes are versioned and recorded as audited config events.', 'Delivery log shows sent, skipped and failed messages.'],
    rules: ['Administrators see no patient data.'], code: ['frontend/src/pages/Admin.tsx', 'backend/src/routes/ops.ts'] },
  { id: 'auditors', layer: 'users', title: 'Programme owners, auditors', sub: 'Verify without patient data', status: 'core',
    what: 'Anyone who needs proof that a loop genuinely closed, without access to the patient record.',
    how: ['Open a closure receipt link and the server re-checks the evidence live.'],
    rules: ['The receipt shows no names, contact details or free text.'], code: ['frontend/src/pages/Verify.tsx'] },
], 20, 26, 225, 52, 20, 0, 4);

const experience = place([
  { id: 'patient-link', layer: 'experience', title: 'Patient Link', sub: '/p/token', status: 'core',
    what: 'A secure, single-purpose link sent by email or Telegram. No health data appears in the address.',
    how: ['Teach-back: the patient picks what to do next from three statements.', 'Pick a stall reason in their language.', 'Change consent or ask to talk to a person.'],
    rules: ['Links are signed and cannot be guessed.', 'Public endpoints are rate-limited.'], code: ['frontend/src/pages/PatientLink.tsx', 'backend/src/services/patientLink.ts'] },
  { id: 'my-care', layer: 'experience', title: 'My care', sub: '/my-care', status: 'core',
    what: 'Passwordless patient portal. The patient enters the email on file and receives a 6-digit code.',
    how: ['Code is valid for 10 minutes with 5 attempts; the session lasts 2 hours.', 'Shows own cases, promises, consent, confidence rating and consultations.'],
    rules: ['A patient only ever sees their own cases.'], code: ['frontend/src/pages/Portal.tsx', 'backend/src/routes/portal.ts', 'backend/src/services/patientAuth.ts'] },
  { id: 'staff-console', layer: 'experience', title: 'Staff console', sub: 'Ledger, queues, cases', status: 'core',
    what: 'The working surface for staff: case ledger, queues, case page, referral monitor, My Day, consultations, patients, autopsies and the Decision Latency Map.',
    how: ['Queues for unassigned, overdue, rejected, urgent, delayed and escalated cases.', 'Case page shows the timeline, clocks, reminders, promises and audit trail.', 'Close dialog stays disabled until the evidence is complete.'],
    rules: ['The system can propose but never close a case.'], code: ['frontend/src/pages/AppPages.tsx', 'frontend/src/pages/Referrals.tsx', 'frontend/src/pages/MyDay.tsx'] },
  { id: 'agent-desk', layer: 'experience', title: 'Agent desk', sub: 'Approve proposals', status: 'core',
    what: 'Where a person reviews what the Care Loop Agent proposes for stalled cases.',
    how: ['Each card shows the proposed tool, risk level, rationale and any drafted message.', 'Approve, edit or reject. Nothing is sent until a person decides.'],
    rules: ['Every decision becomes one signed audit event.'], code: ['frontend/src/pages/AgentDesk.tsx', 'docs/AGENT.md'] },
  { id: 'case-lab', layer: 'experience', title: 'Case Lab', sub: 'Custom cases + clock', status: 'core',
    what: 'A sandbox that runs entirely in the browser. Create custom cases and move a simulated clock forward to watch the tracking engine respond.',
    how: ['Four ready-made stories, a one-case form and CSV import.', 'The engine is a pure function of (case, time): same case, same moment, same answer.'],
    rules: ['Nothing leaves the browser. All data is synthetic.'], code: ['frontend/src/pages/CaseLab.tsx', 'frontend/src/domain/engine.ts', 'frontend/src/lib/simClock.ts'] },
  { id: 'public-site', layer: 'experience', title: 'Public site', sub: 'Story and evidence', status: 'core',
    what: 'Home, Problem, How it works, Features, What\'s new, Evidence, Governance, Alignment, About, Privacy and Terms.',
    how: ['Explains the mechanism before asking anyone to trust the output.', 'Whole-site machine translation into 13 languages, clearly labelled as not clinically reviewed.'],
    rules: ['All figures are labelled simulated.'], code: ['frontend/src/pages/PublicPages.tsx', 'frontend/src/pages/Home.tsx'] },
  { id: 'receipt', layer: 'experience', title: 'Receipt page', sub: '/verify/code', status: 'core',
    what: 'A public page that re-checks a closed case\'s hash chain and signatures live.',
    how: ['The receipt code is itself signed, so it cannot be guessed or forged.'],
    rules: ['Shows no names, contact details or free text.'], code: ['frontend/src/pages/Verify.tsx', 'backend/src/services/receipt.ts'] },
], 36, 132, 124, 56, 10, 0, 7);

const api = place([
  { id: 'portal', layer: 'api', title: 'Public and portal endpoints', sub: 'Patient Link, My care, receipts', status: 'core',
    what: 'The only endpoints patients and the public can reach: /public (links, receipts, Telegram webhook) and /portal.',
    how: ['Patient endpoints return only that patient\'s own data.', 'Teach-back, reason, consent and "talk to a person" are written through the case service.'],
    rules: ['Rate limit 60 requests a minute on public endpoints.', 'Tokens and codes are signed or hashed, and carry no health data.'], code: ['backend/src/routes/public.ts', 'backend/src/routes/portal.ts'] },
  { id: 'case', layer: 'api', title: 'Case service', sub: 'One transactional write path', status: 'core',
    what: 'Every change to a case goes through one function, mutateCase.',
    how: ['Validate, append one signed audit event, update the case, all in one transaction.', 'Optimistic concurrency on the case version.', 'State machine: stage order, skip reasons, rejection reasons, role per transition, owner required.'],
    rules: ['Notifying needs consent or a documented staff call.', 'Acknowledging needs a passed teach-back.', 'Closed is terminal.'], code: ['backend/src/routes/cases.ts', 'backend/src/services/caseRepo.ts', 'backend/src/domain/stateMachine.ts'] },
  { id: 'agent', layer: 'api', title: 'Care Loop Agent', sub: 'Proposes. A person approves', status: 'optional',
    what: 'Proposes the next step for a stalled case. A person approves it.',
    how: ['Sees a redacted fact sheet only: no names, contact details or free text.', 'Chooses exactly one of six tools: message the patient, phone the patient, escalate to a clinician, nudge the owner, ask a supervisor to assign an owner, or wait.', 'Works with deterministic rules alone; a model can only choose from the same allowed set.'],
    rules: ['Urgent cases are always forced to a human.', 'Drafted messages must pass a safety check.', 'Off by default (AGENT_ENABLED).'], code: ['backend/src/services/agent/agent.ts', 'backend/src/services/agent/llm.ts', 'backend/src/domain/agent.ts'] },
  { id: 'closure', layer: 'api', title: 'Closure and receipts', sub: 'Server-derived evidence', status: 'core',
    what: 'Decides whether a case may close and issues the verifiable receipt.',
    how: ['Five closure types, each with required evidence.', 'Attendance, care start, teach-back and contact attempts are derived from system records, not typed in.'],
    rules: ['Only a clinician can sign off.', 'Unreachable closure needs three attempts across two channels.'], code: ['backend/src/domain/closure.ts', 'backend/src/services/receipt.ts'] },
  { id: 'sla', layer: 'api', title: 'SLA and stall engines', sub: 'Clocks, reminders, attempts', status: 'core',
    what: 'Runs the clock on every stage and decides when a case has stalled.',
    how: ['Warning at 75% of the limit, breach at 100%.', 'Stall attempt 1 on the preferred channel, attempt 2 on the other after an interval, then a human.', 'Reminders, missed-appointment detection and delayed-result clocks.'],
    rules: ['SLA values are placeholders to be set through clinical governance.'], code: ['backend/src/domain/sla.ts', 'backend/src/domain/reminders.ts', 'backend/src/services/stall.ts'] },
  { id: 'consults', layer: 'api', title: 'Consultations and promises', sub: 'Response clocks, promises', status: 'core',
    what: 'Questions on a case get a named clinician and a response clock; promises made to patients are tracked.',
    how: ['Response limits by urgency (4 h, 24 h, 72 h placeholders) with warning and escalation.', 'A promise is kept when the case moves on, missed when the time passes.'],
    rules: ['A missed promise tells the patient, alerts a supervisor and escalates.'], code: ['backend/src/services/consults.ts'] },
  { id: 'metrics', layer: 'api', title: 'Metrics and Latency Map', sub: 'Closure, latency, autopsies', status: 'core',
    what: 'Computes the Loop Closure Rate, per-handoff latency and leak rate, stall-reason insights and blameless autopsies.',
    how: ['Median, 90th percentile and leak rate per handoff.', 'Fix-it loop shows the leak rate before and after a recorded fix.'],
    rules: ['Aggregates under five cases show "insufficient data".', 'Autopsies refer to roles and handoffs, never individuals.'], code: ['backend/src/services/metrics.ts', 'backend/src/services/autopsy.ts'] },
  { id: 'fhir', layer: 'api', title: 'FHIR R4 export', sub: 'Pseudonymous bundle', status: 'core',
    what: 'Exports a case as a FHIR R4 bundle of workflow data.',
    how: ['GET /cases/:id/fhir and a capability statement at /fhir/metadata.'],
    rules: ['Pseudonymous: no direct identifiers.', 'Structure is tested; it has not been run through an external FHIR validator.'], code: ['backend/src/domain/fhir.ts'] },
  { id: 'audit', layer: 'api', title: 'Signed audit chain', sub: 'SHA-256 chain + HMAC', status: 'core',
    what: 'A tamper-evident record of everything that happens to a case.',
    how: ['Each event includes the hash of the previous event and a server-side HMAC signature.', 'The case stores the chain head, so truncation is detectable.', 'Verification runs on the server; each case can be exported.'],
    rules: ['Unique (caseId, seq) index. Append-only collection.'], code: ['backend/src/domain/audit.ts'] },
  { id: 'scheduler', layer: 'api', title: 'Scheduler', sub: '60 s tick, cluster-safe', status: 'core',
    what: 'A worker that makes sure time passing is never silent.',
    how: ['Raises warnings, breaches, orphan alerts, stalls, second attempts, promise checks and autopsies.', 'Triggers the agent sweep and refreshes ML attention scores when those are enabled.', 'A lease makes it safe to run on more than one instance.'],
    rules: ['Each escalation level fires once per case.'], code: ['backend/src/services/scheduler.ts'] },
  { id: 'outbox', layer: 'api', title: 'Outbox and notifications', sub: 'Retries, consent re-check', status: 'core',
    what: 'Every outgoing message goes through an outbox.',
    how: ['Retries with growing delays and gives up after five attempts.', 'When Brevo or Telegram is not configured, messages are marked skipped in the Delivery log.'],
    rules: ['Consent is re-checked immediately before every send.', 'Staff alerts carry a case ID and urgency only.'], code: ['backend/src/services/notifications.ts', 'backend/src/services/templates.ts'] },
  { id: 'auth', layer: 'api', title: 'Auth and roles', sub: 'Roles, tokens, lockout', status: 'core',
    what: 'Sign-in for staff and the checks that run on every request.',
    how: ['scrypt password hashing, 15-minute access tokens, rotating refresh tokens.', 'Reuse of an old refresh token closes every session for that user.'],
    rules: ['Five failed sign-ins lock an account for 15 minutes.', 'Role and active state are checked on every request.'], code: ['backend/src/services/auth.ts', 'backend/src/routes/auth.ts'] },
], 35, 258, 222, 54, 14, 22, 4);

const data = [
  { id: 'mongo', layer: 'data', x: 20, y: 536, w: 300, h: 76, title: 'MongoDB replica set', sub: 'Transactions, append-only audit', status: 'core',
    what: 'The system of record. A replica set is required for transactions.',
    how: ['Collections include cases, audit_events, patients, notifications, consults, escalations, autopsies, process_fixes, agent_actions and ml_predictions.', 'Patient contact details live in a separate record so analytics never touch them.'],
    rules: ['Audit collection is append-only.', 'Managed backups and a tested restore are required before any live use.'], code: ['backend/src/lib/db.ts'] },
  { id: 'ml', layer: 'data', x: 336, y: 536, w: 190, h: 76, title: 'ML service (FastAPI)', sub: 'Optional, advisory only', status: 'optional',
    what: 'Suggests a stall reason from free text and ranks open cases by the chance their clock ends in breach.',
    how: ['Called only by the server, with a timeout and a circuit breaker.', 'If it is off, slow or invalid, the product falls back to rule-based behaviour.', 'Stall reason: macro-F1 0.90 against a 0.72 keyword baseline (0.63 out-of-fold). Attention score: AUROC 0.79 against 0.73 for elapsed time alone.'],
    rules: ['It only suggests; humans decide.', 'Trained on synthetic data, so figures show the mechanism, not real-world performance.', 'Patient text, transcripts and audio are never logged.'], code: ['ml-service/', 'ml-service/reports/'] },
  { id: 'llm', layer: 'data', x: 542, y: 536, w: 170, h: 76, title: 'LLM provider', sub: 'Optional, redacted facts', status: 'optional',
    what: 'An optional language model the agent can use to tailor wording, through any OpenAI-compatible API.',
    how: ['Only a redacted fact sheet is sent.', 'Per-provider daily token budget and a circuit breaker.', 'Down, slow, over budget or malformed means the rule-based plan is kept.'],
    rules: ['No names, contact details or free text leave the system.', 'Prompts and responses are never logged.'], code: ['backend/src/services/agent/llm.ts'] },
  { id: 'msg', layer: 'data', x: 728, y: 536, w: 252, h: 76, title: 'Brevo email, Telegram', sub: 'Consent-checked sends', status: 'core',
    what: 'The channels that carry messages to patients and alerts to staff.',
    how: ['Transactional email through Brevo.', 'Two-way Telegram bot: /status, /talk and /stop for patients, /mycases for staff.'],
    rules: ['Patient messages are sent only if the patient consented.', 'Staff alerts never contain patient details.'], code: ['backend/src/services/telegramBot.ts', 'backend/src/services/notifications.ts'] },
  { id: 'adapters', layer: 'planned', x: 20, y: 650, w: 960, h: 46, title: 'Integration adapters (planned)', sub: 'Screening, laboratory, referral and health-exchange feeds. Read-only first, limited write-back later.', status: 'planned',
    what: 'Not built yet. Today the product is connected to nothing and all data is synthetic.',
    how: ['Start with read-only ingestion of result and referral events so the platform observes loops before it alters any workflow.'],
    rules: ['Alignment with regional standards and authorities must be confirmed before any live use.'], code: [] },
] as NodeDef[];

const NODES: NodeDef[] = [...users, ...experience, ...api, ...data];
const BY_ID = new Map(NODES.map((n) => [n.id, n]));

interface EdgeDef { id: string; from: string; to: string; dashed?: boolean }
const e = (from: string, to: string, dashed = false): EdgeDef => ({ id: `${from}>${to}`, from, to, dashed });
const EDGES: EdgeDef[] = [
  e('patients', 'patient-link'), e('patients', 'my-care'), e('staff', 'staff-console'), e('staff', 'agent-desk'), e('staff', 'case-lab'), e('admin', 'staff-console'), e('auditors', 'receipt'),
  e('patient-link', 'portal'), e('my-care', 'portal'), e('staff-console', 'case'), e('agent-desk', 'agent'), e('receipt', 'closure'),
  e('portal', 'case'), e('closure', 'case'), e('fhir', 'case'), e('case', 'audit'), e('closure', 'audit'), e('case', 'sla'), e('case', 'outbox'),
  e('scheduler', 'sla'), e('scheduler', 'agent'), e('scheduler', 'outbox'), e('agent', 'case'),
  e('audit', 'mongo'), e('case', 'mongo'), e('metrics', 'mongo'), e('outbox', 'msg'), e('msg', 'patients'),
  e('scheduler', 'ml', true), e('agent', 'llm', true),
];

function edgePath(a: NodeDef, b: NodeDef): string {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  if (Math.abs(ay - by) < 10) {
    const right = ax < bx;
    return `M${right ? a.x + a.w : a.x},${ay} L${right ? b.x : b.x + b.w},${by}`;
  }
  const down = by > ay, y1 = down ? a.y + a.h : a.y, y2 = down ? b.y : b.y + b.h, my = (y1 + y2) / 2;
  return `M${ax},${y1} C${ax},${my} ${bx},${my} ${bx},${y2}`;
}

interface Step { title: string; text: string; nodes: string[]; edges: string[] }
const STEPS: Step[] = [
  { title: 'A result becomes a case', nodes: ['staff', 'staff-console', 'case', 'audit', 'mongo'], edges: ['staff>staff-console', 'staff-console>case', 'case>audit', 'case>mongo', 'audit>mongo'],
    text: 'A coordinator opens a case for an actionable result. The case service validates it, appends one signed audit event, and updates the case in a single transaction. Nothing changes without leaving a signed trace.' },
  { title: 'The patient is told', nodes: ['case', 'sla', 'outbox', 'msg', 'patients'], edges: ['case>sla', 'case>outbox', 'outbox>msg', 'msg>patients'],
    text: 'Moving the case to "Patient notified" starts the stage clock and queues a message. The outbox re-checks consent right before sending, retries on failure, and delivers a secure link by email or Telegram.' },
  { title: 'The patient answers', nodes: ['patients', 'patient-link', 'portal', 'case', 'audit'], edges: ['patients>patient-link', 'patient-link>portal', 'portal>case', 'case>audit'],
    text: 'The patient opens the link and answers teach-back. A pass acknowledges the case on the server. If they tap a stall reason instead, the owner is alerted and a reason-specific response is proposed for a person to accept, edit or override.' },
  { title: 'The clock watches', nodes: ['scheduler', 'sla', 'ml', 'outbox', 'msg'], edges: ['scheduler>sla', 'scheduler>ml', 'scheduler>outbox', 'outbox>msg'],
    text: 'Every 60 seconds the scheduler checks every open clock: warning at 75%, breach at 100%. Quiet patients get attempt 1 on their preferred channel, attempt 2 on the other, then a human. The optional ML service adds an attention score; if it is down, rules carry on.' },
  { title: 'The agent proposes', nodes: ['scheduler', 'agent', 'llm', 'agent-desk', 'staff', 'case'], edges: ['scheduler>agent', 'agent>llm', 'agent-desk>agent', 'staff>agent-desk', 'agent>case'],
    text: 'For a stalled case, the agent looks at a redacted fact sheet and proposes exactly one next step. A person approves, edits or rejects it on the Agent desk. Only then does the action run, through the same consent-checked services.' },
  { title: 'A clinician closes it', nodes: ['staff', 'staff-console', 'case', 'closure', 'audit', 'mongo'], edges: ['staff>staff-console', 'staff-console>case', 'closure>case', 'closure>audit', 'audit>mongo'],
    text: 'Only a clinician can close. The server derives attendance, care start, teach-back and contact attempts from its own records and demands a written note for the rest. The Close button stays disabled until the evidence is complete.' },
  { title: 'Anyone can verify it', nodes: ['auditors', 'receipt', 'closure', 'audit'], edges: ['auditors>receipt', 'receipt>closure', 'closure>audit'],
    text: 'A closed case produces a signed receipt link. Opening it makes the server re-check the audit chain and signatures live, and shows that the loop genuinely closed, with no names, contact details or free text.' },
];

/* ------------------------------------------------------------------ view */

const bandStyle: Record<Layer, { y: number; h: number; label: string; sub: string } | null> = {
  users: null,
  experience: { y: 96, h: 108, label: 'Experience layer', sub: 'React + TypeScript' },
  api: { y: 222, h: 264, label: 'Platform API', sub: 'Node.js + Express + TypeScript' },
  data: null, planned: null,
};

export function Architecture() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<'explore' | 'follow'>('explore');
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => { document.title = 'Architecture | EARLYWISE Care Reliability'; }, []);
  useEffect(() => {
    if (mode !== 'follow' || !playing || reduce) return;
    const t = window.setInterval(() => setStep((s) => (s + 1) % STEPS.length), 6000);
    return () => window.clearInterval(t);
  }, [mode, playing, reduce]);

  const current = STEPS[step] ?? STEPS[0]!;
  const focusId = mode === 'explore' ? (hover ?? selected) : null;

  const focus = useMemo(() => {
    if (mode === 'follow') return { nodes: new Set(current.nodes), edges: new Set(current.edges) };
    if (!focusId) return null;
    const edges = EDGES.filter((x) => x.from === focusId || x.to === focusId);
    const nodes = new Set<string>([focusId]);
    edges.forEach((x) => { nodes.add(x.from); nodes.add(x.to); });
    return { nodes, edges: new Set(edges.map((x) => x.id)) };
  }, [mode, current, focusId]);

  const detail = selected ? BY_ID.get(selected) ?? null : null;
  const pick = (id: string) => { setMode('explore'); setPlaying(false); setSelected((s) => (s === id ? null : id)); };
  const go = (d: number) => { setPlaying(false); setStep((s) => (s + d + STEPS.length) % STEPS.length); };

  const stroke = (n: NodeDef) => n.status === 'optional' ? '#D9A400' : n.status === 'planned' ? C.muted : n.layer === 'data' ? '#1E8E5A' : C.blue;
  const fill = (n: NodeDef) => n.status === 'optional' ? '#FFF8E0' : n.status === 'planned' ? C.mist : n.layer === 'data' ? '#EAF7F0' : '#FFFFFF';

  return <div className="mx-auto max-w-[96rem] px-4 pb-10 pt-8 sm:px-6 sm:pb-14 lg:px-10 lg:pb-20 lg:pt-12">
    <div className="max-w-4xl">
      <SectionLabel>Architecture</SectionLabel>
      <h1 className="text-[2.3rem] leading-[1.04] tracking-[-0.04em] sm:text-5xl md:text-6xl"><span className="font-light">See how a result becomes care. </span><span className="font-extrabold">Block by block.</span></h1>
      <p className="mt-6 max-w-2xl text-base leading-7 text-muted sm:text-lg sm:leading-8">Hover or click any block to see what it does and which rules it enforces. Or follow one case from the first result to a closure anyone can verify.</p>
    </div>

    <div className="mt-8 flex flex-wrap items-center gap-3">
      <PillTabs value={mode} onChange={(v) => { setMode(v); setPlaying(false); }} tabs={[{ value: 'explore', label: 'Explore' }, { value: 'follow', label: 'Follow a case' }]} />
      {mode === 'follow' && <div className="flex items-center gap-1.5">
        <button onClick={() => go(-1)} aria-label="Previous step" className="rounded-full border border-line bg-white p-2 text-night hover:bg-lavender"><ChevronLeft className="h-4 w-4" /></button>
        {!reduce && <button onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'} className="inline-flex items-center gap-1.5 rounded-full bg-night px-4 py-2 text-xs font-semibold text-white">{playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}{playing ? 'Pause' : 'Play'}</button>}
        <button onClick={() => go(1)} aria-label="Next step" className="rounded-full border border-line bg-white p-2 text-night hover:bg-lavender"><ChevronRight className="h-4 w-4" /></button>
        <span className="ms-2 text-xs font-semibold text-muted">Step {step + 1} of {STEPS.length}</span>
      </div>}
      <div className="ms-auto flex flex-wrap items-center gap-3 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-5 rounded-sm border border-blue bg-white" />Core</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-5 rounded-sm border border-dashed" style={{ borderColor: '#D9A400', background: '#FFF8E0' }} />Optional</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-3 w-5 rounded-sm border border-dashed border-muted bg-mist" />Planned</span>
      </div>
    </div>

    <div className="mt-4 grid items-start gap-5 lg:grid-cols-[1.7fr_0.8fr]">
      <Card className="overflow-x-auto p-3 sm:p-5">
        <svg viewBox="0 0 1000 716" className="h-auto w-full min-w-[760px]" role="group" aria-label="EARLYWISE system architecture. Use Tab to move between blocks and Enter to select.">
          <style>{`.ew-flow{stroke-dasharray:6 5;animation:ewdash .9s linear infinite}@keyframes ewdash{to{stroke-dashoffset:-11}}@media (prefers-reduced-motion:reduce){.ew-flow{animation:none}}.ew-node{cursor:pointer;transition:opacity .2s}.ew-node:focus{outline:none}.ew-node:focus-visible rect{stroke-width:3}`}</style>
          {(['experience', 'api'] as const).map((l) => { const b = bandStyle[l]!; return <g key={l}>
            <rect x={20} y={b.y} width={960} height={b.h} rx={14} fill={C.mist} stroke={C.line} />
            <text x={34} y={b.y + 20} fontSize={12} fontWeight={700} fill={C.night}>{b.label}</text>
            <text x={34 + b.label.length * 7 + 10} y={b.y + 20} fontSize={9.5} fill={C.muted}>{b.sub}</text>
          </g>; })}
          <text x={34} y={528} fontSize={9.5} fontWeight={700} fill={C.muted}>DATA AND SERVICES</text>
          <text x={34} y={18} fontSize={9.5} fontWeight={700} fill={C.muted}>WHO USES IT</text>

          {EDGES.map((ed) => {
            const a = BY_ID.get(ed.from), b = BY_ID.get(ed.to); if (!a || !b) return null;
            const d = edgePath(a, b), on = focus?.edges.has(ed.id) ?? false;
            const col = ed.dashed ? '#D9A400' : C.blue;
            return <g key={ed.id} style={{ transition: 'opacity .2s' }} opacity={focus ? (on ? 1 : 0.1) : 0.55}>
              <path d={d} fill="none" stroke={on ? col : '#C9C4E6'} strokeWidth={on ? 2.4 : 1.2} className={on ? 'ew-flow' : undefined} strokeDasharray={!on && ed.dashed ? '4 4' : undefined} />
              {on && !reduce && <circle r={3.6} fill={col}><animateMotion dur="2.2s" repeatCount="indefinite" path={d} /></circle>}
            </g>;
          })}

          {NODES.map((n) => {
            const on = focus ? focus.nodes.has(n.id) : true, sel = selected === n.id && mode === 'explore';
            return <g key={n.id} className="ew-node" role="button" tabIndex={0} aria-pressed={sel} aria-label={`${n.title}. ${n.sub}`} opacity={on ? 1 : 0.28}
              onMouseEnter={() => setHover(n.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(n.id)} onBlur={() => setHover(null)}
              onClick={() => pick(n.id)} onKeyDown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(n.id); } }}>
              <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={8} fill={sel ? C.lavender : fill(n)} stroke={sel || (focus && on) ? C.yellow : stroke(n)} strokeWidth={sel ? 3 : focus && on ? 2.4 : 1.2} strokeDasharray={n.status !== 'core' ? '5 4' : undefined} />
              <text x={n.x + n.w / 2} y={n.y + n.h / 2 - 2} textAnchor="middle" fontSize={n.w < 140 ? 10.5 : 11.5} fontWeight={700} fill={C.ink}>{n.title}</text>
              <text x={n.x + n.w / 2} y={n.y + n.h / 2 + 12} textAnchor="middle" fontSize={n.w < 140 ? 8.4 : 9.2} fill={C.muted}>{n.sub}</text>
            </g>;
          })}
        </svg>
      </Card>

      <aside className="lg:sticky lg:top-24" aria-live="polite">
        {mode === 'follow' ? <Card className="p-5 sm:p-6">
          <Badge tone="yellow">Step {step + 1} of {STEPS.length}</Badge>
          <h2 className="mt-3 text-2xl font-semibold leading-tight">{current.title}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">{current.text}</p>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">Blocks involved</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{current.nodes.map((id) => <button key={id} onClick={() => pick(id)} className="rounded-full bg-lavender px-2.5 py-1 text-[11px] font-semibold text-deep hover:bg-lilac">{BY_ID.get(id)?.title}</button>)}</div>
          <div className="mt-5 flex gap-1.5">{STEPS.map((s, i) => <button key={s.title} onClick={() => { setPlaying(false); setStep(i); }} aria-label={`Go to step ${i + 1}: ${s.title}`} className={`h-1.5 flex-1 rounded-full ${i === step ? 'bg-blue' : 'bg-line hover:bg-lilac'}`} />)}</div>
        </Card> : detail ? <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2"><Badge tone={detail.status === 'core' ? 'blue' : detail.status === 'optional' ? 'yellow' : 'dark'}>{detail.status === 'core' ? 'Core' : detail.status === 'optional' ? 'Optional' : 'Planned'}</Badge><span className="text-[11px] font-semibold uppercase tracking-wide text-muted">{detail.layer === 'api' ? 'Platform API' : detail.layer === 'data' ? 'Data and services' : detail.layer === 'experience' ? 'Experience layer' : detail.layer === 'users' ? 'Who uses it' : 'Roadmap'}</span></div>
          <h2 className="mt-3 text-2xl font-semibold leading-tight">{detail.title}</h2>
          <p className="mt-3 text-sm leading-6 text-muted">{detail.what}</p>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">How it works</p>
          <ul className="mt-2 space-y-2 text-sm leading-6">{detail.how.map((t) => <li key={t} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue" />{t}</li>)}</ul>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">Rules it keeps</p>
          <ul className="mt-2 space-y-2 text-sm leading-6">{detail.rules.map((t) => <li key={t} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow" />{t}</li>)}</ul>
          {detail.code.length > 0 && <><p className="mt-5 text-[11px] font-semibold uppercase tracking-wide text-muted">Where in the repository</p>
            <div className="mt-2 flex flex-wrap gap-1.5">{detail.code.map((p) => <code key={p} className="rounded-md bg-mist px-2 py-1 text-[11px] text-ink">{p}</code>)}</div></>}
        </Card> : <Card className="p-5 sm:p-6">
          <MousePointerClick className="h-5 w-5 text-blue" />
          <h2 className="mt-3 text-xl font-semibold">Pick a block</h2>
          <p className="mt-2 text-sm leading-6 text-muted">Hover to light up everything it talks to. Click to pin it and read what it does, the rules it keeps and where it lives in the code. Press Tab and Enter to do the same from the keyboard.</p>
          <p className="mt-4 text-sm leading-6 text-muted">New here? Switch to <button onClick={() => { setMode('follow'); setPlaying(true); }} className="font-semibold text-blue underline-offset-2 hover:underline">Follow a case</button> for a seven-step tour.</p>
        </Card>}
      </aside>
    </div>

    <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[['One write path', 'Every case change is validated, signed and written in one transaction.'], ['Humans decide', 'Automation proposes, flags and routes. It never closes a case.'], ['Optional never blocks', 'If the ML service or a language model is down, rules carry on.'], ['Privacy by construction', 'Contacts are stored apart, alerts carry no details, small cells are hidden.']].map(([t, d]) => <Card key={t} className="p-5"><h3 className="text-base font-semibold">{t}</h3><p className="mt-2 text-sm leading-6 text-muted">{d}</p></Card>)}
    </div>
    <p className="mt-6 max-w-3xl text-xs leading-5 text-muted">Prototype on synthetic data. Not a medical device. Optional and planned blocks are marked as such; nothing here is a regulatory claim.</p>
  </div>;
}
