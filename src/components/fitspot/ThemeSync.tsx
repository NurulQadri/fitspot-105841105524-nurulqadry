import { useEffect } from "react";

import { useApp } from "@/lib/store";

/** Applies the saved theme (terang / gelap / otomatis) to the page. */
export function ThemeSync() {
  const theme = useApp()?.theme;
  useEffect(() => {
    if (!theme) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle(
        "dark",
        theme === "dark" || (theme === "auto" && mq.matches),
      );
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
  return null;
}
