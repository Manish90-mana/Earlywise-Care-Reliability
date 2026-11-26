import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui';
import { useDemoTarget } from '@/components/DemoLink';
import { useScrolled } from '@/lib/motion';
import { Logo } from '@/components/Logo';
import { ModeSwitch } from '@/components/ModeSwitch';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

const links = [['/problem', 'Problem'], ['/how-it-works', 'How it works'], ['/features', 'Features'], ['/whats-new', 'What\'s new'], ['/evidence', 'Evidence'], ['/governance', 'Governance'], ['/my-care', 'Patient sign-in']];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const scrolled = useScrolled();
  const demo = useDemoTarget();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  const link = ({ isActive }: { isActive: boolean }) => `whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${isActive ? 'bg-yellow text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`;
  return (
    <>
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6 lg:px-10">
        <div className="mx-auto flex max-w-[96rem] items-center gap-3">
          <div className={`flex min-w-0 flex-1 items-center justify-between gap-4 rounded-full bg-night py-2 pe-2 ps-3 transition-all duration-300 ${scrolled ? 'h-12 shadow-[0_24px_44px_-16px_rgba(27,20,112,0.85)] lg:h-[3.25rem]' : 'h-14 shadow-[0_18px_40px_-18px_rgba(27,20,112,0.7)] lg:h-[3.75rem]'}`}>
            <Logo size={34} byline light className="min-w-0" />
            <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
              {links.map(([to, label]) => <NavLink key={to} to={to} className={link}>{label}{to === '/whats-new' && <span aria-hidden className="relative ms-1.5 inline-flex h-2 w-2 align-middle"><span className="absolute inset-0 animate-pulseRing rounded-full bg-yellow" /><span className="relative h-2 w-2 rounded-full bg-yellow" /></span>}</NavLink>)}
            </nav>
            <div className="flex items-center gap-2">
              <Link to={demo.to} className="hidden lg:block"><Button variant="yellow" className="!px-4 !py-2.5 whitespace-nowrap text-[13px]">{demo.label} <ArrowUpRight className="h-4 w-4" /></Button></Link>
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
            </div>
          </div>
          <div className={`hidden items-center gap-2 rounded-full border border-line bg-white px-2 shadow-sm transition-all duration-300 lg:flex ${scrolled ? 'lg:h-[3.25rem]' : 'lg:h-[3.75rem]'}`}><LanguageSwitcher /><ModeSwitch /></div>
        </div>
      </header>
      {open && (
        <div className="bg-violet-night fixed inset-x-0 bottom-0 top-[4.75rem] z-30 overflow-y-auto lg:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-xl flex-col px-5 pb-10 pt-4">
            {links.map(([to, label]) => <NavLink key={to} to={to} className={({ isActive }) => `border-b border-white/10 py-4 font-display text-2xl ${isActive ? 'text-yellow' : 'text-white'}`}>{label}</NavLink>)}
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-full bg-white p-2"><LanguageSwitcher /><ModeSwitch /></div>
            <Link to={demo.to} className="mt-6"><Button variant="yellow" className="w-full">{demo.label} <ArrowUpRight className="h-4 w-4" /></Button></Link>
            <p className="mt-6 text-xs text-white/60">Synthetic data · Prototype · Not a medical device</p>
          </nav>
        </div>
      )}
    </>
  );
}
