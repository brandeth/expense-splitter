/**
 * Renders the video thumbnail: the tagline beside a real screenshot of the
 * Trip to Japan group page.
 *
 *   node demo/thumbnail.ts                       demo/output/thumbnail.png
 *   node demo/thumbnail.ts --theme light         the light version
 *
 * Same setup as record.ts: the production build on port 3001 against the
 * local Supabase stack. The card is laid out in the app's own landing page,
 * so it uses the real fonts and tokens, then screenshotted at
 * 1920×1080 (the size LinkedIn recommends for a custom thumbnail).
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium, type BrowserContextOptions } from "playwright";

const { values: args } = parseArgs({
  options: {
    "base-url": { type: "string", default: process.env.DEMO_BASE_URL ?? "http://localhost:3001" },
    theme: { type: "string", default: "dark" },
    out: { type: "string" },
  },
});

const baseUrl = args["base-url"].replace(/\/$/, "");
const theme = args.theme === "light" ? "light" : "dark";
const OUTPUT = path.join(import.meta.dirname, "output");
const target = args.out ?? path.join(OUTPUT, theme === "dark" ? "thumbnail.png" : "thumbnail-light.png");

const DEVICE: BrowserContextOptions = {
  viewport: { width: 1440, height: 810 },
  deviceScaleFactor: 4 / 3,
  colorScheme: theme,
  // No entrance animations mid-frame.
  reducedMotion: "reduce",
  locale: "en-US",
  timezoneId: "America/New_York",
};

async function main() {
  await mkdir(OUTPUT, { recursive: true });
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext(DEVICE);
    const page = await context.newPage();

    // 1. A real screenshot of the group page, through a fresh guest demo.
    await page.goto(`${baseUrl}/guest?group=japan`);
    await page.waitForURL(/\/groups\/[^/?#]+$/, { timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    await page.mouse.move(-10, -10);
    // Just the page content, without the sidebar, so the balance card fits in the frame.
    const main = await page.getByRole("main").boundingBox();
    if (!main) throw new Error("No main content on the group page");
    const viewport = DEVICE.viewport!;
    const clip = { x: main.x, y: 0, width: viewport.width - main.x, height: viewport.height };
    const shot = (await page.screenshot({ type: "png", clip })).toString("base64");

    // 2. Compose the card on the landing page, which has the fonts and every token.
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    await page.evaluate(
      ({ shot }) => {
        const style = document.createElement("style");
        style.textContent = `
          html, body { margin: 0; overflow: hidden; }
          .thumb {
            position: fixed; inset: 0; z-index: 10; overflow: hidden;
            display: grid; grid-template-columns: 560px 1fr; align-items: center; gap: 40px;
            padding: 0 0 0 72px;
            background:
              radial-gradient(55% 70% at 78% 45%, color-mix(in oklab, var(--color-accent) 22%, transparent), transparent 70%),
              radial-gradient(40% 50% at 8% 100%, color-mix(in oklab, var(--color-accent) 10%, transparent), transparent 70%),
              var(--color-bg-primary);
            color: var(--color-text-primary);
            font-family: var(--font-sans);
          }
          .thumb-copy { display: grid; gap: 26px; position: relative; z-index: 2; }
          .thumb-brand { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; }
          .thumb-mark {
            display: grid; place-items: center; width: 46px; height: 46px; border-radius: 10px;
            background: var(--color-accent); color: #fff;
          }
          .thumb-mark svg { width: 28px; height: 28px; }
          .thumb-title { margin: 0; font-size: 76px; font-weight: 800; line-height: 1.02; letter-spacing: -0.04em; }
          .thumb-title em { font-style: normal; color: var(--color-accent); }
          .thumb-sub { margin: 0; color: var(--color-text-secondary); font-size: 24px; font-weight: 500; line-height: 1.4; max-width: 30ch; }
          .thumb-play {
            justify-self: start; display: inline-flex; align-items: center; gap: 12px;
            padding: 12px 22px 12px 14px; border-radius: 9999px;
            background: var(--color-accent-solid); color: var(--color-on-accent);
            font-size: 22px; font-weight: 700;
          }
          .thumb-play span {
            display: grid; place-items: center; width: 34px; height: 34px; border-radius: 9999px;
            background: color-mix(in oklab, #fff 22%, transparent);
          }
          .thumb-play svg { width: 16px; height: 16px; margin-left: 3px; }
          .thumb-stage { position: relative; height: 100%; }
          .thumb-window {
            position: absolute; left: 0; top: 50%; translate: 0 -50%; width: 744px;
            border: 1px solid var(--color-border); border-radius: 14px; overflow: hidden;
            background: var(--color-surface);
            box-shadow: 0 30px 80px -20px rgba(0, 0, 0, 0.55), 0 0 0 1px color-mix(in oklab, var(--color-accent) 18%, transparent);
          }
          .thumb-bar { display: flex; gap: 8px; padding: 12px 16px; border-bottom: 1px solid var(--color-border); }
          .thumb-bar i { width: 12px; height: 12px; border-radius: 9999px; background: var(--color-border-strong, var(--color-border)); }
          .thumb-window img { display: block; width: 100%; }
        `;
        document.head.append(style);

        const thumb = document.createElement("div");
        thumb.className = "thumb";
        thumb.innerHTML = `
          <div class="thumb-copy">
            <div class="thumb-brand">
              <span class="thumb-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><circle cx="12" cy="6" r="2"/><line x1="5" x2="19" y1="12" y2="12"/><circle cx="12" cy="18" r="2"/></svg></span>
              Expense Splitter
            </div>
            <h1 class="thumb-title">Split expenses.<br><em>Settle up.<br>Stay friends.</em></h1>
            <p class="thumb-sub">Any currency, four ways to split, and the fewest payments to settle.</p>
            <div class="thumb-play"><span><svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 1.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2A.8.8 0 0 0 3 1.8Z"/></svg></span>Product demo</div>
          </div>
          <div class="thumb-stage">
            <div class="thumb-window"><div class="thumb-bar"><i></i><i></i><i></i></div><img alt=""></div>
          </div>
        `;
        thumb.querySelector("img")!.src = `data:image/png;base64,${shot}`;
        document.body.append(thumb);
      },
      { shot },
    );
    await page.locator(".thumb img").evaluate((img: HTMLImageElement) => img.decode());
    await page.screenshot({ path: target, type: "png" });
    console.log(`Saved ${path.relative(process.cwd(), target)} (1920×1080)`);
    await context.close();
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
