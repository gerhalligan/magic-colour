// "Still colouring" (1.18.0): every started-but-unfinished picture sits in one slim scrolling row at the top of My Gallery; tapping one
// carries on with it. Read-only: worked out from the saved progress, nothing new stored. Browser checks at phone sizes with real taps,
// plus regression checks of what sits next to it: saved progress / Continue, finishing (win card, gallery, trophies), the gallery viewer +
// Colour it again, modes / defaults (One by one, Magic needs a spot tap, smallest brush), undo, gallery layout, offline / no network.
// Screenshots -> /workspace/magic-colour-screens/wip-*.png
import { launch, FILE, SHOTS } from './launch.mjs';
import { test, done, assert } from './harness.mjs';

const browser = await launch();
const VIEWPORTS0 = [['390x844', { width: 390, height: 844 }, true, 2], ['360x640', { width: 360, height: 640 }, true, 2], ['640x360', { width: 640, height: 360 }, true, 2], ['desktop', { width: 1280, height: 800 }, false, 1]];
const VIEWPORTS = process.env.VP ? VIEWPORTS0.filter((v) => v[0] === process.env.VP) : VIEWPORTS0;
const st = (page) => page.evaluate(() => { const m = window.__MC; m.flush(); const g = m.cur.game; return { id: m.cur.pic.id, filled: g.filledCount(), sel: g.selected, mode: g.mode, complete: g.complete, undo: g.canUndo() }; });
const box = async (page, sel) => { const e = await page.$(sel); if (!e) return null; const b = await e.boundingBox(); return b && b.width ? b : null; };
const overlap = (a, b) => a && b && a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
const row = (page) => page.evaluate(() => ({ shown: !!document.getElementById('wip'), n: (document.querySelector('#wip .stickers-label small') || {}).textContent, items: [...document.querySelectorAll('#wipRow .wipc')].map((e) => ({ id: e.dataset.id, pct: e.querySelector('small').textContent })) }));
const lsDump = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
// screen point of the biggest visible unfilled spot of colour c (or of any colour when c = 0)
const spotXY = (page, c) => page.evaluate((c) => { const m = window.__MC, g = m.cur.game, R = m.cur.pic.regions, v = m.view, r = v.cv.getBoundingClientRect();
  const xy = (i) => ({ x: r.left + v.tx + R[i][1] * v.s, y: r.top + v.ty + R[i][2] * v.s });
  const ok = (i) => { const p = xy(i); return p.x > r.left + 4 && p.x < r.right - 4 && p.y > r.top + 4 && p.y < r.bottom - 4 && document.elementFromPoint(p.x, p.y) === v.cv; };
  const ids = R.map((_, i) => i).filter((i) => R[i][0] > 0 && !g.filled[i] && (!c || R[i][0] === c) && ok(i)).sort((a, b) => R[b][3] - R[a][3]);
  return ids.length ? Object.assign(xy(ids[0]), { id: ids[0], c: R[ids[0]][0] }) : null; }, c);

