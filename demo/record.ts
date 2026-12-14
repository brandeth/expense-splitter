/**
 * Records the product walkthrough with Playwright.
 *
 *   node demo/record.ts                    full desktop walkthrough
 *   node demo/record.ts --scene landing    one or more scenes (comma-separated)
 *   node demo/record.ts --speed 3          faster, for checking a scene
 *   node demo/record.ts --headed           watch it in a window
 *   node demo/record.ts --link example.com the address on the end card
 *
 * Expects the app at --base-url (default http://localhost:3001, the
 * production build from `npm run start -- -p 3001`) against the local
 * Supabase stack. The desktop take is 1440×810 CSS pixels at 4/3 scale, so it
 * comes out at 1920×1080 with text a little larger than a 1080p window would
 * give. Frames come from Chrome's screencast (lib/screencast.ts) and ffmpeg
 * encodes them into an H.264 MP4 in demo/output/, ready to upload.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium, type Browser, type BrowserContextOptions } from "playwright";
import { Director } from "./lib/director.ts";
import { installOverlay } from "./lib/overlay.ts";
import { Screencast } from "./lib/screencast.ts";
import { desktopScenes, type Scene } from "./scenes/index.ts";

const { values: args } = parseArgs({
  options: {
    scene: { type: "string" },
    speed: { type: "string", default: process.env.DEMO_SPEED ?? "1" },
    "base-url": { type: "string", default: process.env.DEMO_BASE_URL ?? "http://localhost:3001" },
    headed: { type: "boolean", default: false },
    link: { type: "string", default: process.env.DEMO_LINK ?? "github.com/brandeth/expense-splitter" },
  },
});

const OUTPUT = path.join(import.meta.dirname, "output");
const baseUrl = args["base-url"];
const speed = Number(args.speed);
if (!(speed > 0)) throw new Error(`--speed must be a positive number, got ${args.speed}`);

const DESKTOP: BrowserContextOptions = {
  viewport: { width: 1440, height: 810 },
  deviceScaleFactor: 4 / 3,
};

/** Shared by every context, recorded or not. */
const BASE: BrowserContextOptions = {
  colorScheme: "dark",
  reducedMotion: "no-preference",
  locale: "en-US",
  timezoneId: "America/New_York",
};

async function main() {
  const scenes = pickScenes(desktopScenes, args.scene);
  if (scenes.length === 0) throw new Error("No scenes to record.");

  await assertAppIsUp();
  await mkdir(OUTPUT, { recursive: true });

  const device = DESKTOP;
  const browser = await chromium.launch({ headless: !args.headed });
  try {
    // A scene recorded on its own may need a guest session first: make it off camera.
    const storageState = scenes[0].needs === "guest" ? await guestSession(browser, device) : undefined;

    const context = await browser.newContext({ ...BASE, ...device, storageState });
    await context.addInitScript(installOverlay);

    const page = await context.newPage();
    // Start on the dark page colour, so the first frames aren't white.
    await page.setContent('<html style="background:#0a0d13"></html>');

    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const viewport = device.viewport!;
    const scale = device.deviceScaleFactor ?? 1;
    const size = { width: Math.round(viewport.width * scale), height: Math.round(viewport.height * scale) };
    const name = `desktop-${args.scene ? scenes.map((s) => s.name).join("+") : "full"}-${stamp()}`;
    const screencast = new Screencast(path.join(OUTPUT, `.${name}-frames`), size);
    await screencast.start(page);
    const started = performance.now();

    const director = new Director(page, { baseUrl, speed, link: args.link });
    for (const scene of scenes) {
      console.log(`▶ ${scene.name}`);
      const sceneStarted = performance.now();
      await scene.run(director);
      console.log(`  done in ${((performance.now() - sceneStarted) / 1000).toFixed(1)}s`);
    }
    // A beat at the end, so the clip doesn't cut off mid-movement.
    await director.pause(1200);
    await screencast.stop();
    await context.close();

    const target = path.join(OUTPUT, `${name}.mp4`);
    const seconds = ((performance.now() - started) / 1000).toFixed(1);
    console.log(`\nEncoding ${screencast.frameCount} frames (${seconds}s)…`);
    await screencast.encode(target);
    console.log(`Saved ${path.relative(process.cwd(), target)} (${size.width}×${size.height})`);

    if (errors.length > 0) {
      console.warn(`\n${errors.length} page error(s) during the take:`);
      for (const error of new Set(errors)) console.warn(`  - ${error}`);
    }
  } finally {
    await browser.close();
  }
}

function pickScenes(all: Scene[], wanted: string | undefined) {
  if (!wanted) return all;
  const names = wanted.split(",").map((name) => name.trim());
  return names.map((name) => {
    const scene = all.find((candidate) => candidate.name === name);
    if (!scene) throw new Error(`Unknown scene "${name}". Known: ${all.map((s) => s.name).join(", ")}`);
    return scene;
  });
}

/** Starts a fresh guest demo in a throwaway, unrecorded context and returns its cookies. */
async function guestSession(browser: Browser, device: BrowserContextOptions) {
  console.log("Setting up a guest session off camera…");
  const context = await browser.newContext({ ...BASE, ...device });
  const page = await context.newPage();
  await page.goto(`${baseUrl}/guest`);
  await page.waitForURL(/\/groups(\?|#|$)/, { timeout: 30_000 });
  const state = await context.storageState();
  await context.close();
  return state;
}

async function assertAppIsUp() {
  try {
    const response = await fetch(baseUrl, { redirect: "manual" });
    if (response.status >= 500) throw new Error(`status ${response.status}`);
  } catch (error) {
    throw new Error(
      `The app isn't answering at ${baseUrl} (${(error as Error).message}). ` +
        "Start the local Supabase stack (npm run db:start), build (npm run build) and run npm run start -- -p 3001.",
    );
  }
}

function stamp() {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
