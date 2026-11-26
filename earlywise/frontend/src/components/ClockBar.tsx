import { Clock3, RotateCcw } from 'lucide-react';
import { advanceClock, formatOffset, resetClock, simNow, useSimOffset } from '@/lib/simClock';
import { useMode } from '@/lib/mode';

const STEPS: [string, number][] = [['+1h', 1], ['+6h', 6], ['+1d', 24], ['+3d', 72], ['+7d', 168]];

/** Moves the synthetic clock so reviewers can watch clocks, reminders and escalations react. Mock mode only. */
export function ClockBar({ inline = false }: { inline?: boolean }) {
  const mode = useMode(); const offset = useSimOffset();
  if (mode !== 'mock') return null;
  const shown = simNow().toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  return <div role="group" aria-label="Simulated clock" className={`${inline ? '' : 'fixed bottom-4 start-1/2 z-40 -translate-x-1/2 shadow-[0_18px_40px_-16px_rgba(27,20,112,0.55)]'} flex flex-wrap items-center gap-2 rounded-full border border-violet-200 bg-white/95 px-3 py-2 text-xs text-ink backdrop-blur`}>
    <span className="inline-flex items-center gap-1.5 font-semibold text-violet-night"><Clock3 size={14} aria-hidden="true" />Simulated time</span>
    <span className="rounded-full bg-violet-50 px-2 py-0.5 font-medium tabular-nums" aria-live="polite">{shown}{offset > 0 && <span className="ms-1 text-violet-700">({formatOffset(offset)})</span>}</span>
    {STEPS.map(([label, hours]) => <button key={label} type="button" onClick={() => advanceClock(hours)} className="rounded-full border border-violet-200 px-2.5 py-1 font-semibold text-violet-night transition hover:bg-violet-night hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500" aria-label={`Move the simulated clock forward ${label.slice(1)}`}>{label}</button>)}
    <button type="button" onClick={resetClock} disabled={offset === 0} className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold text-ink/70 transition hover:text-violet-night disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"><RotateCcw size={12} aria-hidden="true" />Reset</button>
  </div>;
}
