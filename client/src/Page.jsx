import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

// Replays on each new path: a colour sweep, then the page rises in
export default function Page({ children }) {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return (<MotionConfig reducedMotion="user">
    <motion.div key={`bar${pathname}`} aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-coral"
      initial={{ scaleX: 0, opacity: 1 }} animate={{ scaleX: 1, opacity: 0 }} transition={{ duration: 0.7, opacity: { delay: 0.6 } }} />
    <motion.div key={pathname} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: 'easeOut' }}>{children}</motion.div>
  </MotionConfig>);
}
