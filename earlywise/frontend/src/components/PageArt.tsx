import { Check, FileCheck2, Lock, ShieldCheck, UserRound } from 'lucide-react';
import { content } from '@/config';

export type ArtKind = 'problem' | 'how' | 'features' | 'evidence' | 'governance' | 'alignment' | 'about' | 'docs';

/** One distinct header illustration per page, built from the same yellow / violet vocabulary. */
export function PageArt({ kind }: { kind: ArtKind }) {
  const dark = kind === 'problem' || kind === 'evidence' || kind === 'alignment' || kind === 'about';
  const shell = dark ? 'bg-violet-night text-white' : 'bg-yellow text-ink';
  return (
    <div aria-hidden className={`relative h-64 overflow-hidden rounded-[2.2rem] lg:h-full lg:min-h-[19rem] ${shell}`}>
      <div className="absolute inset-0 flex items-center justify-center p-6">{art(kind)}</div>
    </div>
  );
}

function art(kind: ArtKind) {
  switch (kind) {
    case 'problem':
      return (
        <div className="flex items-center gap-0">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow text-ink"><FileCheck2 className="h-7 w-7" /></span>
          <span className="h-1 w-10 bg-white/60" />
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-night"><UserRound className="h-7 w-7" /></span>
          <span className="mx-1 h-1 w-8 border-t-4 border-dashed border-coral" />
          <span className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-dashed border-coral font-display text-3xl font-bold text-coral">?</span>
        </div>
      );
    case 'how':
      return (
        <div className="relative h-44 w-44">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-night/40" />
          <div className="absolute inset-6 rounded-full border-2 border-night/60" />
          {content.stages.slice(0, 8).map((_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; return <span key={i} className={`absolute h-4 w-4 rounded-full ${i < 5 ? 'bg-night' : 'bg-white'}`} style={{ left: `calc(50% + ${Math.cos(a) * 80}px - 8px)`, top: `calc(50% + ${Math.sin(a) * 80}px - 8px)` }} />; })}
          <span className="absolute inset-[3.2rem] flex items-center justify-center rounded-full bg-night text-yellow"><Check className="h-7 w-7" strokeWidth={3} /></span>
        </div>
      );
    case 'features':
      return (
        <div className="relative h-40 w-56">
          <div className="absolute start-0 top-4 h-28 w-40 -rotate-6 rounded-2xl bg-white shadow-lift" />
          <div className="absolute start-6 top-2 h-28 w-40 rotate-3 rounded-2xl bg-night p-3 text-white shadow-lift"><span className="block h-2 w-10 rounded-full bg-yellow" /><span className="mt-3 block h-2 w-24 rounded-full bg-white/30" /><span className="mt-2 block h-2 w-16 rounded-full bg-white/20" /></div>
          <span className="absolute end-0 top-0 flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-lift"><Check className="h-5 w-5" strokeWidth={3} /></span>
        </div>
      );
    case 'evidence':
      return (
        <div className="flex h-40 items-end gap-3">
          {[28, 46, 38, 72, 96].map((h, i) => <span key={i} className={`w-9 rounded-t-2xl ${i === 4 ? 'bg-yellow' : 'bg-white/30'}`} style={{ height: `${h}%` }} />)}
        </div>
      );
    case 'governance':
      return (
        <div className="relative flex h-44 w-44 items-center justify-center">
          <div className="absolute inset-0 rounded-full border-[14px] border-night/15" />
          <span className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-night text-yellow"><ShieldCheck className="h-14 w-14" /></span>
          <span className="absolute -end-1 bottom-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink shadow-lift"><Lock className="h-5 w-5" /></span>
        </div>
      );
    case 'alignment':
      return (
        <div className="grid grid-cols-3 gap-3">
          {content.challengeRequirements.slice(0, 6).map((r, i) => <span key={r} className={`flex h-14 w-14 items-center justify-center rounded-2xl ${i % 3 === 0 ? 'bg-yellow text-ink' : 'bg-white/15 text-white'}`}><Check className="h-5 w-5" strokeWidth={3} /></span>)}
        </div>
      );
    case 'about':
      return (
        <div className="flex items-center">
          <span className="flex h-24 w-24 items-center justify-center rounded-full bg-yellow font-display text-4xl font-bold text-ink ring-4 ring-night">S</span>
          <span className="-ms-5 flex h-24 w-24 items-center justify-center rounded-full bg-white font-display text-4xl font-bold text-night ring-4 ring-night">M</span>
        </div>
      );
    default:
      return (
        <div className="relative h-40 w-44">
          <div className="absolute start-0 top-6 h-32 w-28 -rotate-6 rounded-2xl bg-white shadow-lift" />
          <div className="absolute start-14 top-0 h-32 w-28 rotate-6 rounded-2xl bg-night p-4 text-white shadow-lift"><FileCheck2 className="h-6 w-6 text-yellow" /><span className="mt-4 block h-2 w-16 rounded-full bg-white/30" /><span className="mt-2 block h-2 w-10 rounded-full bg-white/20" /></div>
        </div>
      );
  }
}
