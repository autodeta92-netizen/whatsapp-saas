'use client';

import { LazyMotion, domAnimation, m, type HTMLMotionProps } from 'framer-motion';
import { type ReactNode } from 'react';

interface MotionWrapperProps {
  children: ReactNode;
}

export function MotionProvider({ children }: MotionWrapperProps) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>;
}

export function MotionPage({ children }: MotionWrapperProps) {
  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="h-full"
    >
      {children}
    </m.div>
  );
}

export function MotionCard(props: HTMLMotionProps<'div'>) {
  return (
    <m.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.18, ease: 'easeOut' }}
      {...props}
    />
  );
}

export function MotionEmptyState({ children }: MotionWrapperProps) {
  return (
    <m.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
    >
      {children}
    </m.div>
  );
}
