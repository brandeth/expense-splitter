/**
 * Records the product walkthrough with Playwright.
 *
 *   node demo/record.ts                    full desktop walkthrough
 *   node demo/record.ts --phone            the phone clip
 *   node demo/record.ts --scene landing    one or more scenes (comma-separated)
 *   node demo/record.ts --speed 3          faster, for checking a scene
 *   node demo/record.ts --headed           watch it in a window
 *
 * Expects the app at --base-url (default http://localhost:3001, the
 * production build from `npm run start -- -p 3001`) against the local
 * Supabase stack. Videos land in demo/output/ as .webm, each with a .json
 * sidecar that says where the walkthrough starts, so the blank frames from
 * before the first page load can be trimmed by demo/convert.ps1.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium, type Browser, type BrowserContextOptions } from "playwright";
import { Director } from "./lib/director.ts";
import { installOverlay } from "./lib/overlay.ts";
import { desktopScenes, phoneScenes, type Scene } from "./scenes/index.ts";

const { values: args } = parseArgs({
  options: {
    scene: { type: "string" },
    phone: { type: "boolean", default: false },
    speed: { type: "string", default: process.env.DEMO_SPEED ?? "1" },
    "base-url": { type: "string", default: process.env.DEMO_BASE_URL ?? "http://localhost:3001" },
    headed: { type: "boolean", default: false },
  },
});

const OUTPUT = path.join(import.meta.dirname, "output");
const baseUrl = args["base-url"];
const speed = Number(args.speed);
if (!(speed > 0)) throw new Error(`--speed must be a positive number, got ${args.speed}`);

const DESKTOP: BrowserContextOptions = {
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
};

const PHONE: BrowserContextOptions = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};

/** Shared by every context, recorded or not. */
const BASE: BrowserContextOptions = {
  colorScheme: "dark",
  reducedMotion: "no-preference",
  locale: "en-US",
  timezoneId: "America/New_York",
};

async function main() {
  const all = args.phone ? phoneScenes : desktopScenes;
  const scenes = pickScenes(all, args.scene);
  if (scenes.length === 0) throw new Error(args.phone ? "No phone scenes yet." : "No scenes to record.");

  await assertAppIsUp();
  await mkdir(OUTPUT, { recursive: true });

  const device = args.phone ? PHONE : DESKTOP;
  const browser = await chromium.launch({ headless: !args.headed });
  try {
    // A scene recorded on its own may need a guest session first: make it off camera.
    const storageState = scenes[0].needs === "guest" ? await guestSession(browser, device) : undefined;

    const viewport = device.viewport!;
    const context = await browser.newContext({
      ...BASE,
      ...device,
      storageState,
      recordVideo: { dir: OUTPUT, size: { width: viewport.width, height: viewport.height } },
    });
    const contextStarted = performance.now();
    await context.addInitScript(installOverlay);

    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const director = new Director(page, { baseUrl, speed });
    let trimStart = 0;
    for (const [index, scene] of scenes.entries()) {
      console.log(`▶ ${scene.name}`);
      const started = performance.now();
      if (index === 0) trimStart = (started - contextStarted) / 1000;
      await scene.run(director);
      console.log(`  done in ${((performance.now() - started) / 1000).toFixed(1)}s`);
    }
    // A beat at the end, so the clip doesn't cut off mid-movement.
    await director.pause(1200);

    const video = page.video();
    await context.close();
    if (!video) throw new Error("No video was recorded.");

    const name = `${args.phone ? "phone" : "desktop"}-${args.scene ? scenes.map((s) => s.name).join("+") : "full"}-${stamp()}`;
    const target = path.join(OUTPUT, `${name}.webm`);
    await video.saveAs(target);
    await video.delete();
    await writeFile(
      path.join(OUTPUT, `${name}.json`),
      JSON.stringify({ trimStart: Number(trimStart.toFixed(2)), scenes: scenes.map((s) => s.name), speed }, null, 2),
    );

    console.log(`\nSaved ${path.relative(process.cwd(), target)} (trim ${trimStart.toFixed(2)}s from the start)`);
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
