#!/usr/bin/env node
// Deterministic frame renderer for window.seek(t) scenes.
//
// Usage:
//   node render.mjs scene.html out/film.mp4             full render (H.264 yuv420p CRF 16)
//   node render.mjs scene.html review/ --stills 2       PNG stills at 2 fps for contact sheets
//   node render.mjs scene.html out/film.mp4 --subframes 4   blend 4 temporal subframes (motion blur)
//
// Requires: `npm i -D playwright` (+ `npx playwright install chromium`, or Google Chrome installed)
// and ffmpeg on PATH.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [, , sceneArg, outArg, ...rest] = process.argv;
if (!sceneArg || !outArg) {
  console.error("usage: node render.mjs <scene.html> <out.mp4|outdir/> [--stills N] [--subframes N]");
  process.exit(1);
}
const opt = (name, def) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? Number(rest[i + 1]) : def;
};
const stills = opt("stills", 0);
const subframes = Math.max(1, opt("subframes", 1));

// Prefer Playwright's bundled Chromium; fall back to an installed Google Chrome.
const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
const page = await browser.newPage();
await page.goto(pathToFileURL(resolve(sceneArg)).href);
await page.waitForFunction(() => window.__READY === true, null, { timeout: 30000 });
const film = await page.evaluate(() => window.__FILM);
await page.setViewportSize({ width: film.width, height: film.height });

const shoot = async (t) => {
  await page.evaluate((x) => window.seek(x), t);
  return page.screenshot({ type: "png", clip: { x: 0, y: 0, width: film.width, height: film.height } });
};

if (stills > 0) {
  mkdirSync(outArg, { recursive: true });
  const n = Math.floor(film.duration * stills);
  for (let i = 0; i <= n; i++) {
    const t = Math.min(i / stills, film.duration - 1 / film.fps);
    await page.evaluate((x) => window.seek(x), t);
    await page.screenshot({ path: `${outArg}/still_${String(i).padStart(3, "0")}.png` });
  }
  console.log(`stills: ${n + 1} → ${outArg}`);
  await browser.close();
  process.exit(0);
}

mkdirSync(dirname(resolve(outArg)), { recursive: true });
const total = Math.round(film.duration * film.fps);
const fpsIn = film.fps * subframes;
const vf = subframes > 1 ? ["-vf", `tmix=frames=${subframes}:weights='${"1 ".repeat(subframes).trim()}',select='not(mod(n\\,${subframes}))',setpts=N/${film.fps}/TB`] : [];
const ff = spawn("ffmpeg", [
  "-y", "-loglevel", "error",
  "-f", "image2pipe", "-framerate", String(fpsIn), "-i", "-",
  ...vf,
  "-r", String(film.fps),
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-preset", "slow",
  "-movflags", "+faststart",
  outArg
], { stdio: ["pipe", "inherit", "inherit"] });

for (let f = 0; f < total; f++) {
  for (let s = 0; s < subframes; s++) {
    const t = (f + s / subframes) / film.fps;
    const png = await shoot(t);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  if (f % film.fps === 0) process.stdout.write(`\rframe ${f}/${total}`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exit ${c}`)))));
await browser.close();
console.log(`\nrendered ${total} frames @ ${film.fps} fps → ${outArg}`);