for (const [name, vp, touch, dsf] of VIEWPORTS) {
  console.log(`\n== still colouring ${name}`);
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage(); const errors = [], external = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  await page.goto(FILE); await page.waitForSelector('.pic');
  const tap = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await page.waitForTimeout(80); };
  const press = async (sel) => { if (touch) await page.locator(sel).first().tap(); else await page.click(sel); await page.waitForTimeout(120); };
  const home = async () => { await press('#pHome'); await page.waitForSelector('#home.on'); await page.waitForTimeout(150); };
  const gallery = async () => { await press('#hGallery'); await page.waitForSelector('#gallery.on'); await page.waitForTimeout(150); };
  const back = async () => { await press('#gBack'); await page.waitForSelector('#home.on'); await page.waitForTimeout(150); };
  const pal = async (c) => { await press(`#palette .sw[data-c="${c}"]`); };

  await test(`${name}: nothing started -> no Still colouring row; empty gallery message + trophy shelf as before`, async () => {
    await gallery(); const r = await row(page); assert.equal(r.shown, false);
    assert.ok(await page.$('#gGrid .empty'), 'empty message'); assert.ok(await page.$('#trophies #trophyRow .trophy'), 'trophy shelf');
    await page.screenshot({ path: `${SHOTS}/wip-${name}-0-empty.png` }); await back();
  });

  let fishFilled = 0;
  await test(`${name}: start Happy Fish with real taps (One by one default, palette tap alone never fills) -> it shows in Still colouring with its %`, async () => {
    await press('#grid .pic[data-id="happy-fish"]'); await page.waitForSelector('#play.on'); await page.waitForTimeout(500);
    let s = await st(page); assert.equal(s.mode, 'classic', 'default One by one'); assert.equal(s.filled, 0);
    await pal(1); s = await st(page); assert.equal(s.filled, 0, 'palette tap alone never fills'); assert.equal(s.sel, 1);
    for (let k = 0; k < 2; k++) { const p = await spotXY(page, 0); await pal(p.c); await tap(p.x, p.y); }
    s = await st(page); assert.equal(s.filled, 2, 'two spots coloured by real taps'); assert.equal(s.undo, true);
    await press('#pUndo'); s = await st(page); assert.equal(s.filled, 1, 'undo takes one back');
    const p = await spotXY(page, 0); await pal(p.c); await tap(p.x, p.y); s = await st(page); assert.equal(s.filled, 2); fishFilled = s.filled;
    await home(); assert.ok(await page.$('#continue .cont[data-id="happy-fish"]'), 'Continue strip still there');
    const ls0 = await lsDump(page);
    await gallery(); const r = await row(page);
    const total = await page.evaluate(() => window.__MC.pictures.find((p) => p.id === 'happy-fish').stats.regions);
    assert.deepEqual(r.items, [{ id: 'happy-fish', pct: Math.round(100 * fishFilled / total) + '%' }]); assert.equal(r.n, '1');
    assert.ok(!(await page.$('#gGrid .pic[data-id="happy-fish"]')), 'not in the finished list'); assert.ok(await page.$('#gGrid .empty'), 'still says finish a picture');
    assert.match(await page.textContent('#gCount'), /^0 \//); assert.match(await page.textContent('#tCount'), /^0 \//);
    assert.equal(await lsDump(page), ls0, 'opening the gallery saves nothing');
    await page.screenshot({ path: `${SHOTS}/wip-${name}-1-one.png` }); await back();
  });

  await test(`${name}: two started pictures -> the last one played comes first; retired / unknown saved ids and 0% pictures are left out`, async () => {
    await page.evaluate(() => { const m = window.__MC; m.store.saveProgress('grid-unicorn', { f: [1, 2, 3], s: 1 }); m.store.saveProgress('no-such-pic', { f: [1], s: 1 }); m.store.saveProgress('elephant-parade', { f: [], s: 0 }); });
    await press('#grid .pic[data-id="kitty-cat"]'); await page.waitForSelector('#play.on'); await page.waitForTimeout(400);
    const p = await spotXY(page, 0); await pal(p.c); await tap(p.x, p.y); assert.equal((await st(page)).filled, 1);
    await home(); await gallery(); const r = await row(page);
    assert.deepEqual(r.items.map((i) => i.id), ['kitty-cat', 'happy-fish']); assert.equal(r.n, '2');
    await page.screenshot({ path: `${SHOTS}/wip-${name}-2-two.png` });
  });

  await test(`${name}: layout - row sits inside the gallery list above the pictures, below the trophy shelf; slim, fits the width, 44px+ targets`, async () => {
    const w = await box(page, '#wip'), sh = await box(page, '#trophies'), gg = await box(page, '#gGrid'), hd = await box(page, '#gallery .top');
    assert.ok(w && sh && gg && hd); assert.ok(w.y >= sh.y + sh.height - 1 && !overlap(w, sh) && !overlap(w, hd), 'below the shelf');
    assert.ok(w.y >= gg.y - 1 && w.x >= gg.x - 1 && w.x + w.width <= gg.x + gg.width + 1, 'inside the gallery list');
    assert.ok(w.height <= 140 && w.height <= vp.height * (vp.height < 520 ? 0.4 : 0.22), 'slim: ' + w.height);
    for (const b of await page.$$('#wipRow .wipc')) { const bb = await b.boundingBox(); assert.ok(bb.width >= 44 && bb.height >= 44, 'touch target'); }
    const ov = await page.evaluate(() => document.scrollingElement.scrollWidth - innerWidth); assert.ok(ov <= 1, 'no page overflow');
    assert.ok(await page.evaluate(() => getComputedStyle(document.getElementById('gGrid')).overflowY === 'auto'), 'gallery list still scrolls');
  });

  await test(`${name}: tap a Still colouring picture -> carries on with its saved spots (no undo history), mode / brush defaults kept`, async () => {
    await press('#wipRow .wipc[data-id="happy-fish"]'); await page.waitForSelector('#play.on'); await page.waitForTimeout(400);
    const s = await st(page); assert.equal(s.id, 'happy-fish'); assert.equal(s.filled, fishFilled, 'saved spots back'); assert.equal(s.complete, false); assert.equal(s.mode, 'classic'); assert.equal(s.undo, false);
    assert.equal(await page.evaluate(() => window.__MC.settings.brushSize), 0, 'smallest brush');
    assert.ok(!(await page.$('#modal.on')), 'no viewer / win card');
    await page.screenshot({ path: `${SHOTS}/wip-${name}-3-carry-on.png` });
  });

  await test(`${name}: Magic still needs a spot tap (palette never fills); Brush shows smallest size; back to One by one`, async () => {
    await press('.mode[data-mode="magic"]'); const p = await spotXY(page, 0); const f0 = (await st(page)).filled;
    await pal(p.c); assert.equal((await st(page)).filled, f0, 'Magic palette tap never fills');
    await tap(p.x, p.y); await page.waitForTimeout(900); const s = await st(page); assert.ok(s.filled > f0, 'Magic fills from a spot tap'); assert.equal(s.mode, 'magic');
    await press('#pUndo'); await page.waitForTimeout(100); assert.equal((await st(page)).filled, f0, 'undo the magic fill');
    await press('.mode[data-mode="brush"]'); assert.ok(await page.$('#brushbar [data-size="0"].on'), 'smallest brush on');
    await press('.mode[data-mode="classic"]'); assert.equal((await st(page)).mode, 'classic');
  });

  await test(`${name}: finishing a Still colouring picture moves it to the finished list (win card, trophy) and out of the row`, async () => {
    await page.evaluate(() => { const m = window.__MC, g = m.cur.game, R = m.cur.pic.regions; const all = []; for (let k = 1; k <= m.cur.pic.palette.length; k++) all.push(...g.byColour[k].filter((i) => !g.filled[i]));
      all.sort((a, b) => R[b][3] - R[a][3]); const keep = all[0]; for (const i of all) { if (i === keep) continue; g.selectColour(R[i][0]); g.tapRegion(i); } m.view.paintAll(); m.store.saveProgress(m.cur.pic.id, g.save()); g.selectColour(R[keep][0]); m.handle({ type: 'none' }); });
    const p = await spotXY(page, 0); await tap(p.x, p.y);
    await page.waitForSelector('#modal.on', { timeout: 8000 }); await page.waitForTimeout(200);
    assert.match(await page.textContent('#modalCard h2'), /Brilliant/); assert.ok(await page.$('#modalCard .trophy-award'), 'New trophy!');
    for (const a of ['save', 'next', 'gallery', 'again', 'look', 'watch']) assert.ok(await page.$(`#modalCard [data-a="${a}"]`), 'win button ' + a);
    await press('#modalCard [data-a="gallery"]'); await page.waitForSelector('#gallery.on'); await page.waitForTimeout(150);
    assert.ok(await page.$('#gGrid .pic.done[data-id="happy-fish"]'), 'in the finished list');
    const r = await row(page); assert.deepEqual(r.items.map((i) => i.id), ['kitty-cat'], 'only the unfinished one is left');
    assert.match(await page.textContent('#tCount'), /^1 \//); assert.match(await page.textContent('#gCount'), /^1 \//);
    await page.screenshot({ path: `${SHOTS}/wip-${name}-4-finished.png` });
  });

  await test(`${name}: finished picture in the gallery still opens the viewer (not play); Colour it again starts fresh and does not join the row until coloured`, async () => {
    await press('#gGrid .pic[data-id="happy-fish"]'); await page.waitForSelector('#modal.on'); assert.ok(await page.$('#modalCard [data-a="again"]'));
    assert.ok(await page.$('#gallery.on'), 'viewer over the gallery');
    await press('#modalCard [data-a="again"]'); await page.waitForSelector('#play.on'); await page.waitForTimeout(300);
    const s = await st(page); assert.equal(s.id, 'happy-fish'); assert.equal(s.filled, 0);
    await home(); await gallery(); const r = await row(page); assert.deepEqual(r.items.map((i) => i.id), ['kitty-cat'], 'a 0% picture is not listed');
    assert.ok(await page.$('#gGrid .pic.done[data-id="happy-fish"]'), 'still in the finished list');
  });

  await test(`${name}: after a reload the row is the same (it comes from saved progress); home grid + Continue still work`, async () => {
    await page.reload(); await page.waitForSelector('.pic'); await gallery(); const r = await row(page); assert.deepEqual(r.items.map((i) => i.id), ['kitty-cat']);
    await press('#wipRow .wipc[data-id="kitty-cat"]'); await page.waitForSelector('#play.on'); await page.waitForTimeout(300); assert.equal((await st(page)).filled, 1, 'kitty carries on');
    await home(); assert.ok(await page.$('#grid .pic'), 'home grid');
    await press('#continue .cont'); await page.waitForSelector('#play.on'); await page.waitForTimeout(300);
    const s = await st(page); assert.equal(s.id, 'kitty-cat', 'Continue opens the last unfinished picture'); assert.equal(s.filled, 1); await home();
  });

  await test(`${name}: no errors and no network requests`, async () => {
    assert.deepEqual(errors, []); assert.deepEqual(external, []);
  });
  await ctx.close();
}
await browser.close();
done('still colouring');
