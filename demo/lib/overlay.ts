/**
 * The recording overlay: a visible cursor with a click ripple, and a caption
 * pill at the bottom of the screen. Playwright's videos don't show the mouse,
 * so without this a viewer can't follow what is being clicked.
 *
 * `installOverlay` runs inside the page (Playwright serializes it into an init
 * script), so it must stay self-contained: no imports, no outside variables.
 * It lives in a closed-off shadow root attached to <html>, outside <body>, so
 * React never sees it and the app's own styles can't reach it. It reads the
 * app's tokens (CSS variables inherit into shadow roots), so it follows the
 * theme, and it keeps the cursor position and caption in sessionStorage so
 * they survive page navigations.
 *
 * Nothing here ships with the app: it exists only in the recording browser.
 */

export type OverlayApi = {
  caption(text: string | null): void;
};

declare global {
  interface Window {
    __demo?: OverlayApi;
  }
}

export function installOverlay() {
  const KEY = "__demo-overlay";

  type Saved = { x: number; y: number; caption: string | null };

  function load(): Saved {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null;
      if (saved) return saved;
    } catch {
      // Ignore a missing or broken value.
    }
    return { x: -100, y: -100, caption: null };
  }

  const state = load();
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage can be unavailable on about:blank.
    }
  };

  function mount() {
    if (document.getElementById(KEY)) return;
    const host = document.createElement("div");
    host.id = KEY;
    host.setAttribute("aria-hidden", "true");
    host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647;";
    const root = host.attachShadow({ mode: "closed" });

    root.innerHTML = `
      <style>
        :host { all: initial; }
        .cursor {
          position: fixed; left: 0; top: 0; width: 30px; height: 30px;
          transform: translate(var(--x), var(--y));
          filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.45));
          will-change: transform;
        }
        .cursor svg { display: block; width: 100%; height: 100%; }
        .ripple {
          position: fixed; left: 0; top: 0; width: 44px; height: 44px;
          margin: -22px 0 0 -22px; border-radius: 9999px;
          border: 2px solid var(--color-accent, #5b8def);
          background: color-mix(in srgb, var(--color-accent, #5b8def) 18%, transparent);
          transform: translate(var(--x), var(--y)) scale(0.3);
          opacity: 0.9;
          animation: ripple 520ms cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
        }
        @keyframes ripple {
          to { transform: translate(var(--x), var(--y)) scale(1); opacity: 0; }
        }
        .caption {
          position: fixed; left: 50%; bottom: 32px;
          max-width: min(46rem, calc(100vw - 48px));
          padding: 10px 18px;
          border: 1px solid var(--color-border, #212935);
          border-radius: 9999px;
          background: color-mix(in srgb, var(--color-surface, #10141c) 92%, transparent);
          backdrop-filter: blur(8px);
          box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.5));
          color: var(--color-text-primary, #e7ebf2);
          font-family: var(--font-sans, system-ui, sans-serif);
          font-size: 17px; font-weight: 600; line-height: 1.4; letter-spacing: -0.005em;
          text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          transform: translate(-50%, 12px);
          opacity: 0;
          transition: opacity 260ms ease, transform 260ms ease;
        }
        .caption.shown { opacity: 1; transform: translate(-50%, 0); }
        .caption .dot {
          display: inline-block; width: 8px; height: 8px; margin-right: 10px;
          border-radius: 9999px; background: var(--color-accent, #5b8def);
          vertical-align: 0.08em;
        }
      </style>
      <div class="caption"><span class="dot"></span><span class="text"></span></div>
      <div class="cursor">
        <svg viewBox="0 0 26 26" fill="none">
          <path d="M5 3.5 L5 21 L9.6 16.8 L12.6 23.4 L15.6 22 L12.7 15.6 L19 15.4 Z"
            fill="#ffffff" stroke="#0a0d13" stroke-width="1.5" stroke-linejoin="round" />
        </svg>
      </div>
    `;

    const cursor = root.querySelector<HTMLElement>(".cursor")!;
    const caption = root.querySelector<HTMLElement>(".caption")!;
    const captionText = root.querySelector<HTMLElement>(".caption .text")!;

    function place(x: number, y: number) {
      state.x = x;
      state.y = y;
      cursor.style.setProperty("--x", `${x - 6}px`);
      cursor.style.setProperty("--y", `${y - 4}px`);
    }

    function setCaption(text: string | null, animate: boolean) {
      state.caption = text;
      save();
      if (!text) {
        caption.classList.remove("shown");
        return;
      }
      const swap = () => {
        captionText.textContent = text;
        caption.classList.add("shown");
      };
      if (!animate) {
        caption.style.transition = "none";
        swap();
        void caption.offsetWidth;
        caption.style.transition = "";
      } else if (caption.classList.contains("shown")) {
        // Fade the old caption out before the new one comes in.
        caption.classList.remove("shown");
        setTimeout(swap, 220);
      } else {
        swap();
      }
    }

    place(state.x, state.y);
    if (state.caption) setCaption(state.caption, false);

    addEventListener(
      "mousemove",
      (event) => {
        place(event.clientX, event.clientY);
      },
      { capture: true, passive: true },
    );
    addEventListener("mouseup", save, { capture: true, passive: true });
    addEventListener(
      "mousedown",
      (event) => {
        const ripple = document.createElement("div");
        ripple.className = "ripple";
        ripple.style.setProperty("--x", `${event.clientX}px`);
        ripple.style.setProperty("--y", `${event.clientY}px`);
        root.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
        save();
      },
      { capture: true, passive: true },
    );
    addEventListener("pagehide", save);

    window.__demo = { caption: (text) => setCaption(text, true) };
    document.documentElement.appendChild(host);
  }

  if (document.documentElement) mount();
  else document.addEventListener("readystatechange", mount, { once: true });
}
