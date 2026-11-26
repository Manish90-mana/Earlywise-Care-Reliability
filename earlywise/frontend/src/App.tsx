import { useEffect } from 'react';
import { useMode } from '@/lib/mode';
import { MyDay } from '@/pages/MyDay';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Lenis from 'lenis';
import { ScrollProgress } from '@/lib/motion';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AppShell } from '@/layouts/AppShell';
import { About, Alignment, Documentation, Evidence, Features, Governance, HowItWorks, Problem } from '@/pages/PublicPages';
import { Home } from '@/pages/Home';
import { CaseDetail, Ledger, Queues } from '@/pages/AppPages';
import { Simulation } from '@/pages/SimulationPage';
import { PatientZeroReplay } from '@/pages/PatientZeroReplay';
import { PatientLink } from '@/pages/PatientLink';
import { LatencyMap } from '@/pages/LatencyMap';
import { Autopsies } from '@/pages/Autopsies';
import { StallReasons } from '@/pages/StallReasons';
import { Login } from '@/pages/Login';
import { Account, Admin } from '@/pages/Admin';
import { Patients } from '@/pages/Patients';
import { Consults } from '@/pages/Consults';
import { LeakScan } from '@/pages/LeakScan';
import { CaseLab } from '@/pages/CaseLab';
import { Referrals } from '@/pages/Referrals';
import { Portal } from '@/pages/Portal';
import { Verify } from '@/pages/Verify';
import { AgentDesk } from '@/pages/AgentDesk';
import { WhatsNew } from '@/pages/WhatsNew';
import { Architecture } from '@/pages/Architecture';
import { Privacy, Terms } from '@/pages/Legal';

function SmoothScroll() { useEffect(() => { const lenis = new Lenis({ duration: 1.1, smoothWheel: true }); let frame = 0; const raf = (time: number) => { lenis.raf(time); frame = requestAnimationFrame(raf); }; frame = requestAnimationFrame(raf); return () => { cancelAnimationFrame(frame); lenis.destroy(); }; }, []); return null; }
/** Patient Zero is a synthetic demo: in Real mode the route does not exist and goes to the live dashboard. */
function DemoGate() { return useMode() === 'real' ? <Navigate to="/ledger" replace /> : <PatientZeroReplay />; }

export default function App() { return <BrowserRouter><ScrollProgress /><SmoothScroll /><Routes><Route element={<PublicLayout />}><Route path="/" element={<Home />} /><Route path="/problem" element={<Problem />} /><Route path="/how-it-works" element={<HowItWorks />} /><Route path="/features" element={<Features />} /><Route path="/whats-new" element={<WhatsNew />} /><Route path="/architecture" element={<Architecture />} /><Route path="/privacy" element={<Privacy />} /><Route path="/terms" element={<Terms />} /><Route path="/evidence" element={<Evidence />} /><Route path="/governance" element={<Governance />} /><Route path="/alignment" element={<Alignment />} /><Route path="/about" element={<About />} /><Route path="/documentation" element={<Documentation />} /></Route><Route path="/login" element={<PublicLayout />}><Route index element={<Login />} /></Route><Route path="/my-care" element={<PublicLayout />}><Route index element={<Portal />} /></Route><Route path="/verify/:code" element={<PublicLayout />}><Route index element={<Verify />} /></Route><Route element={<AppShell />}><Route path="/admin" element={<Admin />} /><Route path="/account" element={<Account />} /><Route path="/patients" element={<Patients />} /><Route path="/consults" element={<Consults />} /><Route path="/leak-scan" element={<LeakScan />} /><Route path="/case-lab" element={<CaseLab />} /><Route path="/my-day" element={<MyDay />} /><Route path="/referrals" element={<Referrals />} /><Route path="/agent" element={<AgentDesk />} /><Route path="/demo" element={<DemoGate />} /><Route path="/ledger" element={<Ledger />} /><Route path="/ledger/queues" element={<Queues />} /><Route path="/cases/:id" element={<CaseDetail />} /><Route path="/p/:token" element={<PatientLink />} /><Route path="/latency-map" element={<LatencyMap />} /><Route path="/autopsies" element={<Autopsies />} /><Route path="/insights/reasons" element={<StallReasons />} /><Route path="/simulation" element={<Simulation />} /></Route><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter>; }
