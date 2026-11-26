import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

/** Quiet section reveal: a short rise, no blur. Used sparingly on inner pages. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={reduce ? undefined : { opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>;
}

export function FloatIn({ children, className = '' }: { children: ReactNode; className?: string }) { const reduce = useReducedMotion(); return <motion.div className={className} animate={reduce ? undefined : { y: [0, -8, 0] }} transition={reduce ? undefined : { duration: 5, repeat: Infinity, ease: 'easeInOut' }}>{children}</motion.div>; }

/** Route transition: the new page rises in as the path changes, and the scroll position resets. */
export function RouteTransition({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname]);
  return <div key={pathname} className={`route-in ${className}`}>{children}</div>;
}

/** Thin yellow bar at the top of the screen that fills as the page scrolls. */
export function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  if (reduce) return null;
  return <motion.div aria-hidden style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-yellow" />;
}

/** True once the page has scrolled past `offset` pixels. Used to lift and shrink sticky headers. */
export function useScrolled(offset = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > offset);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [offset]);
  return scrolled;
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const item = { hidden: { opacity: 0, y: 18, scale: 0.97 }, show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const } } };

/** Children rise in one after another the first time the group scrolls into view. */
export function Stagger({ children, className = '' }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return <motion.div className={className} variants={container} initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, amount: 0.15 }}>{children}</motion.div>;
}
export function StaggerItem({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <motion.div className={className} variants={item}>{children}</motion.div>;
}
