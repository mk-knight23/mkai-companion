"use client";

import { useEffect, useState } from "react";
import { Moon, Palette } from "lucide-react";

const THEME_KEY = "mkai.theme";

/** Read the saved theme and apply the `noir` class to <html>. */
export function applySavedTheme() {
  if (typeof window === "undefined") return;
  const saved = localStorage.getItem(THEME_KEY);
  const noir = saved === "noir";
  document.documentElement.classList.toggle("noir", noir);
}

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [noir, setNoir] = useState(false);

  useEffect(() => {
    applySavedTheme();
    setNoir(document.documentElement.classList.contains("noir"));
  }, []);

  const toggle = () => {
    const next = !noir;
    document.documentElement.classList.toggle("noir", next);
    localStorage.setItem(THEME_KEY, next ? "noir" : "rose");
    setNoir(next);
  };

  return (
    <button
      onClick={toggle}
      className={`${compact ? "btn-ghost !p-2.5 !min-h-0" : "btn-ghost"} flex items-center gap-2`}
      aria-label={noir ? "Switch to Rose theme" : "Switch to Noir (black & white) theme"}
      title={noir ? "Rose theme" : "Noir theme (black & white)"}
    >
      {noir ? <Palette className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      {!compact && <span>{noir ? "Rose theme" : "Noir theme"}</span>}
    </button>
  );
}
