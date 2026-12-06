// Nimmt ein automatisches Demo-Video der Website auf (Playwright) und
// wandelt es mit ffmpeg in MP4 + Poster-Bild um.
//
// Nutzung:  npm run dev   (in einem zweiten Terminal)
//           node scripts/record-video.mjs [baseUrl] [pfad/zu/ffmpeg]
// Ausgabe:  public/media/video/lunora-demo.mp4 und lunora-demo-poster.jpg
//
// Musik einmischen (nachdem sie ausgewählt wurde):
//   node scripts/record-video.mjs --music pfad/zur/musik.mp3 [pfad/zu/ffmpeg]

import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, renameSync, rmSync, existsSync } from 'node:fs';
import path from 'node:path';

const OUT_DIR = 'public/media/video';
const MP4 = path.join(OUT_DIR, 'lunora-demo.mp4');
const POSTER = path.join(OUT_DIR, 'lunora-demo-poster.jpg');
const W = 1280, H = 720;

const args = process.argv.slice(2);
const musicIdx = args.indexOf('--music');
if (musicIdx >= 0) {
  const music = args[musicIdx + 1];
  const ffmpeg = args[musicIdx + 2] || 'ffmpeg';
  const tmp = MP4.replace('.mp4', '.tmp.mp4');
  // Musik unter das Video legen, am Ende 2 s ausblenden, auf Videolänge kürzen
  const dur = Number(execFileSync(ffmpeg.replace(/ffmpeg(\.exe)?$/, 'ffprobe$1'),
    ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', MP4]).toString().trim());
  execFileSync(ffmpeg, ['-y', '-i', MP4, '-i', music, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', `afade=t=in:d=1,afade=t=out:st=${(dur - 2).toFixed(2)}:d=2,volume=0.8`, '-c:a', 'aac', '-b:a', '160k',
    '-shortest', '-movflags', '+faststart', tmp], { stdio: 'inherit' });
  renameSync(tmp, MP4);
  console.log('Musik eingemischt →', MP4);
  process.exit(0);
}

const BASE = (args[0] || 'http://localhost:4321').replace(/\/$/, '');
const FFMPEG = args[1] || 'ffmpeg';
const RAW_DIR = path.join(OUT_DIR, '_raw');
mkdirSync(RAW_DIR, { recursive: true });

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// sichtbarer Mauszeiger + Klick-Effekt (Playwright-Videos zeigen sonst keinen Cursor)
const cursorScript = () => {
  localStorage.setItem('pt-consent', JSON.stringify({ statistics: false, date: new Date().toISOString() }));
  if (!localStorage.getItem('pt-day')) localStorage.setItem('pt-day', '3');
  localStorage.setItem('pt-motion', 'on');
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.style.cssText = 'position:fixed;z-index:99999;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(29,59,44,.85);border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25);pointer-events:none;transition:transform .15s';
    document.body.appendChild(c);
    addEventListener('mousemove', (e) => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => (c.style.transform = 'scale(.7)'), true);
    addEventListener('mouseup', () => (c.style.transform = ''), true);
  });
};

const browser = await chromium.launch();
const t0 = Date.now();
const context = await browser.newContext({
  viewport: { width: W, height: H },
  recordVideo: { dir: RAW_DIR, size: { width: W, height: H } },
  reducedMotion: 'no-preference',
});
await context.addInitScript(cursorScript);
const page = await context.newPage();

const box = async (sel) => {
  const el = page.locator(sel).filter({ visible: true }).first();
  await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};
const moveTo = async (sel, steps = 30) => { const p = await box(sel); await page.mouse.move(p.x, p.y, { steps }); return p; };
const click = async (sel) => { await moveTo(sel); await wait(250); await page.mouse.down(); await wait(90); await page.mouse.up(); };
const scrollTo = async (y, ms = 1400) => { await page.evaluate((top) => scrollTo({ top, behavior: 'smooth' }), y); await wait(ms); };
const scrollToEl = async (sel, offset = -90, ms = 1500) => {
  const y = await page.evaluate(([s, o]) => document.querySelector(s).getBoundingClientRect().top + scrollY + o, [sel, offset]);
  await scrollTo(y, ms);
};

// --- Szene 1: Startseite
await page.goto(BASE + '/');
await page.waitForLoadState('networkidle');
const tStart = (Date.now() - t0) / 1000;
await page.mouse.move(W / 2, H / 2);
await wait(2200);
await page.mouse.move(820, 300, { steps: 40 });
await wait(1200);
await click('a[href$="/app"].btn-ghost');

// --- Szene 2: Demo-App, Phasen wechseln
await page.waitForLoadState('networkidle');
await page.mouse.move(W / 2, H / 2, { steps: 20 });
await wait(1800);
for (const id of ['follikel', 'ovulation', 'luteal']) {
  await click(`[data-jump-phase="${id}"]`);
  await wait(1700);
}
// Marker am Ring zurück zur Menstruation ziehen
const ring = await page.locator('#ring').boundingBox();
const cx = ring.x + ring.width / 2, cy = ring.y + ring.height / 2, rr = (ring.width / 280) * 120;
const at = (day) => { const a = ((day - 0.5) / 28) * 2 * Math.PI - Math.PI / 2; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
let [mx, my] = at(17);
await page.mouse.move(mx, my, { steps: 30 });
await wait(300);
await page.mouse.down();
for (let d = 17; d <= 29; d += 0.25) { [mx, my] = at(d); await page.mouse.move(mx, my); await wait(28); }
await page.mouse.up();
await wait(1800);

// --- Szene 3: Lebensmittel-Kugeln mit Parallax
await scrollToEl('#foods-heading', -60);
for (const [x, y] of [[300, 250], [980, 420], [640, 520], [400, 380]]) { await page.mouse.move(x, y, { steps: 35 }); await wait(250); }
await wait(600);

// --- Szene 4: Rezepte
await scrollToEl('div:not([hidden]) > [data-carousel]', -78);
await wait(800);
await click('[data-carousel]:not([hidden]) [data-next], div:not([hidden]) > [data-carousel] [data-next]');
await wait(1100);
await click('div:not([hidden]) > [data-carousel] [data-next]');
await wait(1100);
const plan = page.locator('div:not([hidden]) > [data-carousel] [data-plan]').nth(2);
const pb = await plan.boundingBox();
await page.mouse.move(pb.x + pb.width / 2, pb.y + pb.height / 2, { steps: 30 });
await wait(250); await page.mouse.down(); await wait(90); await page.mouse.up();
await wait(1600);

// --- Szene 5: Preise
await scrollTo(0, 1200);
await click('header nav a[href$="/preise"]');
await page.waitForLoadState('networkidle');
await page.mouse.move(W / 2, 420, { steps: 25 });
await wait(2800);

const tEnd = (Date.now() - t0) / 1000;
const raw = await page.video().path();
await context.close();
await browser.close();

// --- Zuschneiden + MP4 + Poster
execFileSync(FFMPEG, ['-y', '-ss', tStart.toFixed(2), '-to', tEnd.toFixed(2), '-i', raw,
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-r', '30', '-an', '-movflags', '+faststart', MP4], { stdio: 'inherit' });
execFileSync(FFMPEG, ['-y', '-ss', '6', '-i', MP4, '-frames:v', '1', '-update', '1', '-q:v', '3', POSTER], { stdio: 'inherit' });
rmSync(RAW_DIR, { recursive: true, force: true });
console.log('Fertig:', MP4, existsSync(POSTER) ? POSTER : '');
