"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CircleAlert } from "lucide-react";
import { CAPTCHA_FIELD, TURNSTILE_SITE_KEY } from "@/lib/auth/captcha";

interface TurnstileApi {
  render(container: HTMLElement, options: Record<string, unknown>): string | undefined;
  reset(widgetId: string): void;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let scriptPromise: Promise<TurnstileApi> | null = null;

/** Loads Cloudflare's script once per page, however many forms use it. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile didn't load"));
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error("Turnstile didn't load"));
    };
    document.head.append(script);
  });
  return scriptPromise;
}

/** Waits for an idle moment so the check never competes with the first paint. */
function whenIdle(run: () => void): () => void {
  if ("requestIdleCallback" in window) {
    const id = window.requestIdleCallback(run, { timeout: 1500 });
    return () => window.cancelIdleCallback(id);
  }
  const id = setTimeout(run, 200);
  return () => clearTimeout(id);
}

/**
 * Turnstile for a form that signs someone in, up or out of a reset email.
 * Most visitors never see it (Managed mode, shown only when Cloudflare needs a
 * click). The token posts as `captchaToken`; submitting before it's ready
 * waits for it and then submits. Without a site key it does nothing.
 *
 * Tokens are single use: pass the action's result as `resetKey` so a new one
 * is fetched after every submit. `autoSubmit` posts the form once on load (the
 * shareable /guest link). Give the form `ref={captcha.attach}` and
 * `onSubmit={captcha.onSubmit}`, and render `captcha.field` inside it.
 * `form` points at the attached form, for effects that need it.
 */
export function useCaptcha({ resetKey, autoSubmit = false }: { resetKey?: unknown; autoSubmit?: boolean } = {}) {
  const formRef = useRef<HTMLFormElement | null>(null);
  const autoSubmitted = useRef(false);
  const container = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const queued = useRef(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    let cancelled = false;
    const cancelIdle = whenIdle(() => {
      loadTurnstile()
        .then((turnstile) => {
          if (cancelled || !container.current) return;
          const theme = document.documentElement.dataset.theme;
          widgetId.current = turnstile.render(container.current, {
            sitekey: TURNSTILE_SITE_KEY,
            theme: theme === "dark" || theme === "light" ? theme : "auto",
            size: "flexible",
            appearance: "interaction-only",
            "response-field": false,
            "refresh-expired": "auto",
            callback: (token: string) => {
              if (input.current) input.current.value = token;
              setFailed(false);
              if (queued.current) {
                queued.current = false;
                setWaiting(false);
                formRef.current?.requestSubmit();
              }
            },
            "expired-callback": () => {
              if (input.current) input.current.value = "";
            },
            "error-callback": () => {
              if (input.current) input.current.value = "";
              queued.current = false;
              setWaiting(false);
              setFailed(true);
            },
          });
        })
        .catch(() => {
          if (cancelled) return;
          queued.current = false;
          setWaiting(false);
          setFailed(true);
        });
    });
    return () => {
      cancelled = true;
      cancelIdle();
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    };
  }, []);

  // A token is spent by the submit that carried it: fetch a fresh one.
  useEffect(() => {
    if (!widgetId.current) return;
    if (input.current) input.current.value = "";
    window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  // A callback ref, so callers never handle a ref object during render.
  const attach = useCallback(
    (form: HTMLFormElement | null) => {
      formRef.current = form;
      if (form && autoSubmit && !autoSubmitted.current) {
        autoSubmitted.current = true;
        // After the commit, so React has wired up the form's action.
        queueMicrotask(() => form.requestSubmit());
      }
    },
    [autoSubmit],
  );

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (!TURNSTILE_SITE_KEY || input.current?.value) return;
    event.preventDefault();
    if (failed) return;
    queued.current = true;
    setWaiting(true);
  }

  const field = TURNSTILE_SITE_KEY ? (
    <>
      <input ref={input} type="hidden" name={CAPTCHA_FIELD} defaultValue="" />
      <div ref={container} className="empty:hidden" />
      {failed && (
        <p role="alert" className="flex items-start gap-2 text-sm text-error">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          We couldn&apos;t check that you&apos;re not a bot. Reload the page and try again.
        </p>
      )}
    </>
  ) : null;

  return { attach, form: formRef, onSubmit, field, waiting };
}
