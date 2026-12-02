// Nimmt die Screens der Raumbuchung für die Motion-Grafik auf.
// Aufruf: node promo/tools/capture.js   (aus dem Repository-Wurzelverzeichnis)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const root = path.resolve(__dirname, '..', '..');
const out = path.join(root, 'promo', 'assets');
const url = 'file://' + path.join(root, 'raumbuchung', 'index.html');

(async () => {
  const b = await chromium.launch();
  const meta = {};
  const box = async (loc, rel) => {
    const a = await loc.boundingBox(), r = await rel.boundingBox();
    return { x: a.x - r.x + a.width / 2, y: a.y - r.y + a.height / 2, w: a.width, h: a.height };
  };

  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await p.clock.setFixedTime(new Date('2026-12-02T10:10:00'));
  await p.goto(url);
  await p.evaluate(() => localStorage.clear());
  await p.reload();
  await p.addStyleTag({ content: '*{caret-color:transparent!important}' });
  await p.screenshot({ path: path.join(out, 'desktop.png') });

  await p.addStyleTag({ content: '.nav{visibility:hidden}' });
  const plan = p.locator('.plan-card');
  await plan.screenshot({ path: path.join(out, 'plan.png') });
  const pb = await plan.boundingBox();
  meta.plan = { w: pb.width, h: pb.height, tile: await box(p.locator('[data-room="W.06"]'), plan) };

  await p.setViewportSize({ width: 1440, height: 1240 });
  await p.click('[data-room="W.06"]');
  await p.locator('#rb-f-title').blur();
  const dlg = p.locator('.dialog');
  await dlg.screenshot({ path: path.join(out, 'dialog-1.png') });
  const db = await dlg.boundingBox();
  meta.dialog = { w: db.width, h: db.height, seat: await box(p.locator('.seat-btn[data-seat="2"]'), dlg), book: await box(p.locator('button.primary'), dlg) };
  await p.click('.seat-btn[data-seat="2"]');
  await p.mouse.move(0, 0);
  await dlg.screenshot({ path: path.join(out, 'dialog-2.png') });

  const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  await m.clock.setFixedTime(new Date('2026-12-02T10:10:00'));
  await m.goto(url);
  await m.evaluate(() => localStorage.clear());
  await m.reload();
  await m.evaluate(() => window.scrollTo(0, 0));
  await m.screenshot({ path: path.join(out, 'mobile.png') });

  fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta, null, 2));
  console.log(JSON.stringify(meta));
  await b.close();
})();
