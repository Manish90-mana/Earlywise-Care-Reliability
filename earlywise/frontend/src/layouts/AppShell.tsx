import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Bell, Bot, FileSearch, FlaskConical, GitBranch, Home as HomeIcon, LayoutDashboard, LogOut, Menu, MessageCircleQuestion, Network, PanelLeft, Search, Settings2, ShieldCheck, Stethoscope, Table2, UserCog, UserRound, Users, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, realApi } from '@/api/client';
import { request } from '@/api/http';
import { Badge, Select } from '@/components/ui';
import { SiteHeader } from '@/components/SiteHeader';
import { RouteTransition, useScrolled } from '@/lib/motion';
import { WeekStrip } from '@/components/dash';
import { ClockBar } from '@/components/ClockBar';
import { Logo } from '@/components/Logo';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ModeSwitch } from '@/components/ModeSwitch';
import { useEnabled, useKey } from '@/hooks/data';
import { ChangePassword } from '@/pages/Login';
import { useMode } from '@/lib/mode';
import { setWorkspaceRole, useWorkspaceRole, type WorkspaceRole } from '@/lib/role';
import { clearSession, getSession, useSession } from '@/lib/session';

const baseItems = [['/demo','Patient Zero',LayoutDashboard],['/ledger','Case ledger',Table2],['/ledger/queues','Queues',Network],['/agent','Agent desk',Bot],['/latency-map','Latency map',Stethoscope],['/autopsies','Leak autopsies',ShieldCheck],['/insights/reasons','Stall reasons',Users],['/case-lab','Case Lab',FlaskConical],['/referrals','Referral monitor',GitBranch],['/leak-scan','Leak scan',FileSearch],['/simulation','Simulation',Settings2]] as const;
const staffItems = [['/patients','Patients',UserRound],['/consults','Consultations',MessageCircleQuestion]] as const;
const adminItem = ['/admin','Administration',UserCog] as const;
const roles: WorkspaceRole[] = ['Care Coordinator','Clinician','Quality Lead','Patient preview','Administrator'];

