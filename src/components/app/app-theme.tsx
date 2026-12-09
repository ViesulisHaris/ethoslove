"use client";

import { useEffect } from "react";
import { ThemeProvider } from "next-themes";

/**
 * Dark mode is scoped to the signed-in pages. next-themes toggles a class on <html>; when their
 * layout unmounts (navigating to a marketing or gift page) we remove it so those pages always render
 * in their designed light palette.
 */
function ThemeCleanup() {
  useEffect(
    () => () => {
      const root = document.documentElement;
      root.classList.remove("dark", "light");
      root.style.colorScheme = "";
    },
    [],
  );
  return null;
}

/**
 * Light unless the person chose otherwise: these pages are part of the site, and the rest of the site
 * is always its light paper. Until 9 Dec 2026 they followed the phone (`system`), so someone whose
 * phone is dark walked from the cream gallery into a black dashboard. Dark and System are still one
 * tap away in the account row, and a choice made before is kept (it is stored under `ethos-theme`).
 */
export function AppTheme({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem storageKey="ethos-theme" disableTransitionOnChange>
      <ThemeCleanup />
      {children}
    </ThemeProvider>
  );
}
