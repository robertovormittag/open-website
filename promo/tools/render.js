// Rendert promo/index.html Bild für Bild und erzeugt mit ffmpeg ein MP4.
// Aufruf: node promo/tools/render.js [fps] [--frames 1.0,3.5,...]
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const root = path.resolve(__dirname, '..', '..');
const args = process.argv.slice(2);
const fps = Number(args.find((a) => /^\d+$/.test(a)) || 30);
const fi = args.indexOf('--frames');
const only = fi >= 0 ? args[fi + 1].split(',').map(Number) : null;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(root, 'promo', 'index.html') + '?capture');
  await p.evaluate(() => Promise.all([...document.images].map((i) => i.decode())));
  await p.evaluate(() => document.fonts.ready);
  const dur = await p.evaluate(() => window.__duration);
  const dir = only ? path.join(root, 'promo', 'tools', 'stills') : fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  fs.mkdirSync(dir, { recursive: true });
  const times = only || Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps);
  for (let i = 0; i < times.length; i++) {
    await p.evaluate((t) => window.__render(t), times[i]);
    const name = only ? 't' + times[i].toFixed(2) + '.png' : 'f' + String(i).padStart(4, '0') + '.png';
    await p.screenshot({ path: path.join(dir, name) });
    if (!only && i % 60 === 0) console.log('frame', i, '/', times.length);
  }
  await b.close();
  if (only) { console.log('stills in', dir); return; }
  const out = path.join(root, 'promo', 'raumbuchung-promo.mp4');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%04d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('video:', out);
})();
