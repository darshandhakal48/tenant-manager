"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

type AppThemeContextValue = {
  mode: "light";
};

const AppThemeContext = createContext<AppThemeContextValue>({ mode: "light" });

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const value = useMemo<AppThemeContextValue>(() => ({ mode: "light" }), []);

  return (
    <AppThemeContext.Provider value={value}>
      <NextThemesProvider attribute="class" defaultTheme="light" forcedTheme="light" enableSystem={false}>
        {children}
      </NextThemesProvider>
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(AppThemeContext);
}
