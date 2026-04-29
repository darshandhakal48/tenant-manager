"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SessionProvider } from "next-auth/react";
import { usePathname } from "next/navigation";
import { AppThemeProvider } from "@/stores/theme-provider";

export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <SessionProvider>
      <AppThemeProvider>
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            layout
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </AppThemeProvider>
    </SessionProvider>
  );
}
