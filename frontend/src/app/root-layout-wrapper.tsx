'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/lib/store';
import { AppLayout } from '@/components/layout/app-layout';
import { ToastContainer } from '@/components/ui/toast-container';
import { MotionPage, MotionProvider } from '@/components/ui/motion';

export function RootLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    useAuthStore.getState().hydrate();
  }, []);

  return (
    <MotionProvider>
      <AppLayout>
        <AnimatePresence mode="wait" initial={false}>
          <MotionPage key={pathname}>{children}</MotionPage>
        </AnimatePresence>
      </AppLayout>
      <ToastContainer />
    </MotionProvider>
  );
}
