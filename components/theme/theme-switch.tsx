"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { applyPreference, subscribeToTheme } from "@/components/theme/theme-toggle";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The theme showing now: the saved choice, or else the OS setting. */
function isDark() {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === "dark" : window.matchMedia(DARK_QUERY).matches;
}

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  const unsubscribe = subscribeToTheme(onChange);
  return () => {
    query.removeEventListener("change", onChange);
    unsubscribe();
  };
}

/**
 * One button that flips between light and dark, for tight spots like the
 * landing header. Flipping saves a manual choice; the full System / Light /
 * Dark control (`ThemeToggle`) is the way back to following the OS.
 *
 * The icon is picked by CSS (`theme-show-*` in app/globals.css), so the right
 * one paints before hydration; the label follows once the script runs. Its
 * wrapper is a named view-transition part (`.theme-switch-icon`), so during
 * the theme crossfade the old icon turns away and the new one turns in.
 */
export function ThemeSwitch({ className }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  return (
    <IconButton
      label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => applyPreference(isDark() ? "light" : "dark")}
      className={className}
    >
      <span className="theme-switch-icon inline-flex">
        <Moon aria-hidden="true" className="theme-show-light" />
        <Sun aria-hidden="true" className="theme-show-dark" />
      </span>
    </IconButton>
  );
}
