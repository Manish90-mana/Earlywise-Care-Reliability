import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, BadgeCheck, Bot, Braces, Brain, Check, Columns3, Lock, Mail, Phone, RotateCcw, Send, ShieldCheck, Timer, type LucideIcon } from 'lucide-react';
import { Badge, Chip } from '@/components/ui';
import { DemoLink } from '@/components/DemoLink';
import { Reveal, Stagger, StaggerItem } from '@/lib/motion';

/* ------------------------------------------------------------------ helpers */

/** Ticks once every `ms` while `run` is true. Demos start when scrolled into view and pause when off-screen. */
function useTicker(ms: number, run: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => { if (!run) return; const id = setInterval(() => setT((x) => x + 1), ms); return () => clearInterval(id); }, [ms, run]);
  return t;
}
function useLive() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: '-8% 0px' });
  const reduce = !!useReducedMotion();
  return { ref, run: inView && !reduce, reduce };
}

const FEATURES: { id: string; Icon: LucideIcon; name: string; line: string }[] = [
  { id: 'agent', Icon: Bot, name: 'Care Loop Agent', line: 'Notices what is going wrong, drafts the next step, waits for a person.' },
  { id: 'clock', Icon: Timer, name: 'Case Lab and clock', line: 'Fast-forward time and watch reminders, breaches and escalations fire.' },
  { id: 'referrals', Icon: Columns3, name: 'Referral monitor', line: 'Every referral on one board, with stuck and urgent cases lit up.' },
  { id: 'closure', Icon: BadgeCheck, name: 'Documented closure', line: 'No case closes without evidence. Zero closed without documentation.' },
  { id: 'signals', Icon: Brain, name: 'ML signals', line: 'Suggests a stall reason and abstains when unsure. People confirm.' },
  { id: 'fhir', Icon: Braces, name: 'FHIR export', line: 'A workflow-only FHIR R4 bundle with no names and no results.' },
];

/* ------------------------------------------------------------------ layout pieces */

const TONES = { night: 'bg-violet-night text-white', mist: 'bg-mist text-ink', yellow: 'bg-yellow text-ink', white: 'border border-line bg-white text-ink' } as const;

function Feature({ id, n, tone, Icon, eyebrow, title, text, points, to, cta, flip, children }: { id: string; n: string; tone: keyof typeof TONES; Icon: LucideIcon; eyebrow: string; title: ReactNode; text: string; points: string[]; to: string; cta: string; flip?: boolean; children: ReactNode }) {
  const dark = tone === 'night';
  return (
    <section id={id} className="scroll-mt-24 px-3 py-3 sm:px-6 sm:py-4 lg:px-10">
      <Reveal>
        <div className={`mx-auto grid max-w-[96rem] gap-8 overflow-hidden rounded-[1.8rem] p-5 sm:rounded-[2.4rem] sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12 lg:p-14 ${TONES[tone]}`}>
          <div className={flip ? 'lg:order-2' : ''}>
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-full ${dark ? 'bg-yellow text-ink' : 'bg-night text-white'}`}><Icon className="h-5 w-5" /></span>
              <span className="font-display text-5xl font-extrabold leading-none opacity-20">{n}</span>
            </div>
            <p className={`mt-6 text-xs font-semibold uppercase tracking-[0.14em] ${dark ? 'text-yellow' : 'text-blue'}`}>{eyebrow}</p>
            <h2 className="mt-2 text-3xl font-light leading-[1.08] tracking-[-0.03em] sm:text-4xl lg:text-5xl">{title}</h2>
            <p className="mt-4 max-w-md text-sm leading-7 opacity-80">{text}</p>
            <ul className="mt-5 space-y-2.5">{points.map((p) => <li key={p} className="flex items-start gap-2.5 text-sm font-medium"><span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${dark ? 'bg-yellow text-ink' : tone === 'yellow' ? 'bg-night text-white' : 'bg-yellow text-ink'}`}><Check className="h-3 w-3" strokeWidth={3} /></span>{p}</li>)}</ul>
            <Link to={to} className={`group mt-7 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform active:scale-[0.97] ${dark ? 'bg-yellow text-ink' : 'bg-night text-white'}`}>{cta}<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
          </div>
          <div className={flip ? 'lg:order-1' : ''}>{children}</div>
        </div>
      </Reveal>
    </section>
  );
}