function Notifications({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const mode = useMode();
  const q = useQuery({ queryKey: useKey('notifications'), enabled: useEnabled(), refetchInterval: 30_000, queryFn: () => api().notifications() });
  const read = useMutation({ mutationFn: () => realApi.markRead(), onSuccess: () => qc.invalidateQueries({ queryKey: ['real'] }) });
  const items = q.data?.notifications ?? [];
  return <div className="absolute end-4 top-12 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-line bg-white p-4 shadow-soft"><div className="flex items-center justify-between"><p className="text-sm font-semibold">Notifications</p><button onClick={onClose} aria-label="Close notifications"><X className="h-4 w-4 text-muted" /></button></div>
    {mode === 'mock' ? <p className="mt-3 border-t border-line pt-3 text-xs leading-5 text-muted">Mock mode: 2 cases are approaching their stage clock. Real alerts appear here in Real mode.</p>
      : items.length === 0 ? <p className="mt-3 border-t border-line pt-3 text-xs text-muted">{q.isLoading ? 'Loading…' : 'You are all caught up.'}</p>
      : <><ul className="mt-3 max-h-80 divide-y divide-line overflow-y-auto border-t border-line">{items.map((n) => <li key={n.id} className="py-3"><p className={`text-xs ${n.read ? 'text-muted' : 'font-semibold'}`}>{n.title}</p><p className="mt-1 text-xs leading-5 text-muted">{n.text}</p>{n.caseId && (n.kind === 'consult' || n.kind === 'consult_answer'
            ? <Link onClick={onClose} to={`/consults?tab=${n.kind === 'consult' ? 'open' : 'answered'}&case=${encodeURIComponent(n.caseId)}`} className="mt-1 inline-block text-xs font-semibold text-blue">{n.kind === 'consult' ? 'Open waiting consultations' : 'Open the answer'}</Link>
            : <Link onClick={onClose} to={`/cases/${n.caseId}`} className="mt-1 inline-block text-xs font-semibold text-blue">Open {n.caseId}</Link>)}</li>)}</ul><button onClick={() => read.mutate()} className="mt-3 text-xs font-semibold text-blue">Mark all as read</button></>}
  </div>;
}

type NavItem = readonly [string, string, React.ElementType];
function CommandPalette({ items, onClose }: { items: readonly NavItem[]; onClose: () => void }) {
  const [q, setQ] = useState(''); const [i, setI] = useState(0); const nav = useNavigate();
  const list = items.filter(([, label]) => label.toLowerCase().includes(q.toLowerCase()));
  const go = (to: string) => { nav(to); onClose(); };
  useEffect(() => setI(0), [q]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setI((n) => Math.min(list.length - 1, n + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((n) => Math.max(0, n - 1)); }
    else if (e.key === 'Enter' && list[i]) go(list[i][0]);
    else if (e.key === 'Escape') onClose();
  };
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-night/50 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.18 }} className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-soft" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Jump to a page">
        <div className="flex items-center gap-3 border-b border-line p-4"><Search className="h-5 w-5 text-blue" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Jump to a page…" aria-label="Jump to a page" className="min-w-0 flex-1 bg-transparent text-base outline-none" style={{ boxShadow: 'none', borderColor: 'transparent', backgroundColor: 'transparent' }} /><kbd className="rounded-md border border-line bg-mist px-1.5 py-0.5 text-[10px] font-semibold text-muted">esc</kbd></div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {list.map(([to, label, Icon], k) => <li key={to}><button onMouseEnter={() => setI(k)} onClick={() => go(to)} className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start text-sm font-medium transition-colors ${k === i ? 'bg-lavender' : ''}`}><span className={`flex h-9 w-9 items-center justify-center rounded-full ${k === i ? 'bg-night text-yellow' : 'bg-mist text-deep'}`}><Icon className="h-4 w-4" /></span>{label}<ArrowUpRight className="ms-auto h-4 w-4 opacity-40" /></button></li>)}
          {!list.length && <li className="p-6 text-center text-sm text-muted">No pages match “{q}”.</li>}
        </ul>
      </motion.div>
    </div>
  );
}

