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

/** Signs that someone is about to use the form: the check starts on the first. */
const INTENT_EVENTS = ["pointerenter", "focusin", "touchstart"] as const;

/**
 * Turnstile for a form that signs someone in, up or out of a reset email.
 * Most visitors never see it (Managed mode, shown only when Cloudflare needs a
 * click). The token posts as `captchaToken`; submitting before it's ready
 * waits for it and then submits. Without a site key it does nothing.
 *
 * Cloudflare's script loads only once someone heads for the form (pointer over
 * it, focus inside it, a touch, or a submit), never on page load: a visitor
 * who only reads the landing page downloads no third-party script, gets no
 * third-party cookies, and the console stays free of Turnstile's own logs.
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
  /** Cloudflare wants a click: only then does the widget take up room. */
  const [interactive, setInteractive] = useState(false);
  const started = useRef(false);
  const mounted = useRef(false);

  /** Loads Turnstile and renders the widget, once; safe to call on every intent event. */
  const start = useCallback(() => {
    if (!TURNSTILE_SITE_KEY || started.current) return;
    started.current = true;
    loadTurnstile()
      .then((turnstile) => {
        if (!mounted.current || !container.current) return;
        const theme = document.documentElement.dataset.theme;
        widgetId.current = turnstile.render(container.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: theme === "dark" || theme === "light" ? theme : "auto",
          size: "flexible",
          appearance: "interaction-only",
          "response-field": false,
          "refresh-expired": "auto",
          "before-interactive-callback": () => setInteractive(true),
          "after-interactive-callback": () => setInteractive(false),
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
        if (!mounted.current) return;
        started.current = false;
        queued.current = false;
        setWaiting(false);
        setFailed(true);
      });
  }, []);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY) return;
    mounted.current = true;
    const form = formRef.current;
    for (const type of INTENT_EVENTS) form?.addEventListener(type, start, { passive: true });
    return () => {
      mounted.current = false;
      for (const type of INTENT_EVENTS) form?.removeEventListener(type, start);
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
      started.current = false;
    };
  }, [start]);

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
    // A submit with no intent event first (the /guest link's auto-submit, a keyboard Enter).
    start();
  }

  const field = TURNSTILE_SITE_KEY ? (
    <>
      <input ref={input} type="hidden" name={CAPTCHA_FIELD} defaultValue="" />
      {/*
        Out of the layout until Cloudflare asks for a click: Turnstile adds an
        invisible element as soon as it starts, which would otherwise count as a
        flex item and move the button by the form's gap.
      */}
      <div className={interactive ? "grid gap-2" : "absolute size-0 overflow-hidden"}>
        {interactive && (
          <p className="text-sm text-text-secondary">Quick check: tick the box to show you&apos;re not a bot.</p>
        )}
        <div ref={container} />
      </div>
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
