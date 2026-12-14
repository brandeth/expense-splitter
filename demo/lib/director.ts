import type { Locator, Page } from "playwright";
import type { EndCard, OverlayApi } from "./overlay.ts";

/**
 * Human pacing for a recorded walkthrough. Every action moves the visible
 * cursor first, waits a beat so the viewer can see what is about to happen,
 * then acts and leaves time to see the result.
 *
 * All timings scale with `speed` (DEMO_SPEED, default 1): use 3 or more to
 * check a scene quickly, 1 for the real take.
 */
export type DirectorOptions = {
  baseUrl: string;
  speed?: number;
  /** The address shown on the end card. */
  link?: string;
};

type Point = { x: number; y: number };

/** Base timings in milliseconds, before `speed`. */
const TIMING = {
  /** Mouse travel: grows with distance between these bounds. */
  moveMin: 380,
  moveMax: 950,
  /** Pixels per millisecond of travel before clamping. */
  moveRate: 1.6,
  /** After arriving, before pressing. */
  hover: 220,
  /** Between keystrokes. */
  keystroke: 60,
  /** After a click, a short settle. */
  afterClick: 450,
  /** A caption's reading time per word, with a floor. */
  readPerWord: 260,
  readMin: 1600,
  /** Smooth scroll speed (px per ms) and its bounds. */
  scrollRate: 1.4,
  scrollMin: 500,
  scrollMax: 1800,
} as const;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export class Director {
  readonly page: Page;
  readonly link: string;
  private readonly baseUrl: string;
  private readonly speed: number;
  private cursor: Point;

  constructor(page: Page, options: DirectorOptions) {
    this.page = page;
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.speed = options.speed ?? 1;
    this.link = options.link ?? "";
    const viewport = page.viewportSize() ?? { width: 1280, height: 720 };
    this.cursor = { x: viewport.width * 0.62, y: viewport.height * 0.58 };
  }

  /** Waits `ms` scaled by speed. */
  async pause(ms: number) {
    await this.page.waitForTimeout(Math.round(ms / this.speed));
  }

  /** Opens an app path and waits for it to settle, cursor in place. */
  async goto(path: string) {
    await this.page.goto(`${this.baseUrl}${path}`, { waitUntil: "networkidle" });
    await this.page.mouse.move(this.cursor.x, this.cursor.y);
  }

  /** Waits for a navigation the last action started. */
  async waitForPath(path: string | RegExp, timeout = 30_000) {
    const pattern = typeof path === "string" ? new RegExp(`${escapeRegExp(path)}(\\?|#|$)`) : path;
    await this.page.waitForURL(pattern, { timeout, waitUntil: "networkidle" });
    // Re-show the cursor on the new document.
    await this.page.mouse.move(this.cursor.x, this.cursor.y);
  }

  /**
   * Shows a caption and holds long enough to read it. Pass `hold: false` to
   * show it and carry straight on (the caption stays while the action runs).
   */
  async caption(text: string, { hold = true }: { hold?: boolean } = {}) {
    await this.page.evaluate((value) => window.__demo?.caption(value), text);
    if (hold) await this.pause(Math.max(TIMING.readMin, text.split(/\s+/).length * TIMING.readPerWord));
  }

  async hideCaption() {
    await this.page.evaluate(() => (window.__demo as OverlayApi | undefined)?.caption(null));
    await this.pause(300);
  }

  /** Fades in the closing card over the page and holds it. */
  async endCard(card: EndCard, hold = 4200) {
    // Recorded on its own, the take starts on a blank page with no overlay: open the app under the card.
    if (!(await this.page.evaluate(() => Boolean(window.__demo)))) await this.goto("/");
    await this.page.evaluate((value) => window.__demo?.endCard(value), card);
    await this.pause(hold);
  }

  /**
   * Makes sure a group's page is open. In a full run the earlier scenes have
   * usually got there already; a scene recorded on its own gets there here.
   */
  async ensureGroup(name: string) {
    if ((await this.page.title()).startsWith(`${name} - `)) return;
    if (!/\/groups/.test(this.page.url())) await this.goto("/groups");
    const link = this.groupLink(name);
    const href = await link.getAttribute("href");
    if (!href) throw new Error(`No link to the group "${name}"`);
    await this.goto(href);
  }

  /** A group's link in the sidebar; its name also carries the balance, so match the start. */
  private groupLink(name: string) {
    return this.page
      .getByRole("navigation")
      .getByRole("link", { name: new RegExp(`^${escapeRegExp(name)}`) })
      .first();
  }

  /** Opens a group from the sidebar on camera. */
  async openGroup(name: string) {
    const link = this.groupLink(name);
    await this.click(link, { settle: 200 });
    await this.page.waitForFunction((title) => document.title.startsWith(`${title} - `), name);
    await this.page.waitForLoadState("networkidle");
    await this.pause(400);
  }

  /** Glides the cursor to a point along an eased, slightly curved path. */
  async moveToPoint(target: Point) {
    const from = this.cursor;
    const distance = Math.hypot(target.x - from.x, target.y - from.y);
    if (distance < 1) return;
    const duration = clamp(distance / TIMING.moveRate, TIMING.moveMin, TIMING.moveMax) / this.speed;
    // A gentle arc reads as a hand, a straight line as a robot.
    const bend = Math.min(60, distance * 0.12) * (target.x >= from.x ? -1 : 1);
    const control = {
      x: (from.x + target.x) / 2 + bend * ((target.y - from.y) / distance),
      y: (from.y + target.y) / 2 - bend * ((target.x - from.x) / distance),
    };
    const frames = Math.max(8, Math.round(duration / 16));
    for (let i = 1; i <= frames; i++) {
      const t = easeInOutCubic(i / frames);
      const x = (1 - t) ** 2 * from.x + 2 * (1 - t) * t * control.x + t ** 2 * target.x;
      const y = (1 - t) ** 2 * from.y + 2 * (1 - t) * t * control.y + t ** 2 * target.y;
      await this.page.mouse.move(x, y);
      await this.page.waitForTimeout(duration / frames);
    }
    this.cursor = target;
  }

  /** Scrolls an element into view smoothly if needed, then glides to it. */
  async moveTo(locator: Locator, { offset }: { offset?: Partial<Point> } = {}) {
    await locator.waitFor({ state: "visible" });
    await this.revealSmoothly(locator);
    const box = await locator.boundingBox();
    if (!box) throw new Error(`No box for ${locator}`);
    await this.moveToPoint({
      x: box.x + (offset?.x ?? box.width / 2),
      y: box.y + (offset?.y ?? box.height / 2),
    });
  }

  /** Moves to an element and holds there, to point something out. */
  async hover(locator: Locator, hold = 900) {
    await this.moveTo(locator);
    await this.pause(hold);
  }

  async click(locator: Locator, { settle = TIMING.afterClick }: { settle?: number } = {}) {
    await this.moveTo(locator);
    await this.pause(TIMING.hover);
    await this.page.mouse.down();
    await this.page.waitForTimeout(70);
    await this.page.mouse.up();
    await this.pause(settle);
  }

  /** Clicks a field, clears it and types at a human pace. */
  async type(locator: Locator, text: string, { clear = true }: { clear?: boolean } = {}) {
    await this.click(locator, { settle: 150 });
    if (clear) {
      await locator.press("ControlOrMeta+a");
      await locator.press("Backspace");
    }
    await locator.pressSequentially(text, { delay: TIMING.keystroke / this.speed });
    await this.pause(350);
  }

  /** Picks an option in a native <select> after pointing at it. */
  async select(locator: Locator, option: string | { label: string }) {
    await this.click(locator, { settle: 200 });
    await locator.selectOption(option);
    // Close the native popup if one opened.
    await this.page.keyboard.press("Escape").catch(() => {});
    await this.pause(TIMING.afterClick);
  }

  /** Scrolls the page by `dy` pixels smoothly, at reading pace. */
  async scrollBy(dy: number) {
    await this.smoothScroll(dy);
  }

  /** Scrolls so an element sits near the top third of the window. */
  async scrollTo(locator: Locator, { block = 0.2 }: { block?: number } = {}) {
    await locator.waitFor({ state: "attached" });
    const dy = await locator.evaluate(
      (element, fraction) => element.getBoundingClientRect().top - window.innerHeight * fraction,
      block,
    );
    await this.smoothScroll(dy);
  }

  async scrollToTop() {
    const y = await this.page.evaluate(() => window.scrollY);
    await this.smoothScroll(-y);
  }

  private async revealSmoothly(locator: Locator) {
    const { top, bottom, height } = await locator.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return { top: rect.top, bottom: rect.bottom, height: window.innerHeight };
    });
    const margin = 96;
    if (top >= margin && bottom <= height - margin) return;
    await this.smoothScroll(top - height * 0.35);
  }

  /** Eased scroll driven from here, so it looks the same on every page. */
  private async smoothScroll(dy: number) {
    const { start, max } = await this.page.evaluate(() => ({
      start: window.scrollY,
      max: document.documentElement.scrollHeight - window.innerHeight,
    }));
    const target = clamp(start + dy, 0, Math.max(0, max));
    const distance = Math.abs(target - start);
    if (distance < 2) return;
    const duration = clamp(distance / TIMING.scrollRate, TIMING.scrollMin, TIMING.scrollMax) / this.speed;
    const frames = Math.max(8, Math.round(duration / 16));
    for (let i = 1; i <= frames; i++) {
      const y = start + (target - start) * easeInOutCubic(i / frames);
      await this.page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await this.page.waitForTimeout(duration / frames);
    }
    await this.page.waitForTimeout(60);
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