export function AppShell() {
  const [collapsed,setCollapsed] = useState(false); const [mobileOpen,setMobileOpen] = useState(false); const [notice,setNotice] = useState(false); const [palette,setPalette] = useState(false); const bottomRef = useRef<HTMLDivElement>(null);
  const scrolled = useScrolled(); const role = useWorkspaceRole(); const mode = useMode(); const session = useSession(); const location = useLocation(); const qc = useQueryClient();
  const isPatientLink = location.pathname.startsWith('/p/');
  const unread = useQuery({ queryKey: useKey('notifications'), enabled: useEnabled() && mode === 'real' && !isPatientLink, refetchInterval: 30_000, queryFn: () => api().notifications() }).data?.unread ?? 0;

  useEffect(() => {
    const on = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette((v) => !v); } };
    window.addEventListener('keydown', on); return () => window.removeEventListener('keydown', on);
  }, []);
  useEffect(() => {
    const box = bottomRef.current; const el = box?.querySelector<HTMLElement>('[aria-current="page"]');
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  }, [location.pathname]);

  // Real mode: nobody gets past this point without a verified session. (The server enforces it again on every call.)
  if (mode === 'real' && !isPatientLink) {
    if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
    if (session.user.mustChangePassword) return <><SiteHeader /><ChangePassword session={session} onDone={() => undefined} /></>;
  }
  const careRoles = ['Care Coordinator', 'Clinician', 'Patient Navigator', 'Nurse'];
  // Patient Zero is a synthetic walkthrough: it is only part of the workspace in Mock mode.
  const myDay = ['/my-day', 'My day', LayoutDashboard] as const;
  const core: readonly NavItem[] = mode === 'real' ? [...(careRoles.includes(role) ? [myDay] : []), ...baseItems.filter(([to]) => to !== '/demo')] : baseItems;
  const items: readonly NavItem[] = role === 'Administrator' ? [...core, adminItem] : mode === 'real' && careRoles.includes(role) ? [core[0]!, core[1]!, ...staffItems, ...core.slice(2)] : core;
  const navAll: NavItem[] = [['/', 'Home', HomeIcon], ...items];
  const extraTitles: Record<string, string> = { '/admin': 'Administration', '/account': 'Account', '/patients': 'Patients', '/consults': 'Consultations' };
  const extraIcons: Record<string, typeof UserCog> = { '/admin': UserCog, '/account': UserRound, '/patients': UserRound, '/consults': MessageCircleQuestion };
  const current = items.find(([to]) => location.pathname === to)?.[1] ?? extraTitles[location.pathname] ?? (location.pathname.startsWith('/cases/') ? 'Case detail' : 'Workspace');
  const signOut = async () => { const s = getSession(); if (s) await request('/auth/logout', { method: 'POST', body: { refreshToken: s.refreshToken }, auth: false }).catch(() => undefined); clearSession(); qc.clear(); };
  const showBell = !isPatientLink;
  if (isPatientLink) return <div className="relative min-h-screen bg-white text-ink"><Outlet /></div>;
  const blurbs: Record<string, string> = { '/my-day': 'Today’s counts, what to act on first, and updates.', '/demo': 'Follow one synthetic patient through two timelines.', '/ledger': 'Every case, every signed event.', '/agent': 'What the agent suggests next, and why. You decide.', '/ledger/queues': 'Who acts next, and how long they have.', '/latency-map': 'Where handoffs slow down.', '/autopsies': 'Blameless reviews of where loops leak.', '/insights/reasons': 'Why patients stall, in their own words.', '/case-lab': 'Bring your own case and watch the engine respond.', '/referrals': 'Every referral, where it is stuck and for how long.', '/leak-scan': 'Upload past results. Nothing leaves your browser.', '/simulation': 'Change the assumptions and rerun the loop.', '/patients': 'Patients, consent and contact details.', '/consults': 'Questions from patients, with response clocks.', '/admin': 'People, roles and delivery.', '/account': 'Your sign-in and alerts.' };
  const blurb = blurbs[location.pathname] ?? (location.pathname.startsWith('/cases/') ? 'One case, its owner, clock and evidence.' : 'Care reliability workspace.');
  const accents = ['bg-yellow text-ink', 'bg-blue text-white', 'bg-night text-yellow', 'bg-lavender text-deep'];
  const currentIndex = items.findIndex(([to]) => location.pathname === to);
  const CurrentIcon = (currentIndex >= 0 ? items[currentIndex][2] : extraIcons[location.pathname]) ?? FileSearch;
  const accent = accents[(currentIndex >= 0 ? currentIndex : 0) % accents.length];
  const shapeIndex = (currentIndex >= 0 ? currentIndex : location.pathname.length) % 3;
  const bannerTone = ['bg-lavender text-night', 'bg-yellow text-ink', 'bg-mist text-night'][shapeIndex];
  const navCls = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-colors ${isActive ? 'bg-yellow font-semibold text-ink' : 'text-white/75 hover:bg-white/10 hover:text-white'}`;
  const roleSelect = mode === 'mock' && <Select value={role} onChange={(v) => setWorkspaceRole(v as WorkspaceRole)} label="Workspace role" icon={<Users className="h-3.5 w-3.5" />} className="w-48" options={roles.map((item) => ({ value: item, label: item }))} />;
  const userChip = mode === 'real' && session && <div className="flex items-center gap-2 rounded-full bg-mist py-1 pe-3 ps-1 text-xs"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-night text-[10px] font-bold text-yellow">{session.user.initials}</span><Link to="/account" className="font-semibold hover:text-blue">{session.user.name}</Link><span className="hidden text-muted xl:inline">· {role}</span><button onClick={() => void signOut()} className="ms-1 text-muted hover:text-coral" aria-label="Sign out"><LogOut className="h-3.5 w-3.5" /></button></div>;
  return <div className="relative min-h-screen bg-white text-ink">
    <aside className={`${collapsed ? 'w-[76px]' : 'w-60'} bg-violet-night fixed inset-y-3 start-3 z-30 hidden flex-col overflow-hidden rounded-[28px] text-white shadow-[0_30px_60px_-30px_rgba(27,20,112,0.8)] transition-all duration-300 lg:flex`}>
      <div className={`relative flex h-16 items-center ${collapsed ? 'justify-center' : 'justify-between px-4'}`}>
        {collapsed ? <Logo size={30} wordmark={false} light to="/" /> : <Logo size={30} light to="/" />}
        {!collapsed && <button onClick={() => setCollapsed(true)} className="rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Collapse sidebar"><PanelLeft className="h-4 w-4" /></button>}
      </div>
      {collapsed && <button onClick={() => setCollapsed(false)} className="relative mx-auto mb-1 rounded-full p-2 text-white/60 hover:bg-white/10 hover:text-white" aria-label="Expand sidebar"><PanelLeft className="h-4 w-4 rotate-180" /></button>}
      <nav className="relative flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Workspace">{!collapsed && <p className="px-3.5 pb-2 text-xs font-semibold text-white/50">Workspace</p>}{navAll.map(([to,label,Icon]) => <NavLink key={to} to={to} end title={label} className={navCls}><Icon className="h-4 w-4 shrink-0" />{!collapsed && label}</NavLink>)}</nav>
      {!collapsed && <div className="relative m-3 rounded-md bg-yellow p-4 text-ink"><p className="text-xs font-bold">{mode === 'real' ? 'Live system' : 'Prototype status'}</p><p className="mt-1 text-[11px] leading-5 text-ink/75">{mode === 'real' ? 'Real users · Real notifications · Signed audit' : 'Synthetic data · Not a medical device'}</p><Link to="/documentation" className="mt-2 inline-flex items-center gap-1 text-xs font-bold">Open docs <span aria-hidden>→</span></Link></div>}
    </aside>
    <div className={`${collapsed ? 'lg:ps-[92px]' : 'lg:ps-[16.5rem]'} relative z-10 flex min-h-screen min-w-0 flex-col transition-all duration-300`}>
      <header className="sticky top-0 z-20 px-3 pt-3 sm:px-6 lg:ps-6 lg:pe-8">
        <div className={`relative flex items-center justify-between gap-3 rounded-full border py-2 pe-3 ps-2 backdrop-blur transition-all duration-300 max-lg:border-0 max-lg:bg-night max-lg:text-white ${scrolled ? 'h-12 border-line bg-white/95 shadow-[0_20px_40px_-20px_rgba(27,20,112,0.6)]' : 'h-14 border-line bg-white/90 shadow-[0_16px_34px_-22px_rgba(27,20,112,0.5)]'}`}>
          <div className="flex min-w-0 items-center gap-2">
            <button onClick={() => setMobileOpen(true)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <span className={`hidden h-10 w-10 items-center justify-center rounded-full lg:flex ${accent}`}><CurrentIcon className="h-[18px] w-[18px]" /></span>
            <h1 className="truncate ps-1 font-display text-base font-semibold">{current}</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2 md:flex"><button onClick={() => setPalette(true)} className="hidden items-center gap-2 rounded-full bg-mist px-3.5 py-2 text-xs font-medium text-muted transition-colors hover:bg-lavender xl:flex xl:w-44"><Search className="h-3.5 w-3.5" />Jump to…<kbd className="ms-auto rounded-md border border-line bg-white px-1.5 py-0.5 text-[10px] font-semibold">Ctrl K</kbd></button><LanguageSwitcher /><ModeSwitch />{roleSelect}{userChip}</div>
            <span className="hidden sm:block"><Badge tone={mode === 'real' ? 'coral' : 'yellow'}>{mode === 'real' ? 'Live data' : 'Synthetic data'}</Badge></span>
            {showBell && <button onClick={() => setNotice(!notice)} className="relative flex h-10 w-10 items-center justify-center rounded-full bg-night text-white transition-colors hover:bg-blue max-lg:bg-yellow max-lg:text-ink" aria-label="Notifications"><Bell className="h-[18px] w-[18px]" />{(mode === 'mock' || unread > 0) && <span className="absolute end-2 top-2 h-2.5 w-2.5 rounded-full bg-coral ring-2 ring-white" />}</button>}
          </div>
          {notice && showBell && <Notifications onClose={() => setNotice(false)} />}
        </div>
      </header>
    <nav aria-label="Quick navigation" className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-1 rounded-full border border-line bg-white/95 p-1.5 shadow-[0_22px_44px_-18px_rgba(27,20,112,0.6)] backdrop-blur lg:hidden" style={{ paddingBottom: 'calc(0.375rem + env(safe-area-inset-bottom))' }}>
      <button onClick={() => setPalette(true)} aria-label="Search pages" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-night text-yellow"><Search className="h-5 w-5" /></button>
      <div ref={bottomRef} className="rail-scroll flex min-w-0 flex-1 gap-1 overflow-x-auto scroll-smooth">
        {navAll.map(([to, label, Icon]) => <NavLink key={to} to={to} end aria-label={label} className={({ isActive }) => `flex h-11 shrink-0 items-center justify-center gap-2 rounded-full text-xs font-bold transition-all duration-300 ${isActive ? 'bg-yellow px-4 text-ink' : 'w-11 text-muted'}`}>{({ isActive }) => <><Icon className="h-5 w-5 shrink-0" />{isActive && <span className="whitespace-nowrap">{label}</span>}</>}</NavLink>)}
      </div>
      <button onClick={() => setMobileOpen(true)} aria-label="Menu" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-mist text-ink"><Menu className="h-5 w-5" /></button>
    </nav>
    {palette && <CommandPalette items={navAll} onClose={() => setPalette(false)} />}
      {mobileOpen && <div className="fixed inset-0 z-50 bg-night/50 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="bg-violet-night flex h-full w-[min(20rem,85vw)] flex-col text-white shadow-soft" onClick={(event) => event.stopPropagation()}>
        <div className="flex h-16 shrink-0 items-center justify-between px-4"><Logo size={30} light to={mode === 'real' ? '/ledger' : '/demo'} /><button onClick={() => setMobileOpen(false)} aria-label="Close menu" className="rounded-full p-2 hover:bg-white/10"><X className="h-5 w-5" /></button></div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">{navAll.map(([to,label,Icon]) => <NavLink onClick={() => setMobileOpen(false)} key={to} to={to} end className={navCls}><Icon className="h-4 w-4" />{label}</NavLink>)}</nav>
        <div className="shrink-0 space-y-3 bg-white p-4 text-ink"><div className="flex flex-wrap items-center gap-2"><LanguageSwitcher /><ModeSwitch /></div>{roleSelect}{userChip}<Badge tone={mode === 'real' ? 'coral' : 'yellow'}>{mode === 'real' ? 'Live data' : 'Synthetic data'}</Badge></div>
      </aside></div>}
      <main className="mx-auto w-full max-w-[96rem] min-w-0 flex-1 p-4 max-lg:pb-28 sm:p-6 sm:max-lg:pb-28 lg:ps-6 lg:pe-8 lg:py-6">
        {mode === 'real' && session && !session.user.telegramLinked && location.pathname !== '/account' && <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-full bg-yellow px-5 py-3 text-sm"><span>Get alerts on <b>Telegram</b> as well as email. It takes a minute.</span><Link to="/account" className="font-bold">Connect Telegram →</Link></div>}
        <div className={`mb-6 flex flex-wrap items-center justify-between gap-4 rounded-[1.8rem] px-5 py-4 sm:px-6 ${bannerTone}`}>
          <div className="flex min-w-0 items-center gap-4">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${accent}`}><CurrentIcon className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="truncate font-display text-xl font-bold leading-tight sm:text-2xl">{current}</p><p className="mt-0.5 text-sm opacity-75">{blurb}</p></div>
          </div>
          <WeekStrip className="hidden xl:flex" />
        </div>
        <RouteTransition><Outlet /></RouteTransition>
      </main>
      <ClockBar />
    </div>
  </div>;
}
