"use client";

import { useId, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";
import { cn } from "@/lib/cn";

const THEME_EVENT = "themechange";

const OPTIONS: Array<{ value: ThemePreference; label: string; icon: LucideIcon }> = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
];

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

/** Calls back when the theme choice changes here or in another tab. */
export function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  // Keeps other tabs in sync.
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * Saves the choice ("system" clears it) and applies it to <html>.
 *
 * The switch runs inside a view transition, so the old theme crossfades into
 * the new one as a whole (SVG gradients and `light-dark()` colors included,
 * which a CSS color transition can't animate). Without support, with reduced
 * motion, or in a hidden tab it simply switches. An OS theme change never
 * comes through here, so only a click on our controls animates.
 */
export function applyPreference(preference: ThemePreference) {
  const root = document.documentElement;
  try {
    if (preference === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be unavailable (private mode); the choice still applies for this page.
  }
  const apply = () => {
    if (preference === "system") delete root.dataset.theme;
    else root.dataset.theme = preference;
    // Re-render the controls now, so the new snapshot shows their new state.
    flushSync(() => window.dispatchEvent(new Event(THEME_EVENT)));
  };
  const animate =
    typeof document.startViewTransition === "function" &&
    document.visibilityState === "visible" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (animate) document.startViewTransition(apply);
  else apply();
}

/** Segmented System / Light / Dark control built on native radio inputs. */
export function ThemeToggle({ className }: { className?: string }) {
  const name = useId();
  const preference = useSyncExternalStore(subscribeToTheme, readPreference, () => "system" as const);

  return (
    <fieldset className={cn("flex items-center justify-between gap-3", className)}>
      <legend className="sr-only">Theme</legend>
      <span aria-hidden="true" className="text-sm text-text-tertiary">
        Theme
      </span>
      <div className="flex rounded-md border border-border bg-bg-primary p-0.5">
        {OPTIONS.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            title={label}
            className={cn(
              "flex size-8 cursor-pointer items-center justify-center rounded-sm text-text-tertiary transition-colors pointer-coarse:size-11",
              "hover:text-text-primary has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-focus",
              preference === value && "bg-accent-subtle text-accent hover:text-accent",
            )}
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={preference === value}
              onChange={() => applyPreference(value)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-4" />
            <span className="sr-only">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
