'use client';

import type { ReactNode } from 'react';
import { motion } from 'motion/react';

/**
 * Remounts on every top-level navigation (see Next's template.js). Only
 * a short fade: the changer's arm and spinning disc are the real
 * transition, so the page itself stays still.
 */
export default function Template({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      className="min-h-full"
    >
      {children}
    </motion.div>
  );
}
