import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMode } from '@/lib/mode';
import { useWorkspaceRole } from '@/lib/role';

/** Mock mode: the Patient Zero walkthrough. Real mode: the live dashboard (Patient Zero is a synthetic demo and does not exist in Real mode). */
export const useDemoTarget = () => { const mode = useMode(); const role = useWorkspaceRole(); return mode === 'real' ? { to: ['Care Coordinator', 'Clinician', 'Patient Navigator', 'Nurse'].includes(role) ? '/my-day' : '/ledger', label: 'Dashboard' } : { to: '/demo', label: 'Watch Patient Zero' }; };

export function DemoLink({ className = '', iconClass = 'h-4 w-4' }: { className?: string; iconClass?: string }) {
  const t = useDemoTarget();
  return <Link to={t.to} className={className}>{t.label} <ArrowUpRight className={iconClass} /></Link>;
}

/** Text that differs between Mock and Real mode. */
export function ModeText({ mock, real }: { mock: string; real: string }) { return <>{useMode() === 'real' ? real : mock}</>; }
