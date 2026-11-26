import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, SectionLabel } from '@/components/ui';
import { useReducedMotion } from 'framer-motion';
import { STAGE_LABELS, STAGES } from '@/domain/types';
import type { Stage } from '@/config/domain';

const scenes = [
  { scene_no: 1, caption: "Day 0 — Amina's result is issued", narration: "A screening result leaves the laboratory. Without the system, nobody is assigned.", expected_state: 'RESULT_ISSUED' as Stage, duration_sec: 10 },
  { scene_no: 2, caption: "Without: silence begins. With: owner and clock appear.", narration: "The result sits unseen. No owner, no clock. With the system: a coordinator is assigned and a clock starts.", expected_state: 'PATIENT_NOTIFIED' as Stage, duration_sec: 10 },
  { scene_no: 3, caption: "With: plain-language message and teach-back", narration: "Amina receives a calm, plain-language message. She passes a teach-back check. Without: she was never told.", expected_state: 'PATIENT_ACKNOWLEDGED' as Stage, duration_sec: 10 },
  { scene_no: 4, caption: "With: clinician reviews and refers", narration: "A clinician reviews and makes a referral. Without: the result was never reviewed.", expected_state: 'REFERRAL_MADE' as Stage, duration_sec: 10 },
  { scene_no: 5, caption: "With: receiving provider accepts", narration: "The specialist accepts ownership. Without: the referral disappeared between systems.", expected_state: 'REFERRAL_ACCEPTED' as Stage, duration_sec: 10 },
  { scene_no: 6, caption: "With: stall detected — she can't afford it", narration: "The clock nears its limit. A stall is detected. Amina taps 'I can't afford it.' A navigator is proposed.", expected_state: 'APPOINTMENT_BOOKED' as Stage, duration_sec: 10 },
  { scene_no: 7, caption: "With: she attends and care starts", narration: "A coordinator accepts the navigator. Amina attends her appointment. Care starts.", expected_state: 'CARE_STARTED' as Stage, duration_sec: 10 },
  { scene_no: 8, caption: "With: verified ending", narration: "A clinician signs off with evidence. The audit chain verifies with a green check. The loop is closed.", expected_state: 'CLOSED' as Stage, duration_sec: 10 },
];

const withoutDescriptions = [
  "Amina's result is issued. Nobody is assigned.",
  "The result sits unseen. No owner. No clock.",
  "Amina was never told. She does not know.",
  "The result was never reviewed by a clinician.",
  "The referral disappeared between systems.",
  "Nothing flags it. Silence is recorded as completion.",
  "Amina goes quiet. Nobody asks why.",
  "No verified ending. The loop is open.",
];

