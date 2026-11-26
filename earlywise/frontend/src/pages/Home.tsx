import { useEffect, useMemo, useRef, useState } from 'react';
import { DemoLink, ModeText } from '@/components/DemoLink';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Bell, Check, Clock3, MessageCircle, Network, Search, ShieldCheck, Sparkles, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { content } from '@/config';
import { runSimulation } from '@/simulation/engine';
import { paramsFromDefaults } from '@/config/sim';
import { Badge, DotMeter, Notch, PillTabs, StatTile } from '@/components/ui';
import { Avatar, Donut, MiniBars } from '@/components/dash';
import { LogoMark } from '@/components/Logo';
import { NewStrip } from '@/pages/WhatsNew';
import ScanHero, { type SeekReq } from '@/components/ScanHero';

type Stage = (typeof content.stages)[number];
const pct = (n: number) => `${Math.round(n * 100)}%`;

/* ---------- hero helpers ---------- */
/** Text that decodes out of ASCII noise. The real text stays in the DOM, so layout and screen readers are unaffected. */
function Decode({ text, delay = 0 }: { text: string; delay?: number }) {
  const reduce = useReducedMotion();
  const [out, setOut] = useState('');
  const [done, setDone] = useState(!!reduce);
  useEffect(() => {
    if (reduce) return;
    const glyphs = '01ABCDEF+*=:.#%@';
    const t0 = performance.now() + delay * 1000;
    const at = text.split('').map((_, i) => 350 + i * 34 + Math.random() * 260);
    let raf = 0;
    const tick = () => {
      const t = performance.now() - t0;
      if (t < 0) { raf = requestAnimationFrame(tick); return; }
      let all = true, o = '';
      for (let i = 0; i < text.length; i++) { const c = text[i]; if (c === ' ' || t >= at[i]) o += c; else { all = false; o += glyphs[Math.floor(Math.random() * glyphs.length)]; } }
      setOut(o);
      if (all) setDone(true); else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, delay, reduce]);
  return <span className="relative inline-block whitespace-nowrap"><span className={done ? '' : 'opacity-0'}>{text}</span>{!done && <span aria-hidden className="absolute inset-0 text-yellow">{out}</span>}</span>;
}

/** Eases a number toward its target from wherever it currently is. */
function useTween(target: number, ms = 700) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const from = cur.current, t0 = performance.now(); let raf = 0;
    const tick = (now: number) => { const k = Math.min(1, (now - t0) / ms); cur.current = from + (target - from) * (1 - Math.pow(1 - k, 3)); setV(cur.current); if (k < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return v;
}

/* ---------- hero: phone (one case, driven by the scan) ---------- */
function Phone({ stages, stage }: { stages: Stage[]; stage: number }) {
  const last = stages.length - 1;
  const active = Math.max(stage, 0);
  const shown = useTween(stage < 0 ? 0 : (stage / last) * 100);
  const start = Math.min(Math.max(active - 1, 0), stages.length - 3);
  const rows = stages.slice(start, start + 3);
  const status = (i: number) => (stage < 0 ? ['Next', 'bg-slate text-muted'] : i < stage ? ['Done', 'bg-[#34C26A] text-white'] : i === stage ? (stage === last ? ['Verified', 'bg-[#34C26A] text-white'] : ['On clock', 'bg-yellow text-ink']) : ['Next', 'bg-slate text-muted']);
  const hot = stage < 3 ? 0 : stage < 6 ? 3 : stage < 10 ? 1 : 2;
  const caption = stage < 0 ? 'Waiting for a result' : stage >= last ? 'Closure verified · simulated' : 'Case progress · simulated';
  return (
    <div className="relative w-[18.75rem] rounded-[3rem] border-[7px] border-[#0E0A4A] bg-[#0E0A4A] shadow-[0_50px_80px_-30px_rgba(8,4,60,0.9)]">
      <div className="absolute start-1/2 top-2.5 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-[#0E0A4A]" />
      <div className="bg-violet-night overflow-hidden rounded-[2.4rem] text-white">
        <div className="px-4 pb-5 pt-12">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 rounded-full bg-white/10 py-1 pe-3.5 ps-1 text-xs font-semibold"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-white"><LogoMark size={20} /></span>Hi, coordinator</span>
            <span className="flex gap-1.5"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25"><Search className="h-3.5 w-3.5" /></span><span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/25"><Bell className="h-3.5 w-3.5" />{stage >= 0 && stage < last && <span className="absolute end-1 top-1 h-2 w-2 rounded-full bg-yellow" />}</span></span>
          </div>
          <p className="mt-6 text-center text-xs text-white/65">{caption}</p>
          <p className="text-center font-display text-[3.4rem] font-light leading-none tracking-tight">{Math.round(shown)}<span className="text-3xl">%</span></p>
          <div className="mt-5 grid grid-cols-4 gap-2 text-center text-[10px] text-white/70">
            {[[Bell, 'Notify'], [ArrowUpRight, 'Escalate'], [Check, 'Close'], [Sparkles, 'Suggest']].map(([Icon, label], i) => { const I = Icon as typeof Bell; return <div key={label as string}><span className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 ${stage >= 0 && i === hot ? 'bg-yellow text-ink' : 'bg-white/10'}`}><I className="h-4 w-4" /></span><span className="mt-1.5 block">{label as string}</span></div>; })}
          </div>
        </div>
        <div className="rounded-t-[1.8rem] bg-mist p-3 text-ink">
          <div className="flex items-center justify-between px-1 pb-2 pt-1"><p className="font-display text-sm font-semibold">Cases</p><p className="text-[11px] text-muted">View all</p></div>
          <div className="space-y-2">
            <AnimatePresence initial={false} mode="popLayout">
              {rows.map((s, k) => { const i = start + k; const [label, cls] = status(i); return (
                <motion.div layout key={s.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className={`flex items-center gap-2.5 rounded-2xl bg-white p-2.5 ${stage >= 0 && i === stage ? 'ring-2 ring-yellow' : ''}`}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${stage >= 0 && i === stage ? 'bg-night text-yellow' : 'bg-slate text-muted'}`}>{i + 1}</span>
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{s.label}</p><p className="truncate text-[10px] text-muted">{s.owner} · {s.clock}</p></div>
                  <span className={`rounded-md px-2 py-1 text-[10px] font-bold ${cls}`}>{label}</span>
                </motion.div>); })}
            </AnimatePresence>
          </div>
          <div className="mx-auto mt-3 flex w-[88%] items-center justify-between rounded-full bg-white p-1.5 shadow-sm">
            <span className="flex items-center gap-1.5 rounded-full bg-yellow px-3.5 py-2 text-[11px] font-bold"><Network className="h-3.5 w-3.5" />Loop</span>
            {[UserRound, MessageCircle, ShieldCheck].map((I, i) => <span key={i} className="flex h-8 w-8 items-center justify-center text-muted"><I className="h-4 w-4" /></span>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- hero: care-loop rail ---------- */
function Rail({ stages, active, onPick }: { stages: Stage[]; active: number; onPick: (i: number) => void }) {
  const s = stages[active];
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = scroller.current; const el = box?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!box || !el || box.scrollWidth <= box.clientWidth) return;
    box.scrollTo({ left: el.offsetLeft - (box.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  }, [active]);
  return (
    <div>
    <div ref={scroller} className="rail-scroll flex items-center gap-2 overflow-x-auto rounded-full bg-night p-1.5 shadow-[0_24px_50px_-26px_rgba(27,20,112,0.8)] sm:p-2">
      <span className="hidden shrink-0 rounded-full bg-white/10 px-4 py-3 text-sm font-semibold text-white sm:block">Care loop</span>
      <div className="flex min-w-[30rem] flex-1 gap-1.5 sm:min-w-[46rem]" role="tablist" aria-label="Care loop stages">
        {stages.map((st, i) => (
          <button key={st.key} role="tab" aria-selected={i === active} aria-label={st.label} onClick={() => onPick(i)} className={`relative min-h-[2.75rem] overflow-hidden rounded-full px-2 py-3 text-xs font-semibold transition-all duration-500 ease-out sm:px-3 ${i === active ? 'flex-[3.4] bg-yellow text-ink' : i < active ? 'flex-1 bg-white/25 text-white' : 'flex-1 bg-white/[0.07] text-white/55 hover:bg-white/15'}`}>
            <span className="relative block truncate">{i === active ? st.label : i + 1}</span>
            {i === active && <span aria-hidden className="absolute inset-y-0 start-0 w-1/3 animate-sweep bg-gradient-to-r from-transparent via-white/45 to-transparent" />}
          </button>
        ))}
      </div>
      <span className="hidden shrink-0 items-center gap-2 rounded-full bg-white px-4 py-3 text-xs font-semibold text-ink xl:flex"><Clock3 className="h-3.5 w-3.5 text-blue" />{s.owner} · {s.clock}</span>
    </div>
    <p className="mt-2 flex items-center justify-center gap-1.5 px-2 text-center text-xs font-semibold text-night sm:hidden" aria-live="polite"><Clock3 className="h-3.5 w-3.5 shrink-0 text-blue" /><span>Stage {active + 1} · {s.label} · {s.owner} · {s.clock}</span></p>
    </div>
  );
}

function Hero() {
  const stages = content.stages;
  const reduce = useReducedMotion();
  const [stage, setStage] = useState(-1);
  const [seek, setSeek] = useState<SeekReq>(null);
  const heroRef = useRef<HTMLElement>(null);
  const anchorRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const phoneY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const phoneRot = useTransform(scrollYProgress, [0, 1], [2, -3]);
  const active = Math.max(stage, 0);
  const s = stages[active];
  const rise = (d: number) => reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.65, delay: d, ease: [0.22, 1, 0.36, 1] as const } };
  return (
    <section ref={heroRef} className="relative px-2 pb-3 pt-3 sm:px-4 lg:px-5 lg:pt-4">
      <div className="mx-auto max-w-[120rem]">
        <div className="bg-violet-night relative overflow-hidden rounded-[1.5rem] text-white shadow-[0_40px_80px_-44px_rgba(27,20,112,0.95)] sm:rounded-[2.25rem] lg:h-[calc(100svh-11.75rem)] lg:max-h-[42rem] lg:min-h-[28rem]">
          <ScanHero anchorRef={anchorRef} phoneRef={phoneRef} seek={seek} stages={stages.length} onStage={setStage} />
          <div aria-hidden className="pointer-events-none absolute inset-y-0 start-0 z-[1] hidden w-[34%] bg-gradient-to-r from-[#1D1580] via-[#1D1580]/80 to-transparent lg:block" />
          <div className="relative z-10 grid items-center gap-1 px-4 pb-5 pt-6 sm:px-8 sm:pt-8 lg:h-full lg:grid-cols-2 lg:gap-4 lg:px-10 lg:py-5 xl:px-14">
            <div className="contents min-w-0 lg:block lg:max-w-[33rem]">
              <div className="order-1">
                <motion.p {...rise(0)} className="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pe-3.5 ps-1 text-[11px] font-semibold text-white sm:text-xs"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-yellow text-ink"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>Care reliability by MEDSKD Labs</motion.p>
                <h1 aria-label="Every result gets an owner, a clock, and a verified ending." className="mt-3 text-[clamp(1.85rem,6.4vw+0.2rem,2.6rem)] leading-[1.03] tracking-[-0.045em] sm:text-[clamp(2.1rem,4vw+0.6rem,3.2rem)] lg:mt-4 lg:text-[clamp(1.9rem,min(2.8vw+0.7rem,5.6svh+0.2rem),3.7rem)]">
                  <span aria-hidden className="block font-light"><Decode text="Every result gets" delay={0.1} /></span>
                  <span aria-hidden className="block font-light"><Decode text="an owner, a clock," delay={0.3} /></span>
                  <span aria-hidden className="mt-1.5 block"><span className="inline-block rounded-2xl bg-yellow px-3 pb-1 pt-0.5 font-extrabold leading-[1.25] text-ink sm:px-4"><Decode text="and a verified ending." delay={0.55} /></span></span>
                </h1>
              </div>
              <div className="order-3 pt-2 lg:pt-0">
                <motion.p {...rise(0.3)} className="mt-2 max-w-xl text-sm leading-6 text-white/75 sm:text-base sm:leading-7 lg:mt-4 lg:text-[0.95rem] lg:leading-6">{content.hero.subhead}</motion.p>
                <motion.div {...rise(0.38)} className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5 lg:mt-5">
                  <DemoLink className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-yellow px-3 py-3 text-[12.5px] font-bold text-ink transition-all hover:bg-mint active:scale-[0.97] sm:gap-2 sm:px-7 sm:text-sm" iconClass="h-4 w-4" />
                  <Link to="/simulation" className="inline-flex items-center justify-center whitespace-nowrap rounded-full border-2 border-white/35 px-3 py-2.5 text-[12.5px] font-semibold text-white transition-all hover:bg-white/10 active:scale-[0.97] sm:px-7 sm:text-sm">Open the simulation</Link>
                </motion.div>
                <motion.div {...rise(0.46)} className="mt-5 hidden max-w-md grid-cols-3 gap-3 sm:grid lg:hidden">
                  <StatTile tone="yellow" icon={<Network className="h-4 w-4" />} label="Stages" value={String(stages.length)} />
                  <StatTile tone="mist" icon={<Clock3 className="h-4 w-4" />} label="Clock" value="Every stage" />
                  <StatTile tone="night" icon={<ShieldCheck className="h-4 w-4" />} label="Sign-off" value="Human" />
                </motion.div>
              </div>
            </div>
            <div ref={anchorRef} aria-hidden className="pointer-events-none relative order-2 h-[18.5rem] sm:h-[22rem] lg:absolute lg:inset-y-1 lg:end-[19%] lg:start-[37%] lg:h-auto" />
            <motion.div {...rise(0.2)} className="relative order-4 mx-auto mt-2 h-[28rem] w-full max-w-xl min-[400px]:h-[28.5rem] sm:h-[31rem] lg:ml-auto lg:mr-0 lg:mt-0 lg:h-full lg:max-w-[28rem]">
              <div ref={phoneRef} className="absolute start-1/2 top-0 origin-top -translate-x-1/2 scale-[0.74] min-[400px]:scale-[0.78] sm:scale-[0.82] lg:top-1/2 lg:origin-center lg:-translate-y-1/2 lg:scale-[0.8] lg:[@media(min-height:900px)]:scale-[0.88]">
                <motion.div style={reduce ? { rotate: 2 } : { y: phoneY, rotate: phoneRot }}><Phone stages={stages} stage={stage} /></motion.div>
              </div>
              <div className="absolute bottom-10 start-0 z-20 hidden w-48 -rotate-2 sm:block lg:-start-24">
                <Notch tone="yellow" bodyClassName="p-3.5" to="/how-it-works" label="See how it works">
                  <p className="pe-8 text-[11px] font-semibold text-ink/70">{stage < 0 ? 'Waiting for a result' : `Now at stage ${active + 1}`}</p>
                  <p className="mt-1 font-display text-[15px] font-bold leading-tight">{s.label}</p>
                  <div className="mt-2.5 flex items-center justify-between text-xs"><span className="inline-flex items-center gap-1.5"><UserRound className="h-3.5 w-3.5" />{s.owner}</span><DotMeter level={Math.min(5, 1 + Math.floor(active / 2.5))} label="Urgency" /></div>
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-night px-2.5 py-1 text-[11px] font-semibold text-white"><Clock3 className="h-3 w-3 text-yellow" />{s.clock}</p>
                </Notch>
              </div>
              <div className="absolute end-0 top-1 z-30 hidden w-48 rotate-2 items-center gap-2.5 rounded-2xl bg-white p-2.5 text-ink shadow-lift sm:flex lg:-end-4">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow text-ink"><ShieldCheck className="h-4 w-4" /></span>
                <span className="min-w-0"><span className="block text-[13px] font-bold leading-tight">Evidence before closure</span><span className="mt-0.5 block text-[10.5px] leading-tight text-muted">From system records</span></span>
              </div>
            </motion.div>
          </div>
        </div>
        <div className="mt-3">
          <Rail stages={stages} active={active} onPick={(i) => { setStage(i); setSeek({ i, n: Date.now() }); }} />
        </div>
      </div>
    </section>
  );
}

/* ---------- scrolling event ticker ---------- */
function Ticker() {
  const events = ['Result received', 'Owner assigned', 'Clock started', 'Patient notified', 'Teach-back passed', 'Care started', 'Evidence attached', 'Human sign-off', 'Verified closure'];
  return (
    <section aria-label="What happens to every result" className="py-4 sm:py-6">
      <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee flex w-max gap-3">
          {[...events, ...events].map((t, i) => <span key={i} aria-hidden={i >= events.length} className={`inline-flex items-center gap-2 rounded-full py-2 pe-4 ps-2 text-sm font-semibold ${i % 3 === 2 ? 'bg-yellow text-ink' : 'border border-line bg-white'}`}><span className={`flex h-7 w-7 items-center justify-center rounded-full ${i % 3 === 2 ? 'bg-night text-yellow' : 'bg-night text-white'}`}><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>{t}</span>)}
        </div>
      </div>
    </section>
  );
}

/* ---------- live board: a feed and a mini dashboard ---------- */
const FEED = [
  ['Coordinator', 'CO', 'Assigned an owner to the lipid panel result', 'Owner assigned'],
  ['Clinician', 'CL', 'Accepted the referral and started the clock', 'Clock started'],
  ['System', 'SY', 'Sent the patient a secure link', 'Patient notified'],
  ['Patient', 'PT', 'Answered the teach-back question', 'Teach-back passed'],
  ['Navigator', 'NV', 'Rebooked after the patient said transport was hard', 'Stall resolved'],
  ['Clinician', 'CL', 'Confirmed the appointment was attended', 'Care started'],
  ['Quality lead', 'QL', 'Signed off with attached evidence', 'Verified closure'],
] as const;

function LiveBoard({ closure }: { closure: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(5);
  useEffect(() => { if (reduce) return; const id = setInterval(() => setN((v) => v + 1), 2600); return () => clearInterval(id); }, [reduce]);
  const age = ['now', '1m', '3m', '6m', '9m'];
  const rows = Array.from({ length: 5 }).map((_, k) => ({ key: n - k, ev: FEED[(((n - k) % FEED.length) + FEED.length) % FEED.length], age: age[k] }));
  const week = [['Mon', 12], ['Tue', 18], ['Wed', 14], ['Thu', 22], ['Fri', 19], ['Sat', 7], ['Sun', 5]] as const;
  return (
    <section className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[96rem]">
        <h2 className="max-w-3xl text-[1.75rem] font-light leading-[1.08] tracking-[-0.035em] min-[400px]:text-3xl sm:text-5xl lg:text-6xl">Watch a loop <span className="font-bold">do its work.</span></h2>
        <div className="mt-6 grid gap-4 sm:mt-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-6">
          <div className="rounded-lg border border-line bg-white p-4 shadow-[0_20px_40px_-30px_rgba(27,20,112,0.5)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-display text-lg font-bold sm:text-xl">Live loop feed</p><span className="inline-flex items-center gap-2 rounded-full bg-lavender px-3 py-1.5 text-[11px] font-semibold text-deep"><span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-pulseRing rounded-full bg-[#34C26A]" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#34C26A]" /></span>Simulated</span></div>
            <ul className="mt-4 space-y-2">
              <AnimatePresence initial={false} mode="popLayout">
                {rows.map(({ key, ev, age: a }, k) => (
                  <motion.li layout key={key} initial={{ opacity: 0, y: -18, scale: 0.97 }} animate={{ opacity: 1 - k * 0.12, y: 0, scale: 1 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }} className={`flex items-center gap-2.5 rounded-2xl p-2 pe-3 sm:gap-3 sm:p-2.5 ${k === 0 ? 'bg-yellow' : 'bg-mist'}`}>
                    <Avatar size="lg" tone={k === 0 ? 1 : (key % 4)} initials={ev[1]} />
                    <div className="min-w-0 flex-1"><p className="line-clamp-2 text-[13px] font-semibold leading-snug sm:truncate sm:text-sm">{ev[2]}</p><p className="text-[11px] opacity-65">{ev[0]} · {a}</p></div>
                    <span className="hidden shrink-0 sm:block"><Badge tone={k === 0 ? 'dark' : 'blue'}>{ev[3]}</Badge></span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
          <div className="bg-violet-night grid min-w-0 gap-5 rounded-lg p-5 text-white sm:grid-cols-2 sm:p-6 lg:grid-cols-1">
            <div className="flex min-w-0 items-center gap-4"><Donut value={closure} size={96} stroke={11} dark /><div><p className="font-display text-xl font-bold leading-tight">Closed with proof</p><p className="mt-1 text-xs text-white/65">Share of simulated results that reach a verified ending.</p></div></div>
            <div><p className="mb-3 text-xs font-semibold text-white/70">Closures this week, simulated</p><div className="[&_span]:!text-white/60 [&_.font-bold]:!text-white [&>div>div>div:first-child]:!bg-white/10"><MiniBars height={118} data={week.map(([label, value], i) => ({ label, value, active: i === 3 }))} /></div></div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- proof band ---------- */
function Proof({ base, sys }: { base: number; sys: number }) {
  const bars = [{ label: 'Baseline follow-up', v: base, cls: 'bg-white/25 text-white' }, { label: 'With owners, clocks and proof', v: sys, cls: 'bg-yellow text-ink' }];
  return (
    <section className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
      <motion.div initial={{ opacity: 0, y: 44, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className="bg-violet-night relative mx-auto grid max-w-[96rem] gap-8 overflow-hidden rounded-[1.8rem] p-5 text-white sm:gap-10 sm:rounded-[2.4rem] sm:p-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="relative">
          <p className="text-sm font-semibold text-yellow">Simulated, 3,000 cases</p>
          <h2 className="mt-3 text-3xl font-light leading-[1.05] tracking-[-0.03em] sm:text-5xl">Results stop disappearing <span className="font-bold">when someone owns the next step.</span></h2>
          <Link to="/evidence" className="mt-6 inline-flex items-center gap-2 rounded-full bg-yellow px-5 py-3 text-sm font-semibold text-ink transition-transform active:scale-[0.97] sm:mt-7">See the evidence <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <div className="relative space-y-5">
          {bars.map((b, i) => (
            <div key={b.label}>
              <div className="mb-2 flex items-end justify-between gap-3"><p className="min-w-0 text-sm leading-5 text-white/75">{b.label}</p><p className="shrink-0 font-display text-3xl font-semibold sm:text-4xl">{pct(b.v)}</p></div>
              <div className="h-12 overflow-hidden rounded-full bg-white/10 p-1.5 sm:h-14"><motion.div initial={{ width: 0 }} whileInView={{ width: `${Math.max(8, b.v * 100)}%` }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.1, delay: i * 0.2, ease: [0.22, 1, 0.36, 1] }} className={`flex h-full items-center justify-end rounded-full pe-3 text-[11px] font-bold whitespace-nowrap sm:pe-4 sm:text-xs ${b.cls}`}>{i === 1 ? 'Verified closure' : 'Unowned'}</motion.div></div>
            </div>
          ))}
          <p className="text-xs text-white/55">Synthetic data. Not a clinical claim.</p>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- bento: what it does ---------- */
function Bento() {
  const [a, b, c] = content.capabilities;
  const checks = ['Attendance recorded', 'Care started', 'Teach-back passed', '3 contact attempts'];
  const bars = [62, 38, 81, 24, 55];
  return (
    <section className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[96rem]">
        <h2 className="max-w-3xl text-[1.75rem] font-light leading-[1.08] tracking-[-0.035em] min-[400px]:text-3xl sm:text-5xl lg:text-6xl">Three things that make a <span className="font-bold">loop close.</span></h2>
        <div className="rail-scroll -mx-3 mt-6 flex snap-x snap-mandatory scroll-px-3 gap-4 overflow-x-auto px-3 pb-5 pt-5 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-12 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 lg:pt-0">
          <Notch tone="blue" to="/features" label={`Read about ${a.title}`} className="max-lg:w-[86%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[22rem] lg:col-span-5" bodyClassName="p-5 sm:p-9">
            <p className="font-display text-2xl font-bold leading-tight sm:text-4xl">{a.title}</p>
            <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">{a.description}</p>
            <ul className="mt-7 space-y-2">{checks.map((t, i) => <li key={t} className="flex items-center gap-3 rounded-full bg-white/10 py-2 pe-4 ps-2 text-sm"><span className={`flex h-7 w-7 items-center justify-center rounded-full ${i < 3 ? 'bg-yellow text-ink' : 'border border-white/40 text-white/60'}`}>{i < 3 ? <Check className="h-4 w-4" strokeWidth={3} /> : <span className="text-[11px] font-bold">2/3</span>}</span>{t}</li>)}</ul>
          </Notch>
          <Notch tone="yellow" to="/features" label={`Read about ${b.title}`} className="max-lg:w-[86%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[22rem] lg:col-span-7" bodyClassName="p-5 sm:p-9">
            <p className="font-display text-2xl font-bold leading-tight sm:text-4xl">{b.title}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-ink/75">{b.description}</p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[1.4rem] rounded-es-md bg-white p-4 text-sm shadow-sm"><p className="text-[11px] font-semibold text-muted">Patient taps</p><p className="mt-1 font-semibold">I can’t get time off work.</p></div>
              <div className="rounded-[1.4rem] rounded-ee-md bg-night p-4 text-sm text-white sm:mt-6"><p className="text-[11px] font-semibold text-yellow">Proposed response</p><p className="mt-1">Offer an evening slot. A coordinator can accept, edit or override.</p></div>
            </div>
          </Notch>
          <Notch tone="mist" to="/latency-map" label={`Open ${c.title}`} className="max-lg:w-[86%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[22rem] lg:col-span-7" bodyClassName="p-5 sm:p-9">
            <p className="font-display text-2xl font-bold leading-tight sm:text-4xl">{c.title}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">{c.description}</p>
            <div className="mt-7 flex h-32 items-end gap-3">{bars.map((h, i) => <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${h}%` }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.08 }} className={`flex-1 rounded-t-2xl ${h > 75 ? 'bg-coral' : h > 50 ? 'bg-yellow' : 'bg-blue'}`} />)}</div>
            <p className="mt-2 text-[11px] text-muted">Share of results lost at each handoff, simulated.</p>
          </Notch>
          <div className="relative overflow-hidden rounded-lg bg-night p-5 text-white max-lg:w-[86%] max-lg:shrink-0 max-lg:snap-start sm:max-lg:w-[22rem] sm:p-9 lg:col-span-5">
            <p className="font-display text-3xl font-bold leading-tight">Humans decide.</p>
            <p className="mt-3 max-w-xs text-sm leading-6 text-white/70">Escalation is human-governed. The system prompts, people decide.</p>
            <div className="relative mt-6 flex flex-wrap gap-2">{content.principles.map((p) => <span key={p} className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold">{p}</span>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- roles ---------- */
type Role = 'coordinators' | 'leads' | 'patients';
function Roles({ base, sys }: { base: number; sys: number }) {
  const [role, setRole] = useState<Role>('coordinators');
  const queue = [['Result · patient notified', 4, 'Coordinator'], ['Referral · awaiting accept', 2, 'Clinician'], ['Appointment · not attended', 5, 'Navigator']] as const;
  const panels: Record<Role, { title: string; body: string; cta: string; to: string; visual: JSX.Element }> = {
    coordinators: { title: 'Know who acts next, every time.', body: 'One queue, one owner, one clock per stage. Stalled cases surface with a simple question for the patient.', cta: 'Explore the product', to: '/features', visual: (
      <div className="w-full max-w-md space-y-3">{queue.map(([t, lvl, who]) => <div key={t} className="flex items-center gap-3 rounded-full bg-white p-2 pe-5 text-ink shadow-sm"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night text-yellow"><Clock3 className="h-5 w-5" /></span><div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold sm:text-sm">{t}</p><p className="text-[11px] text-muted">{who}</p></div><DotMeter level={lvl} /></div>)}</div>) },
    leads: { title: 'See where the loop leaks.', body: 'A blameless view of handoffs and decision latency, with every simulated assumption open to edit.', cta: 'Open the simulation', to: '/simulation', visual: (
      <div className="grid w-full max-w-md grid-cols-1 gap-3 min-[440px]:grid-cols-2"><StatTile tone="mist" icon={<Network className="h-4 w-4" />} label="Closure, baseline" value={pct(base)} /><StatTile tone="yellow" icon={<Check className="h-4 w-4" />} label="Closure, with system" value={pct(sys)} /><StatTile tone="mist" icon={<Clock3 className="h-4 w-4" />} label="Stages tracked" value={String(content.stages.length)} /><StatTile tone="night" icon={<UserRound className="h-4 w-4" />} label="Cases simulated" value="3,000" /></div>) },
    patients: { title: 'Patients say what is in the way.', body: 'A secure link, a teach-back question and one tap to explain a stall. No password, no jargon.', cta: 'Try the patient view', to: '/my-care', visual: (
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-5 text-ink shadow-lift"><p className="text-[11px] font-semibold text-muted">Your care team</p><p className="mt-1 font-display text-xl font-semibold leading-tight">What happens next with your result?</p><div className="mt-4 space-y-2">{['Book my follow-up scan', 'I need help getting there', 'I’m worried about it'].map((t, i) => <span key={t} className={`flex items-center justify-between rounded-full px-4 py-3 text-sm font-semibold ${i === 0 ? 'bg-yellow' : 'bg-mist'}`}>{t}{i === 0 && <Check className="h-4 w-4" strokeWidth={3} />}</span>)}</div></div>) },
  };
  const p = panels[role];
  return (
    <section className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[96rem]">
        <div className="flex min-w-0 flex-col items-start justify-between gap-4 md:flex-row md:items-end md:gap-5"><h2 className="text-[1.75rem] font-light leading-[1.08] tracking-[-0.035em] min-[400px]:text-3xl sm:text-5xl lg:text-6xl">One loop, <span className="font-bold">three views.</span></h2><PillTabs tabs={[{ value: 'coordinators', label: 'Coordinators' }, { value: 'leads', label: 'Program leads' }, { value: 'patients', label: 'Patients' }]} value={role} onChange={setRole} /></div>
        <div className="relative mt-6 overflow-hidden rounded-[1.8rem] bg-yellow p-4 sm:mt-8 sm:rounded-[2.4rem] sm:p-12">
          <AnimatePresence mode="wait">
            <motion.div key={role} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.28 }} className="relative grid items-center gap-8 md:grid-cols-2">
              <div className="md:ps-14"><h3 className="max-w-md text-2xl font-bold leading-tight sm:text-5xl">{p.title}</h3><p className="mt-4 max-w-md text-sm leading-6 text-ink/75">{p.body}</p><Link to={p.to} className="mt-7 inline-flex items-center gap-2 rounded-full bg-night px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-blue active:scale-[0.97]">{p.cta} <ArrowRight className="h-4 w-4" /></Link></div>
              <div className="flex justify-center">{p.visual}</div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------- closing ---------- */
function Closing() {
  return (
    <section className="px-3 pb-8 pt-6 sm:px-6 sm:pb-10 sm:pt-8 lg:px-10">
      <motion.div initial={{ opacity: 0, y: 44, scale: 0.97 }} whileInView={{ opacity: 1, y: 0, scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }} className="bg-violet-night relative mx-auto grid max-w-[96rem] items-center gap-7 overflow-hidden rounded-[1.8rem] p-5 text-white sm:gap-8 sm:rounded-[2.4rem] sm:p-14 md:grid-cols-2">
        <div className="relative">
          <h2 className="text-[1.75rem] font-light leading-[1.08] tracking-[-0.035em] min-[400px]:text-3xl sm:text-5xl lg:text-6xl">Every result ends in <span className="font-bold text-yellow">care, not silence.</span></h2>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/70"><ModeText mock="Walk Patient Zero through the loop, or open the simulation and change the assumptions yourself." real="Open your dashboard, or open the simulation and change the assumptions yourself." /></p>
          <div className="mt-6 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap sm:mt-7"><DemoLink className="inline-flex items-center justify-center gap-2 rounded-full bg-yellow px-6 py-3.5 text-sm font-semibold text-ink transition-transform active:scale-[0.97]" iconClass="h-4 w-4" /><Link to="/simulation" className="inline-flex items-center justify-center rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-white hover:text-ink">Open the simulation</Link></div>
        </div>
        <div className="relative grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">{content.challengeRequirements.slice(0, 4).map((r) => <div key={r} className="rounded-2xl bg-white/10 p-4 text-xs leading-5"><span className="mb-3 flex h-7 w-7 items-center justify-center rounded-full bg-yellow text-ink"><Check className="h-4 w-4" strokeWidth={3} /></span>{r}</div>)}</div>
      </motion.div>
    </section>
  );
}

export function Home() {
  const sim = useMemo(() => runSimulation('earlywise-2026', paramsFromDefaults(), false), []);
  const base = sim.baseline.loopClosureRate;
  const sys = sim.system.loopClosureRate;
  return (
    <>
      <Hero />
      <Ticker />
      <Proof base={base} sys={sys} />
      <Bento />
      <NewStrip />
      <LiveBoard closure={sys} />
      <Roles base={base} sys={sys} />
      <Closing />
    </>
  );
}