function DemoCard({ label, children, innerRef }: { label: string; children: ReactNode; innerRef?: Ref<HTMLDivElement> }) {
  return (
    <div ref={innerRef} className="rounded-[1.4rem] bg-white p-4 text-ink shadow-[0_30px_60px_-28px_rgba(10,6,60,0.6)] sm:p-6">
      <div className="mb-4 flex items-center justify-between border-b border-line pb-3">
        <div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-coral" /><span className="h-2.5 w-2.5 rounded-full bg-yellow" /><span className="h-2.5 w-2.5 rounded-full bg-lilac" /></div>
        <span className="text-[11px] font-semibold text-muted">{label}</span>
      </div>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ 01 agent demo */

const PIPE = [
  ['Observe', 'Redacted fact sheet only. No names, no contact details.'],
  ['Detect', 'Urgent result, clock at 128%, two attempts unanswered.'],
  ['Choose one tool', 'escalate_to_clinician, from a closed set of six.'],
  ['Draft', 'Internal note for the clinician, no patient text.'],
  ['Policy check', 'Every rule must pass or the draft is discarded.'],
  ['Human decides', 'Approve, edit or reject. The agent never acts alone.'],
] as const;
const CHECKS = ['Tool allowed for this situation', 'No condition names or result interpretation', 'Urgent escalation not downgraded', 'A named person will follow up'];

function AgentDemo() {
  const { ref, run, reduce } = useLive();
  const t = useTicker(1200, run);
  const phase = reduce ? 9 : t % 11;
  const step = Math.min(phase, 5);
  const approved = phase >= 8;
  return (
    <DemoCard innerRef={ref} label="Agent desk · illustrative data">
      <div className="grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
        <div className="rounded-xl bg-mist p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">What the agent sees</p>
          <div className="mt-3 flex flex-wrap gap-1.5"><Badge tone="coral">Urgent</Badge><Badge tone="blue">Clock 128%</Badge><Badge tone="mint">Consent on</Badge><Badge tone="blue">Owner set</Badge></div>
          <div className="mt-4 space-y-2 text-xs">
            {['Patient name', 'Phone and email', 'Patient\u2019s own words'].map((k) => <div key={k} className="flex items-center justify-between gap-3"><span className="text-muted">{k}</span><span className="relative h-3 w-24 overflow-hidden rounded-sm bg-ink"><motion.span className="absolute inset-y-0 w-1/2 bg-white/25" animate={reduce ? undefined : { x: ['-100%', '220%'] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} /></span></div>)}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-[11px] font-medium text-deep"><Lock className="h-3 w-3" />Redacted before any rule or model runs</p>
        </div>
        <ol className="space-y-1.5">
          {PIPE.map(([name, detail], i) => {
            const done = i < step || (approved && i === 5), active = i === step && !done;
            return (
              <li key={name} className={`flex gap-3 rounded-xl px-3 py-2 transition-colors duration-300 ${active ? 'bg-lavender' : ''}`}>
                <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                  {active && !reduce && <span className="absolute inset-0 animate-pulseRing rounded-full bg-blue/40" />}
                  <motion.span animate={{ backgroundColor: done ? '#FFC93D' : active ? '#1B1470' : '#EEEBFF' }} className="relative flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white">{done ? <Check className="h-3.5 w-3.5 text-ink" strokeWidth={3} /> : active ? i + 1 : <span className="text-deep">{i + 1}</span>}</motion.span>
                </span>
                <div className="min-w-0"><p className={`text-sm font-semibold ${i > step ? 'text-muted' : ''}`}>{name}</p>
                  <AnimatePresence initial={false}>{(active || done) && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden text-xs leading-5 text-muted">{detail}</motion.p>}</AnimatePresence>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <AnimatePresence>
        {step >= 3 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-xl border border-line p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-semibold">Escalate to clinician</p><div className="flex gap-1.5"><Badge tone="coral">high risk</Badge><Badge tone="yellow">pending</Badge></div></div>
            <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {CHECKS.map((c, i) => <motion.div key={c} initial={{ opacity: 0.35 }} animate={{ opacity: step >= 4 ? 1 : 0.35 }} transition={{ delay: step >= 4 ? i * 0.18 : 0 }} className="flex items-center gap-2 text-xs"><span className={`flex h-4 w-4 items-center justify-center rounded-full ${step >= 4 ? 'bg-yellow text-ink' : 'bg-slate text-muted'}`}><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>{c}</motion.div>)}
            </div>
            {step >= 5 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <motion.span animate={approved ? { backgroundColor: '#FFE488', color: '#17123F' } : { backgroundColor: '#1B1470', color: '#ffffff', scale: reduce ? 1 : [1, 1.05, 1] }} transition={approved ? undefined : { duration: 1.2, repeat: Infinity }} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold">{approved ? <><Check className="h-3.5 w-3.5" strokeWidth={3} />Approved</> : 'Approve'}</motion.span>
                <span className="rounded-full bg-slate px-4 py-2 text-xs font-semibold text-muted">Edit</span><span className="rounded-full bg-slate px-4 py-2 text-xs font-semibold text-muted">Reject</span>
                {approved && <motion.span initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="ms-auto text-[11px] font-medium text-deep">1 signed audit event written</motion.span>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ 02 clock demo */

const LIMIT = 48;
const BEATS: [number, string, LucideIcon][] = [[75, 'Reminder 1 sent by email', Mail], [100, 'Reminder 2 on Telegram, clock breached', Send], [125, 'Care team phone call (urgent cases)', Phone], [150, 'Supervisor alerted', ShieldCheck], [200, 'Documented closure review opened', BadgeCheck]];
const R = 54, C = 2 * Math.PI * R;

function ClockDemo() {
  const { ref, run } = useLive();
  const [hours, setHours] = useState(0);
  const [auto, setAuto] = useState(true);
  const t = useTicker(900, run && auto);
  useEffect(() => { if (t > 0) setHours((h) => (h >= LIMIT * 2.1 ? 0 : h + 8)); }, [t]);
  const pct = (hours / LIMIT) * 100;
  const color = pct >= 100 ? '#F2544B' : pct >= 75 ? '#FFC93D' : '#3424B5';
  const add = (h: number) => { setAuto(false); setHours((x) => x + h); };
  return (
    <DemoCard innerRef={ref} label="Case Lab · simulated clock">
      <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
        <div className="mx-auto">
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90"><circle cx="70" cy="70" r={R} fill="none" stroke="#EEEBFF" strokeWidth="12" /><motion.circle cx="70" cy="70" r={R} fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - Math.min(pct, 100) / 100), stroke: color }} transition={{ duration: 0.6, ease: 'easeOut' }} /></svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center"><span className="font-display text-3xl font-bold tabular-nums">{Math.round(pct)}%</span><span className="text-[11px] text-muted">of {LIMIT}h limit</span></div>
            {pct >= 100 && <span className="absolute inset-0 animate-pulseRing rounded-full border-2 border-coral" />}
          </div>
          <p className="mt-2 text-center text-xs font-semibold tabular-nums text-deep">+{Math.floor(hours / 24)}d {hours % 24}h simulated</p>
        </div>
        <ul className="space-y-1.5">
          {BEATS.map(([at, label, Ic]) => { const on = pct >= at; return (
            <motion.li key={at} initial={false} animate={{ backgroundColor: on ? (at >= 100 ? '#FFE9E7' : '#FFF3CC') : '#F6F4FB', x: on ? 4 : 0 }} className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium">
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${on ? (at >= 100 ? 'bg-coral text-white' : 'bg-yellow text-ink') : 'bg-white text-muted'}`}><Ic className="h-3.5 w-3.5" /></span>
              <span className={on ? '' : 'text-muted'}>{label}</span><span className="ms-auto tabular-nums text-muted">{at}%</span>
            </motion.li>); })}
        </ul>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {([['+1h', 1], ['+6h', 6], ['+1d', 24], ['+3d', 72]] as const).map(([l, h]) => <button key={l} type="button" onClick={() => add(h)} className="rounded-full bg-night px-4 py-2 text-xs font-semibold text-white transition-transform active:scale-95">{l}</button>)}
        <button type="button" onClick={() => { setAuto(true); setHours(0); }} className="inline-flex items-center gap-1.5 rounded-full bg-lavender px-4 py-2 text-xs font-semibold text-deep transition-transform active:scale-95"><RotateCcw className="h-3 w-3" />Reset</button>
        <span className="ms-auto text-[11px] text-muted">{auto ? 'Playing. Tap a button to take over.' : 'Your turn: push time forward.'}</span>
      </div>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ 03 referral demo */

const COLS = ['Clinical review', 'Booked', 'Seen', 'Care started'];
const REFS = [{ id: 'r1', label: 'Referral 1', off: 0, max: 3, urgent: false }, { id: 'r2', label: 'Referral 2', off: 3, max: 3, urgent: true }, { id: 'r3', label: 'Referral 3', off: 5, max: 1, urgent: false }, { id: 'r4', label: 'Referral 4', off: 8, max: 3, urgent: false }];

function ReferralDemo() {
  const { ref, run, reduce } = useLive();
  const tick = useTicker(1100, run);
  const t = reduce ? 30 : tick % 34;
  const [filter, setFilter] = useState<'all' | 'stuck' | 'urgent'>('all');
  const col = (r: (typeof REFS)[number]) => Math.min(r.max, Math.max(0, Math.floor((t - r.off) / 2)));
  const stuck = (r: (typeof REFS)[number]) => r.max === 1 && col(r) === 1;
  const lit = (r: (typeof REFS)[number]) => filter === 'all' || (filter === 'stuck' && r.max === 1) || (filter === 'urgent' && r.urgent);
  return (
    <DemoCard innerRef={ref} label="Referral monitor · illustrative data">
      <div className="mb-4 flex flex-wrap gap-2">{(['all', 'stuck', 'urgent'] as const).map((f) => <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>{f[0].toUpperCase() + f.slice(1)}</Chip>)}</div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {COLS.map((name, i) => (
          <div key={name} className="min-h-[9.5rem] rounded-xl bg-mist p-2">
            <p className="px-1 pb-2 text-[11px] font-semibold text-muted">{name}</p>
            <div className="space-y-2">
              {REFS.filter((r) => col(r) === i).map((r) => (
                <motion.div key={r.id} layoutId={r.id} layout transition={{ type: 'spring', stiffness: 260, damping: 28 }} animate={{ opacity: lit(r) ? 1 : 0.25 }} className={`relative rounded-lg border bg-white p-2.5 text-xs shadow-sm ${stuck(r) ? 'border-coral' : 'border-line'}`}>
                  {stuck(r) && !reduce && <span className="absolute inset-0 animate-pulseRing rounded-lg border border-coral" />}
                  <div className="flex items-center justify-between gap-1"><span className="font-semibold">{r.label}</span>{r.urgent && <span className="h-2 w-2 rounded-full bg-yellow ring-2 ring-night" />}</div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate"><motion.div className={`h-full rounded-full ${stuck(r) ? 'bg-coral' : 'bg-blue'}`} initial={false} animate={{ width: stuck(r) ? '100%' : `${35 + i * 22}%` }} /></div>
                  <p className={`mt-1.5 text-[10px] ${stuck(r) ? 'font-semibold text-coral' : 'text-muted'}`}>{stuck(r) ? 'Stuck, 2.3\u00d7 its limit' : 'Within its limit'}</p>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ 04 closure demo */

const EVIDENCE = ['Attended appointment', 'Care started', 'Teach-back passed', '3 contact attempts, 2 channels'];

function ClosureDemo() {
  const [got, setGot] = useState(0);
  const [closed, setClosed] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const collect = () => { setGot(0); setClosed(false); EVIDENCE.forEach((_, i) => { timers.current.push(window.setTimeout(() => setGot(i + 1), 450 * (i + 1))); }); };
  const ready = got === EVIDENCE.length;
  return (
    <DemoCard label="Closure assurance · try it">
      <div className="grid gap-5 sm:grid-cols-[1.2fr_0.8fr]">
        <div className="relative overflow-hidden rounded-xl border border-line p-4">
          <div className="flex items-center justify-between"><p className="text-sm font-semibold">Case 0417 · Referral to care</p><Badge tone={closed ? 'mint' : 'blue'}>{closed ? 'closed' : 'open'}</Badge></div>
          <ul className="mt-3 space-y-2">
            {EVIDENCE.map((e, i) => <li key={e} className="flex items-center gap-2.5 text-xs"><motion.span initial={false} animate={{ backgroundColor: i < got ? '#FFC93D' : '#EFEDF7', scale: i === got - 1 ? [1, 1.3, 1] : 1 }} className="flex h-5 w-5 items-center justify-center rounded-full"><Check className={`h-3 w-3 ${i < got ? 'text-ink' : 'text-transparent'}`} strokeWidth={3} /></motion.span><span className={i < got ? 'font-medium' : 'text-muted'}>{e}</span><span className="ms-auto rounded-full bg-lavender px-2 py-0.5 text-[10px] font-semibold text-deep">from system records</span></li>)}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={collect} className={`rounded-full px-4 py-2 text-xs font-semibold transition-transform active:scale-95 ${got === 0 ? 'bg-night text-white' : 'bg-lavender text-deep'}`}>{got === 0 ? 'Collect evidence' : 'Collect again'}</button>
            <button type="button" disabled={!ready || closed} onClick={() => setClosed(true)} className="rounded-full bg-yellow px-4 py-2 text-xs font-semibold text-ink transition-all enabled:active:scale-95 disabled:opacity-40">Close case as clinician</button>
          </div>
          <AnimatePresence>{closed && (
            <motion.div initial={{ opacity: 0, scale: 2.2, rotate: -14 }} animate={{ opacity: 1, scale: 1, rotate: -8 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 18 }} className="pointer-events-none absolute bottom-4 end-4 rounded-lg border-4 border-blue px-3 py-1.5 text-center font-display text-sm font-extrabold uppercase leading-tight text-blue">Closed with evidence<span className="block font-sans text-[9px] font-semibold normal-case tracking-normal">signed and chained</span></motion.div>
          )}</AnimatePresence>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          <div className="rounded-xl bg-night p-4 text-white"><p className="text-[11px] opacity-70">Closed without documentation</p><p className="mt-1 flex items-center gap-2 font-display text-4xl font-bold text-yellow">0<Lock className="h-5 w-5 text-white/70" /></p></div>
          <div className="rounded-xl bg-lavender p-4"><p className="text-[11px] text-deep">Open with no owner</p><p className="mt-1 font-display text-4xl font-bold text-deep">0</p></div>
        </div>
      </div>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ 05 ML demo */

const SAMPLES: [string, string, number][] = [
  ['\u201cI can\u2019t get off work before six.\u201d', 'Time or work', 0.93],
  ['\u201cWhat does this even mean for me?\u201d', 'Did not understand', 0.88],
  ['\u201cThe clinic is far and buses stop early.\u201d', 'Access or transport', 0.84],
  ['\u201cidk, maybe later.\u201d', 'Unclear', 0.41],
];

function SignalsDemo() {
  const { ref, run, reduce } = useLive();
  const t = useTicker(3600, run);
  const [phrase, label, conf] = SAMPLES[reduce ? 0 : t % SAMPLES.length];
  const abstain = conf < 0.8;
  return (
    <DemoCard innerRef={ref} label="Stall-reason model · illustrative confidences">
      <AnimatePresence mode="wait">
        <motion.div key={phrase} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Patient wrote</p>
          <p className="mt-1 rounded-xl bg-mist p-4 font-display text-lg leading-snug">{phrase}</p>
          <div className="mt-5">
            <div className="flex items-end justify-between text-xs"><span className="font-semibold">Model confidence</span><span className="font-display text-2xl font-bold tabular-nums">{Math.round(conf * 100)}%</span></div>
            <div className="relative mt-2 h-4 overflow-hidden rounded-full bg-slate">
              <motion.div className={`h-full rounded-full ${abstain ? 'bg-coral' : 'bg-blue'}`} initial={{ width: 0 }} animate={{ width: `${conf * 100}%` }} transition={{ duration: 0.9, delay: 0.35, ease: 'easeOut' }} />
              <span className="absolute inset-y-0 left-[80%] w-0.5 bg-yellow" />
            </div>
            <div className="relative mt-1 h-4 text-[10px] text-muted"><span className="absolute left-[80%] -translate-x-1/2">abstain below 80%</span></div>
          </div>
          <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.1 }} className={`mt-3 flex items-center gap-3 rounded-xl p-3 text-xs ${abstain ? 'bg-coral/10' : 'bg-lavender'}`}>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${abstain ? 'bg-coral text-white' : 'bg-yellow text-ink'}`}>{abstain ? '?' : <Check className="h-4 w-4" strokeWidth={3} />}</span>
            <span>{abstain ? <><b>Abstains.</b> Not sure enough, so a person reads it.</> : <><b>Suggests: {label}.</b> Staff confirm or ignore. Nothing is sent by the model.</>}</span>
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <p className="mt-4 text-[11px] leading-5 text-muted">Illustrative. On the project’s held-out synthetic test the classifier scored about 0.90 macro-F1. Simulated data, not real-world accuracy.</p>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ 06 FHIR demo */

const RESOURCES: [string, string][] = [['Patient', 'pseudonymous'], ['ServiceRequest', 'the referral'], ['DiagnosticReport', 'status only'], ['Task', 'what is owed'], ['Appointment', 'booked or missed'], ['Communication', 'reminders sent'], ['Provenance', 'audit chain head hash']];
const NEVER = ['Name', 'Contact details', 'Result values', 'Conclusion text'];

function FhirDemo() {
  return (
    <DemoCard label="GET /api/v1/cases/:id/fhir">
      <Stagger className="grid gap-2 sm:grid-cols-2">
        {RESOURCES.map(([r, note], i) => (
          <StaggerItem key={r}>
            <motion.div whileHover={{ y: -3, rotate: i % 2 ? 0.8 : -0.8 }} className="flex items-center gap-3 rounded-xl border border-line bg-mist px-3 py-2.5">
              <span className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, '0')}</span>
              <div><p className="font-mono text-xs font-semibold text-deep">{r}</p><p className="text-[11px] text-muted">{note}</p></div>
            </motion.div>
          </StaggerItem>
        ))}
        <StaggerItem><div className="flex h-full items-center justify-center rounded-xl bg-night px-3 py-2.5 text-xs font-semibold text-yellow">R4 Bundle · every export audited</div></StaggerItem>
      </Stagger>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4"><span className="text-[11px] font-semibold text-muted">Never inside:</span>
        {NEVER.map((n, i) => <motion.span key={n} initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.6 + i * 0.12 }} className="rounded-full bg-coral/10 px-2.5 py-1 text-[11px] font-semibold text-coral line-through">{n}</motion.span>)}
      </div>
    </DemoCard>
  );
}

/* ------------------------------------------------------------------ hero + page */

function Orbit() {
  const reduce = !!useReducedMotion();
  const size = 150;
  return (
    <div aria-hidden className="relative mx-auto h-[22rem] w-[22rem] max-w-full">
      <div className="absolute inset-6 rounded-full border border-dashed border-white/25" />
      <div className="absolute inset-[4.5rem] rounded-full border border-white/15" />
      <motion.span className="absolute left-1/2 top-1/2 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-yellow text-ink shadow-[0_0_80px_rgba(255,201,61,0.45)]" animate={reduce ? undefined : { scale: [1, 1.06, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}><ShieldCheck className="h-10 w-10" /></motion.span>
      <motion.div className="absolute inset-0" animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}>
        {FEATURES.map(({ id, Icon, name }, i) => { const a = (360 / FEATURES.length) * i; return (
          <div key={id} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transform: `rotate(${a}deg) translateY(-${size}px)` }}>
            <motion.a href={`#${id}`} title={name} initial={{ rotate: -a }} animate={reduce ? { rotate: -a } : { rotate: -a - 360 }} transition={{ duration: 36, repeat: Infinity, ease: 'linear' }} className="absolute -ms-6 -mt-6 flex h-12 w-12 items-center justify-center rounded-full bg-white text-night shadow-lift transition-colors hover:bg-yellow"><Icon className="h-5 w-5" /></motion.a>
          </div>); })}
      </motion.div>
    </div>
  );
}

function Hero() {
  return (
    <section className="px-2 pb-3 pt-3 sm:px-4 lg:px-5">
      <div className="bg-violet-night relative mx-auto grid max-w-[96rem] items-center gap-8 overflow-hidden rounded-[1.8rem] p-6 text-white sm:rounded-[2.4rem] sm:p-12 lg:grid-cols-[1.1fr_0.9fr] lg:p-16">
        <div className="relative">
          <motion.span initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pe-3.5 ps-2.5 text-xs font-semibold"><span className="relative flex h-2.5 w-2.5"><span className="absolute inset-0 animate-pulseRing rounded-full bg-yellow" /><span className="relative h-2.5 w-2.5 rounded-full bg-yellow" /></span>New since the first demo</motion.span>
          <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="mt-5 text-[2.1rem] font-light leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">The loop now has an <span className="font-bold text-yellow">agent</span>, a <span className="font-bold text-yellow">clock</span> and a <span className="font-bold text-yellow">paper trail.</span></motion.h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-white/75">Six additions that turn a tracking demo into a working care-reliability system. Each one below is live: scrub the clock, close a case, watch the agent think.</p>
          <div className="mt-7 flex flex-wrap gap-2">
            {FEATURES.map(({ id, Icon, name }, i) => <motion.a key={id} href={`#${id}`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.07 }} whileHover={{ y: -3 }} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold transition-colors hover:bg-yellow hover:text-ink"><Icon className="h-3.5 w-3.5" />{name}</motion.a>)}
          </div>
        </div>
        <Orbit />
      </div>
    </section>
  );
}

export function WhatsNew() {
  const { hash } = useLocation();
  useEffect(() => { if (!hash) return; const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 450); return () => clearTimeout(id); }, [hash]);
  return (
    <>
      <Hero />
      <Feature id="agent" n="01" tone="white" Icon={Bot} eyebrow="Care Loop Agent" title={<>An agent that <b className="font-bold">proposes.</b> A person that decides.</>} text="It watches every open case, notices what is going wrong, picks one tool from a closed set and drafts the step. Nothing patient-facing or clinical runs without approval." points={['Sees a redacted fact sheet only', 'Every message is policy-checked or discarded', 'Works the same with the model off']} to="/agent" cta="Open the Agent desk"><AgentDemo /></Feature>
      <Feature id="clock" n="02" tone="night" Icon={Timer} eyebrow="Case Lab" title={<>Bring your own case. <b className="font-bold text-yellow">Move time.</b></>} text="Create a case, import a spreadsheet, then push the simulated clock forward and watch the tracking engine answer: reminders, breaches, escalations and closure reviews." points={['One-case form and CSV import with line-by-line errors', 'Delayed-result and urgent queues', 'Reminders on a second channel at the breach']} to="/case-lab" cta="Try the Case Lab" flip><ClockDemo /></Feature>
      <Feature id="referrals" n="03" tone="mist" Icon={Columns3} eyebrow="Referral monitor" title={<>See every referral. <b className="font-bold">Spot the stuck one.</b></>} text="One column per step from clinical review to care started. Each card shows how long it has waited against its limit, so the case going quiet cannot hide." points={['Filters for stuck, urgent, stalled and rejected', 'Waiting time measured against the programme\u2019s own limits', 'Blameless: no ranking of clinicians']} to="/referrals" cta="Open the monitor"><ReferralDemo /></Feature>
      <Feature id="closure" n="04" tone="yellow" Icon={BadgeCheck} eyebrow="Documented closure" title={<>A case cannot just <b className="font-bold">fade away.</b></>} text="Closure is a clinician action with evidence. Attendance, care start, teach-back and contact attempts are pulled from system records, not typed in. At 200% of a clock a closure review opens by itself." points={['Five closure types, each with required evidence', 'Server-signed, hash-chained audit trail', 'Assurance card on the dashboard']} to="/ledger" cta="See the dashboard" flip><ClosureDemo /></Feature>
      <Feature id="signals" n="05" tone="white" Icon={Brain} eyebrow="ML signals" title={<>Models that know <b className="font-bold">when to stay quiet.</b></>} text="A stall-reason classifier suggests why a patient went silent and abstains when it is not sure. A breach forecaster scores which cases need attention first. Staff confirm; models never message anyone." points={['Abstains below the confidence threshold', 'Model cards and reports ship with the code', 'Calibrated simulation behind the Evidence page']} to="/insights/reasons" cta="Explore stall reasons"><SignalsDemo /></Feature>
      <Feature id="fhir" n="06" tone="night" Icon={Braces} eyebrow="FHIR R4 export" title={<>Speaks the language of <b className="font-bold text-yellow">health systems.</b></>} text="Any case exports as a FHIR R4 bundle: workflow only, pseudonymous, with the audit-chain head hash in the Provenance resource. Ready for a pilot to map onto SNOMED CT or LOINC." points={['Seven resources per bundle', 'No names, contacts, result values or conclusions', 'Every export is itself audited']} to="/ledger" cta="Open a case, click FHIR" flip><FhirDemo /></Feature>
      <section className="px-3 pb-8 pt-6 sm:px-6 sm:pb-10 lg:px-10">
        <Reveal>
          <div className="bg-violet-night mx-auto flex max-w-[96rem] flex-col items-start justify-between gap-6 rounded-[1.8rem] p-6 text-white sm:rounded-[2.4rem] sm:p-12 md:flex-row md:items-center">
            <h2 className="max-w-xl text-3xl font-light leading-[1.08] tracking-[-0.03em] sm:text-5xl">See it all in one walk-through. <span className="font-bold text-yellow">Two minutes.</span></h2>
            <div className="flex flex-wrap gap-3"><DemoLink className="inline-flex items-center gap-2 rounded-full bg-yellow px-6 py-3.5 text-sm font-semibold text-ink transition-transform active:scale-[0.97]" iconClass="h-4 w-4" /><Link to="/governance" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/10">How it stays safe<ArrowRight className="h-4 w-4" /></Link></div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ homepage teaser */

export function NewStrip() {
  return (
    <section aria-label="What is new" className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="bg-violet-night relative mx-auto max-w-[96rem] overflow-hidden rounded-[1.8rem] p-5 text-white sm:rounded-[2.4rem] sm:p-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><span className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1.5 pe-3.5 ps-2.5 text-xs font-semibold"><span className="relative flex h-2.5 w-2.5"><span className="absolute inset-0 animate-pulseRing rounded-full bg-yellow" /><span className="relative h-2.5 w-2.5 rounded-full bg-yellow" /></span>What’s new</span>
            <h2 className="mt-4 max-w-2xl text-3xl font-light leading-[1.08] tracking-[-0.03em] sm:text-5xl">Six new ways the loop <span className="font-bold text-yellow">closes itself.</span></h2></div>
          <Link to="/whats-new" className="group inline-flex items-center gap-2 rounded-full bg-yellow px-5 py-3 text-sm font-semibold text-ink transition-transform active:scale-[0.97]">Play with them<ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
        </div>
        <Stagger className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ id, Icon, name, line }) => (
            <StaggerItem key={id}>
              <Link to={`/whats-new#${id}`} className="group relative block h-full overflow-hidden rounded-2xl bg-white/10 p-4 transition-colors hover:bg-white/15">
                <span aria-hidden className="absolute -end-8 -top-8 h-24 w-24 rounded-full bg-yellow/0 transition-all duration-500 group-hover:scale-150 group-hover:bg-yellow/20" />
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-yellow text-ink transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110"><Icon className="h-5 w-5" /></span>
                <p className="relative mt-4 text-sm font-semibold">{name}</p>
                <p className="relative mt-1 text-xs leading-5 text-white/70">{line}</p>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
