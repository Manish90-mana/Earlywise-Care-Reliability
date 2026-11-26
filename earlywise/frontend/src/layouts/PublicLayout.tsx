import type { ReactNode } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useMode } from '@/lib/mode';
import { DemoLink } from '@/components/DemoLink';
import { ArrowUp, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { content } from '@/config';
import { SiteHeader } from '@/components/SiteHeader';
import { Logo } from '@/components/Logo';
import { RouteTransition } from '@/lib/motion';

export function PublicLayout() {
  return <div className="relative min-h-screen overflow-x-clip bg-white text-ink"><div className="relative z-10"><SiteHeader /><main><RouteTransition><Outlet /></RouteTransition></main><Footer /></div></div>;
}

const columns: [string, [string, string][]][] = [
  ['Explore', [['/problem', 'Problem'], ['/how-it-works', 'How it works'], ['/features', 'Features'], ['/whats-new', 'What\u2019s new'], ['/evidence', 'Evidence']]],
  ['Trust', [['/governance', 'Governance'], ['/alignment', 'Challenge alignment'], ['/documentation', 'Documentation'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms & Conditions']]],
  ['Company', [['/about', 'About MEDSKD Labs'], ['/demo', 'Patient Zero demo'], ['/my-care', 'Patient sign-in'], ['/login', 'Staff sign-in']]],
];

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return <Link to={to} className="group flex w-fit items-center gap-2 py-1.5 text-lg font-medium text-white/80 transition-all duration-200 hover:translate-x-1 hover:text-white sm:text-xl"><span className="h-px w-0 bg-yellow transition-all duration-200 group-hover:w-4" />{children}<ArrowUpRight className="h-4 w-4 -translate-x-1 text-yellow opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100" /></Link>;
}

function Footer() {
  const mode = useMode();
  return (
    <footer className="bg-violet-night relative mt-8 w-full overflow-hidden text-white sm:mt-12">
      <div className="mx-auto max-w-[96rem] px-5 sm:px-8 lg:px-12">
        {/* call to action */}
        <div className="flex flex-col gap-8 border-b border-white/15 py-12 sm:py-16 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="max-w-3xl text-4xl font-light leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-7xl">Every result ends in <span className="font-bold text-yellow">care, not silence.</span></h2>
          <div className="flex flex-wrap gap-3">
            <DemoLink className="inline-flex items-center justify-center gap-2 rounded-full bg-yellow px-8 py-4 text-base font-semibold text-ink transition-transform active:scale-[0.97]" iconClass="h-5 w-5" />
            <Link to="/whats-new" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-8 py-4 text-base font-semibold transition-colors hover:bg-white/10">See what’s new<ArrowUpRight className="h-5 w-5" /></Link>
          </div>
        </div>

        {/* brand + link columns */}
        <div className="grid gap-12 py-12 sm:py-16 md:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:gap-10">
          <div className="md:col-span-3 lg:col-span-1">
            <Logo size={56} light />
            <p className="mt-6 max-w-sm text-lg leading-8 text-white/75">{content.brand.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['Synthetic data', 'Prototype', 'Not a medical device'].map((t) => <span key={t} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/85"><ShieldCheck className="h-3.5 w-3.5 text-yellow" />{t}</span>)}
            </div>
          </div>
          {columns.map(([title, items]) => (
            <nav key={title} aria-label={title}>
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.16em] text-yellow">{title}</p>
              {items.map(([to0, label0]) => { const [to, label] = mode === 'real' && to0 === '/demo' ? ['/ledger', 'Dashboard'] : [to0, label0]; return <FooterLink key={to} to={to}>{label}</FooterLink>; })}
            </nav>
          ))}
        </div>
      </div>

      {/* giant watermark */}
      <div aria-hidden translate="no" className="notranslate pointer-events-none relative -mb-[2.2vw] select-none overflow-hidden text-center font-display text-[19vw] font-extrabold leading-[0.8] tracking-[-0.04em] text-white/[0.07]">EARLYWISE</div>

      {/* legal bar */}
      <div className="relative border-t border-white/15 bg-night/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[96rem] flex-col gap-4 px-5 py-6 text-sm text-white/75 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <span>© 2026 MEDSKD Labs · Smarter Decisions. Earlier Prevention.</span>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-base font-semibold text-white">
            <Link to="/privacy" className="underline-offset-4 transition-colors hover:text-yellow hover:underline">Privacy Policy</Link>
            <Link to="/terms" className="underline-offset-4 transition-colors hover:text-yellow hover:underline">Terms & Conditions</Link>
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm transition-colors hover:bg-yellow hover:text-ink">Back to top<ArrowUp className="h-4 w-4" /></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
