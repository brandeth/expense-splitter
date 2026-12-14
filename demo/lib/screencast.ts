import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { CDPSession, Page } from "playwright";

/**
 * Sharp capture through Chrome's DevTools screencast.
 *
 * Playwright's own `recordVideo` uses the same screencast but encodes it as
 * VP8 at a low bitrate, so small text goes soft. Here every frame is kept as a
 * high-quality JPEG with Chrome's own timestamp, and ffmpeg turns them into a
 * constant-frame-rate H.264 MP4 (the format LinkedIn and most players expect).
 *
 * Chrome only sends a frame when the picture changes, so a still page sends
 * none: each frame is held until the next one, using the timestamps.
 */
export type Size = { width: number; height: number };

type Frame = { file: string; time: number };

export class Screencast {
  private readonly dir: string;
  private readonly size: Size;
  private readonly frames: Frame[] = [];
  private readonly writes = new Set<Promise<void>>();
  private session: CDPSession | null = null;
  private endTime = 0;

  constructor(dir: string, size: Size) {
    this.dir = dir;
    this.size = size;
  }

  async start(page: Page) {
    await rm(this.dir, { recursive: true, force: true });
    await mkdir(this.dir, { recursive: true });
    const session = await page.context().newCDPSession(page);
    this.session = session;
    session.on("Page.screencastFrame", (event) => {
      const file = `f${String(this.frames.length).padStart(6, "0")}.jpg`;
      this.frames.push({ file, time: event.metadata.timestamp ?? Date.now() / 1000 });
      const write = writeFile(path.join(this.dir, file), Buffer.from(event.data, "base64"));
      this.writes.add(write);
      void write.finally(() => this.writes.delete(write));
      // Ack straight away: Chrome sends the next frame only after the ack.
      session.send("Page.screencastFrameAck", { sessionId: event.sessionId }).catch(() => {});
    });
    await session.send("Page.startScreencast", {
      format: "jpeg",
      quality: 95,
      maxWidth: this.size.width,
      maxHeight: this.size.height,
      everyNthFrame: 1,
    });
  }

  /** Stops capturing; the last frame is held until now. */
  async stop() {
    this.endTime = Date.now() / 1000;
    await this.session?.send("Page.stopScreencast").catch(() => {});
    await this.session?.detach().catch(() => {});
    this.session = null;
    await Promise.all(this.writes);
  }

  get frameCount() {
    return this.frames.length;
  }

  /**
   * Encodes the frames into an MP4 at `fps`, starting `trimStart` seconds into
   * the capture, then deletes the frames.
   */
  async encode(target: string, { fps = 30, trimStart = 0 }: { fps?: number; trimStart?: number } = {}) {
    if (this.frames.length === 0) throw new Error("The screencast captured no frames.");
    const start = this.frames[0].time + trimStart;
    // Drop frames that end before the trim point, keeping the one on screen at that moment.
    let first = 0;
    while (first + 1 < this.frames.length && this.frames[first + 1].time <= start) first++;
    const kept = this.frames.slice(first);

    const lines = ["ffconcat version 1.0"];
    kept.forEach((frame, index) => {
      const from = Math.max(frame.time, start);
      const to = index + 1 < kept.length ? kept[index + 1].time : this.endTime;
      lines.push(`file '${frame.file}'`, `duration ${Math.max(0.001, to - from).toFixed(4)}`);
    });
    // The concat demuxer ignores the last duration unless the file repeats.
    lines.push(`file '${kept.at(-1)!.file}'`);
    const list = path.join(this.dir, "frames.ffconcat");
    await writeFile(list, lines.join("\n") + "\n");

    const { width, height } = this.size;
    await run("ffmpeg", [
      "-y",
      "-loglevel", "error",
      "-f", "concat",
      "-safe", "0",
      "-i", list,
      // JPEG frames are full range: convert to the TV range players and LinkedIn expect.
      "-vf", `scale=${width}:${height}:flags=lanczos:in_range=full:out_range=tv,fps=${fps},format=yuv420p`,
      "-color_range", "tv",
      "-colorspace", "bt709",
      "-color_primaries", "bt709",
      "-color_trc", "bt709",
      "-c:v", "libx264",
      "-preset", "slow",
      "-crf", "16",
      "-profile:v", "high",
      "-movflags", "+faststart",
      target,
    ]);
    await rm(this.dir, { recursive: true, force: true });
  }
}

function run(command: string, args: string[]) {
  return new Promise<void>((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "inherit", "inherit"] });
    child.on("error", (error) =>
      reject(new Error(`Couldn't start ${command} (${error.message}). Is ffmpeg installed and on PATH?`)),
    );
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`))));
  });
}