export function PatientZeroReplay() {
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const reduce = useReducedMotion();
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [silentDays, setSilentDays] = useState(0);

  const current = scenes[scene];
  const stageIndex = STAGES.indexOf(current.expected_state);

  useEffect(() => {
    if (!playing || reduce) return;
    const duration = (current.duration_sec * 1000) / speed;
    setSilentDays(scene * 12);
    timerRef.current = setTimeout(() => {
      if (scene < scenes.length - 1) setScene(scene + 1);
      else setPlaying(false);
    }, duration);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [scene, playing, speed, reduce, current.duration_sec]);

  const togglePlay = () => { if (scene >= scenes.length - 1 && !playing) { setScene(0); setPlaying(true); } else setPlaying(!playing); };
  const step = () => { setPlaying(false); if (scene < scenes.length - 1) setScene(scene + 1); };
  const restart = () => { setScene(0); setPlaying(false); setSilentDays(0); };
  const scrub = (index: number) => { setScene(index); setPlaying(false); };

  const closedLoop = current.expected_state === 'CLOSED';

  return (
    <div>
      <SectionLabel>Patient Zero replay / synthetic</SectionLabel>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold sm:text-3xl">Amina's journey, two timelines</h2>
          <p className="mt-2 text-sm text-muted">One synthetic patient. The same starting point. Two outcomes.</p>
        </div>
        <Badge tone="yellow">Synthetic patient · Illustration of the mechanism</Badge>
      </div>

      <div className="mt-7 grid gap-5 lg:grid-cols-2">
        <Card className="overflow-hidden p-0">
          <div className="border-b border-line bg-coral/5 p-5">
            <Badge tone="coral">Without the system</Badge>
            <h3 className="mt-4 text-xl font-semibold">Silent days add up</h3>
          </div>
          <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs text-muted">Silent days</span>
              <span className="text-4xl font-semibold tracking-[-0.04em] text-coral">{silentDays}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-coral/15">
              <div className="h-full rounded-full bg-coral transition-all duration-700" style={{ width: `${Math.min(100, (silentDays / 84) * 100)}%` }} />
            </div>
            <div className="mt-6 space-y-3">
              {scenes.slice(0, scene + 1).map((s, i) => (
                <div key={i} className="flex items-start gap-3 rounded-2xl bg-coral/5 p-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-coral text-[10px] font-bold text-white">{i + 1}</span>
                  <p className="text-xs leading-5 text-muted">{withoutDescriptions[i]}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <span className="text-xs text-muted">Loop Closure</span>
              <span className="text-2xl font-bold text-coral">0%</span>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-line bg-mint p-5">
            <Badge tone="mint">With EARLYWISE</Badge>
            <h3 className="mt-4 text-xl font-semibold">An owner, a clock, a verified ending</h3>
          </div>
          <div className="p-6">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-xs text-muted">Stage</span>
              <span className="text-sm font-semibold text-blue">{STAGE_LABELS[current.expected_state]}</span>
            </div>
            <div className="space-y-2">
              {STAGES.slice(0, stageIndex + 1).map((stage, i) => (
                <div key={stage} className="flex items-center gap-3">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${i === stageIndex ? 'bg-yellow text-ink' : closedLoop && i === stageIndex ? 'bg-blue text-white' : 'bg-blue text-white'}`}>{i + 1}</span>
                  <span className={`text-xs ${i === stageIndex ? 'font-semibold text-blue' : 'text-muted'}`}>{STAGE_LABELS[stage]}</span>
                  {stage === 'CLOSED' && <span className="ms-auto text-xs font-semibold text-blue">Verified</span>}
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
              <span className="text-xs text-muted">Loop Closure</span>
              <span className={`text-2xl font-bold ${closedLoop ? 'text-blue' : 'text-muted'}`}>{closedLoop ? '100%' : 'In progress'}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted">Scene {scene + 1} of {scenes.length}</p>
            <h3 className="mt-2 text-lg font-semibold">{current.caption}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{current.narration}</p>
          </div>
        </div>

        <div className="mt-5 h-1.5 rounded-full bg-slate">
          <div className="h-full rounded-full bg-blue transition-all duration-500" style={{ width: `${((scene + 1) / scenes.length) * 100}%` }} />
        </div>
        <div className="mt-2 flex gap-1">
          {scenes.map((_, i) => <button key={i} onClick={() => scrub(i)} className={`h-1 flex-1 rounded-full ${i <= scene ? 'bg-blue' : 'bg-slate'}`} aria-label={`Scene ${i + 1}`} />)}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Button onClick={togglePlay}>{playing ? <><Pause className="h-4 w-4" /> Pause</> : <><Play className="h-4 w-4" /> Play</>}</Button>
          <Button variant="outline" onClick={step}><StepForward className="h-4 w-4" /> Step</Button>
          <Button variant="outline" onClick={restart}><RotateCcw className="h-4 w-4" /> Restart</Button>
          <div className="flex gap-1">
            {[1, 1.5, 2].map((s) => <button key={s} onClick={() => setSpeed(s)} className={`rounded-2xl px-3 py-2 text-xs font-semibold ${speed === s ? 'bg-blue text-white' : 'border border-line text-muted'}`}>{s}x</button>)}
          </div>
          {reduce && <Badge tone="yellow">Reduced motion · step-through mode</Badge>}
        </div>
      </Card>

      {closedLoop && (
        <Card className="mt-5 bg-blue p-8 text-center text-white">
          <h3 className="text-2xl font-semibold">Days saved: 84</h3>
          <p className="mt-3 text-lg">Loop Closure: 100% (simulated)</p>
          <p className="mt-4 text-sm text-white/75">Every result gets an owner, a clock, and a verified ending.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/ledger"><Button variant="quiet">Open the ledger</Button></Link>
            <Link to="/simulation"><Button variant="quiet">Run the simulation <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
        </Card>
      )}
    </div>
  );
}
