// "Trophy shelf" (1.17.0): trophies for finishing pictures, worked out from the finished-pictures list (read-only, nothing new saved).
// Unit checks of the trophy rules + browser checks at phone sizes: gallery shelf (empty, after finishing, layout), "New trophy!" on the
// win card only when one is really won (not on Colour it again / reopening), and regression checks of what sits next to it:
// sticker award, win card buttons + Watch, gallery viewer, Continue, modes / defaults, Magic palette rule, undo, home layout, offline.
// Screenshots -> /workspace/magic-colour-screens/trophies-*.png
import { launch, FILE, SHOTS } from './launch.mjs';
import { test, done, assert } from './harness.mjs';
import { trophies, newTrophies, shelfOrder } from '../src/trophies.js';

console.log('== trophy rules');
const mk = (n, f = () => ({})) => Array.from({ length: n }, (_, i) => Object.assign({ id: 'p' + i, cat: ['animals', 'space', 'food'][i % 3], diff: 'easy' }, f(i)));
const PIC = mk(30, (i) => (i === 7 ? { diff: 'hard' } : i === 8 ? { diff: 'epic', grid: { w: 90, h: 90 } } : i === 9 ? { grid: { w: 16, h: 16 } } : {}));
const D = (...ids) => Object.fromEntries(ids.map((id, k) => [id, 1000 + k]));
const ids = (l) => l.filter((t) => t.got).map((t) => t.id);
await test('nothing finished: every trophy is still to win, with 0 progress', async () => {
  const t = trophies(PIC, {}); assert.deepEqual(ids(t), []); assert.ok(t.every((x) => x.have === 0 && x.need >= 1));
  assert.deepEqual(t.map((x) => x.id), ['n1', 'n5', 'n10', 'n25', 'grid', 'hard', 'epic', 'cats', 'all'], 'only trophies these pictures can give (no 50 / 100 with 30 pictures)');
});
await test('first picture, counts, first Grid / Hard / Epic, every kind, every picture', async () => {
  assert.deepEqual(ids(trophies(PIC, D('p0'))), ['n1']);
  assert.deepEqual(ids(trophies(PIC, D('p0', 'p1', 'p2', 'p3', 'p4'))), ['n1', 'n5', 'cats']);
  assert.deepEqual(ids(trophies(PIC, D('p9'))), ['n1', 'grid']);
  assert.deepEqual(ids(trophies(PIC, D('p7'))), ['n1', 'hard']);
  assert.deepEqual(ids(trophies(PIC, D('p8'))), ['n1', 'grid', 'epic']);
  assert.equal(trophies(PIC, D(...PIC.map((p) => p.id))).every((t) => t.got), true, 'all won when everything is finished');
  const t = trophies(PIC, D('p0', 'p1')); assert.deepEqual(t.find((x) => x.id === 'n5'), { id: 'n5', emoji: t[1].emoji, name: '5 pictures', have: 2, need: 5, got: false });
});
await test('unknown / removed picture ids in the finished list are ignored', async () => {
  assert.deepEqual(ids(trophies(PIC, D('gone-1', 'gone-2'))), []);
});
await test('newTrophies: only the ones crossed by this finish; finishing the same picture again wins nothing', async () => {
  assert.deepEqual(newTrophies(PIC, {}, D('p8')).map((t) => t.id), ['n1', 'grid', 'epic']);
  assert.deepEqual(newTrophies(PIC, D('p0', 'p1', 'p3', 'p4'), D('p0', 'p1', 'p3', 'p4', 'p6')).map((t) => t.id), ['n5']);
  assert.deepEqual(newTrophies(PIC, D('p0', 'p1', 'p3', 'p4'), D('p0', 'p1', 'p3', 'p4', 'p2')).map((t) => t.id), ['n5', 'cats']);
  assert.deepEqual(newTrophies(PIC, D('p0'), D('p0')), []);
});
await test('shelf order: won first, then the next goals in order; small picture sets (demo) never show unreachable trophies', async () => {
  const s = shelfOrder(trophies(PIC, D('p9'))); assert.deepEqual(s.map((t) => t.id).slice(0, 3), ['n1', 'grid', 'n5']);
  const demo = trophies(mk(4, (i) => (i > 1 ? { grid: { w: 16, h: 16 } } : {})), {});
  assert.deepEqual(demo.map((t) => t.id), ['n1', 'grid', 'cats', 'all']); assert.ok(demo.every((t) => t.need <= 4));
  assert.deepEqual(trophies([], {}), []);
});

const browser = await launch();
const VIEWPORTS0 = [['390x844', { width: 390, height: 844 }, true, 2], ['360x640', { width: 360, height: 640 }, true, 2], ['640x360', { width: 640, height: 360 }, true, 2], ['desktop', { width: 1280, height: 800 }, false, 1]];
const VIEWPORTS = process.env.VP ? VIEWPORTS0.filter((v) => v[0] === process.env.VP) : VIEWPORTS0;
const st = (page) => page.evaluate(() => { const m = window.__MC; m.flush(); const g = m.cur.game; return { filled: g.filledCount(), sel: g.selected, mode: g.mode, complete: g.complete, undo: g.canUndo() }; });
const open = (page, id) => page.evaluate((id) => { const m = window.__MC; m.store.clearProgress(id); m.store.unmarkDone(id); m.startPicture(m.pictures.find((p) => p.id === id)); }, id).then(() => page.waitForTimeout(400));
const regionXY = (page, id) => page.evaluate((id) => { const m = window.__MC, v = m.view, r = m.cur.pic.regions[id], c = v.cv.getBoundingClientRect(); return { x: c.left + v.tx + r[1] * v.s, y: c.top + v.ty + r[2] * v.s }; }, id);
const box = async (page, sel) => { const e = await page.$(sel); if (!e) return null; const b = await e.boundingBox(); return b && b.width ? b : null; };
const overlap = (a, b) => a && b && a.x < b.x + b.width - 0.5 && b.x < a.x + a.width - 0.5 && a.y < b.y + b.height - 0.5 && b.y < a.y + a.height - 0.5;
const shelf = (page) => page.evaluate(() => ({ count: document.getElementById('tCount').textContent, items: [...document.querySelectorAll('#trophyRow .trophy')].map((e) => ({ id: e.dataset.t, got: e.classList.contains('got'), text: e.textContent })) }));
// colour all but one spot through the game, then tap the last one for real (touch or mouse) -> real finish path
const finishByTap = async (page, tap, id) => {
  await open(page, id);
  const last = await page.evaluate(() => { const m = window.__MC, g = m.cur.game, R = m.cur.pic.regions, v = m.view, c = v.cv.getBoundingClientRect(); let keep = -1;
    const vis = (i) => { const x = c.left + v.tx + R[i][1] * v.s, y = c.top + v.ty + R[i][2] * v.s; return document.elementFromPoint(x, y) === v.cv; };
    const all = []; for (let k = 1; k <= m.cur.pic.palette.length; k++) all.push(...g.byColour[k]);
    keep = all.filter(vis).sort((a, b) => R[b][3] - R[a][3])[0];
    for (const i of all) { if (i === keep) continue; g.selectColour(R[i][0]); g.tapRegion(i); }
    m.view.paintAll(); m.store.saveProgress(m.cur.pic.id, g.save()); g.selectColour(R[keep][0]); m.handle({ type: 'none' }); return keep; });
  const p = await regionXY(page, last); await tap(p.x, p.y);
  await page.waitForSelector('#modal.on', { timeout: 8000 }); await page.waitForTimeout(150);
};

for (const [name, vp, touch, dsf] of VIEWPORTS) {
  console.log(`\n== trophies ${name}`);
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: dsf, hasTouch: touch, isMobile: touch });
  const page = await ctx.newPage(); const errors = [], external = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => { if (!/^(file|data|blob):/.test(r.url())) external.push(r.url()); });
  await page.goto(FILE); await page.waitForSelector('.pic');
  const tap = async (x, y) => { if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y); await page.waitForTimeout(60); };
  const press = async (sel) => { if (touch) await page.locator(sel).tap(); else await page.click(sel); await page.waitForTimeout(80); };

  await test(`${name}: empty gallery shows the trophy shelf (all still to win, 0 / N) above the friendly empty message; header + Back still work`, async () => {
    await press('#hGallery'); await page.waitForSelector('#gallery.on');
    const s = await shelf(page); const n = await page.evaluate(() => window.__MC.trophies().length);
    assert.equal(s.count, '0 / ' + n); assert.equal(s.items.length, n); assert.ok(s.items.every((t) => !t.got)); assert.ok(n >= 10, 'full game has 10+ trophies: ' + n);
    assert.match(s.items[0].text, /First picture.*0\/1/);
    assert.ok(await page.$('#gGrid .empty'), 'empty message'); const sh = await box(page, '#trophies'), hd = await box(page, '#gallery .top'), gg = await box(page, '#gGrid');
    assert.ok(sh && !overlap(sh, hd) && sh.y >= hd.y + hd.height - 1 && gg.y >= sh.y + sh.height - 1, 'shelf sits between header and gallery grid');
    assert.ok(sh.height <= vp.height * (vp.height < 520 ? 0.24 : 0.16), 'shelf is slim: ' + sh.height);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'no page overflow');
    await page.screenshot({ path: `${SHOTS}/trophies-${name}-1-empty.png` });
    await press('#gBack'); await page.waitForSelector('#home.on');
  });

  await test(`${name}: first finish (real tap, One by one) -> win card shows New sticker + New trophy, buttons + Watch intact; gallery shelf lights it`, async () => {
    assert.equal(await page.evaluate(() => window.__MC.settings.mode), 'classic', 'default mode One by one');
    await finishByTap(page, tap, 'happy-fish');
    assert.ok((await st(page)).complete);
    const t = await page.$eval('#modalCard', (e) => ({ tr: (e.querySelector('.trophy-award') || {}).textContent || '', st: (e.querySelector('.sticker-award') || {}).textContent || '', btns: [...e.querySelectorAll('[data-a]')].map((b) => b.dataset.a) }));
    assert.match(t.tr, /New trophy!.*First picture/); assert.match(t.st, /New sticker!/);
    for (const a of ['save', 'next', 'gallery', 'again', 'look', 'watch']) assert.ok(t.btns.includes(a), 'win card button ' + a);
    const c = await box(page, '#modalCard'); assert.ok(c.y >= -1 && c.y + c.height <= vp.height + 1, 'win card fits the screen');
    await page.screenshot({ path: `${SHOTS}/trophies-${name}-2-win.png` });
    await press('#modalCard [data-a="gallery"]'); await page.waitForSelector('#gallery.on');
    const s = await shelf(page); assert.deepEqual(s.items[0], Object.assign({}, s.items[0], { id: 'n1', got: true }));
    assert.match(s.count, /^1 \/ /); assert.ok(await page.$('#gGrid .pic[data-id="happy-fish"]'), 'gallery lists it');
    const t5 = s.items.find((x) => x.id === 'n5'); assert.match(t5.text, /1\/5/);
    await page.screenshot({ path: `${SHOTS}/trophies-${name}-3-shelf.png` });
  });

  await test(`${name}: gallery viewer + Colour it again still work and finishing the same picture again wins no new trophy`, async () => {
    await press('#gGrid .pic[data-id="happy-fish"]'); await page.waitForSelector('#modal.on');
    assert.ok(await page.$('#modalCard [data-a="watch"]'), 'viewer Watch'); assert.equal(await page.$('#modalCard .trophy-award'), null, 'viewer shows no award');
    await press('#modalCard [data-a="again"]'); await page.waitForSelector('#play.on'); assert.equal((await st(page)).filled, 0, 'starts fresh');
    const before = await page.evaluate(() => JSON.stringify(window.__MC.store.done()));
    const last = await page.evaluate(() => { const m = window.__MC, g = m.cur.game, R = m.cur.pic.regions; const all = []; for (let k = 1; k <= m.cur.pic.palette.length; k++) all.push(...g.byColour[k]);
      const keep = all.sort((a, b) => R[b][3] - R[a][3])[0]; for (const i of all) { if (i === keep) continue; g.selectColour(R[i][0]); g.tapRegion(i); } m.view.paintAll(); g.selectColour(R[keep][0]); m.handle({ type: 'none' }); return keep; });
    const p = await regionXY(page, last); await tap(p.x, p.y); await page.waitForSelector('#modal.on', { timeout: 8000 });
    assert.equal(await page.$('#modalCard .trophy-award'), null, 'no New trophy the second time');
    assert.match(await page.$eval('#modalCard', (e) => e.textContent), /Sticker/, 'sticker line still shown');
    assert.equal(await page.evaluate(() => Object.keys(window.__MC.store.done()).length), Object.keys(JSON.parse(before)).length, 'finished list unchanged');
    await press('#modalCard [data-a="look"]');
  });

  await test(`${name}: reopening a finished picture (restored) shows the win card without a repeat trophy; Continue / progress untouched by the shelf`, async () => {
    await page.evaluate(() => { const m = window.__MC; m.startPicture(m.pictures.find((p) => p.id === 'happy-fish')); }); await page.waitForSelector('#modal.on');
    assert.match(await page.$eval('#modalCard h2', (e) => e.textContent), /All done/); assert.equal(await page.$('#modalCard .trophy-award'), null);
    await press('#modalCard [data-a="look"]');
    await open(page, 'kitty-cat');
    const pick = await page.evaluate(() => { const m = window.__MC, g = m.cur.game, R = g.puzzle.regions, v = m.view, c = v.cv.getBoundingClientRect();
      const ids = R.map((r, i) => i).filter((i) => R[i][0] > 0).sort((a, b) => R[b][3] - R[a][3]);
      for (const i of ids) { const x = c.left + v.tx + R[i][1] * v.s, y = c.top + v.ty + R[i][2] * v.s; if (document.elementFromPoint(x, y) === v.cv) return { id: i, c: R[i][0] }; } return null; });
    await page.click(`.sw[data-c="${pick.c}"]`); assert.equal((await st(page)).filled, 0, 'picking a colour never fills');
    await page.click('.mode[data-mode="magic"]'); await page.click(`.sw[data-c="${pick.c}"]`); assert.equal((await st(page)).filled, 0, 'Magic: palette alone never fills');
    await page.click('.mode[data-mode="classic"]');
    const q = await regionXY(page, pick.id); await tap(q.x, q.y); assert.equal((await st(page)).filled, 1, 'One by one: one spot');
    await page.click('#pUndo'); assert.equal((await st(page)).filled, 0, 'undo'); await tap(q.x, q.y); assert.equal((await st(page)).filled, 1);
    await page.click('#pHome'); await page.waitForSelector('#home.on'); await page.waitForTimeout(150);
    assert.ok(await page.$('#continue .cont[data-id="kitty-cat"]'), 'Continue strip');
    const ls0 = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
    await press('#hGallery'); await page.waitForSelector('#gallery.on'); await press('#gBack'); await page.waitForSelector('#home.on');
    assert.equal(await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort())), ls0, 'opening the gallery / shelf saves nothing');
    await press('#continue .cont'); await page.waitForSelector('#play.on'); assert.equal((await st(page)).filled, 1, 'Continue restores progress');
    await page.click('.mode[data-mode="brush"]'); assert.equal(await page.evaluate(() => window.__MC.settings.brushSize), 0, 'Brush default smallest');
    await page.click('.mode[data-mode="classic"]');
    await page.evaluate(() => { const m = window.__MC; m.settings.modeChosen = false; m.settings.mode = 'classic'; m.store.saveSettings(m.settings); });
    await page.click('#pHome'); await page.waitForSelector('#home.on');
  });

  await test(`${name}: a first Epic grid finish wins First Grid + First Epic; keyboard still picks colours; no errors; no network`, async () => {
    const epic = await page.evaluate(() => window.__MC.pictures.filter((p) => p.diff === 'epic' && p.grid).sort((a, b) => a.grid.w - b.grid.w)[0].id);
    await page.evaluate(() => { const m = window.__MC; for (const p of m.pictures) if (p.grid) m.store.unmarkDone(p.id); });
    await open(page, epic);
    await page.keyboard.press('3'); assert.equal((await st(page)).sel, 3, 'key 3 picks colour 3'); assert.equal((await st(page)).filled, 0);
    await page.evaluate(() => { const m = window.__MC, g = m.cur.game, R = m.cur.pic.regions; const all = []; for (let k = 1; k <= m.cur.pic.palette.length; k++) all.push(...g.byColour[k]);
      const keep = all[0]; for (const i of all) { if (i === keep) continue; g.selectColour(R[i][0]); g.tapRegion(i); } m.view.paintAll(); g.selectColour(R[keep][0]); m.handle(g.tapRegion(keep)); });
    await page.waitForSelector('#modal.on', { timeout: 8000 });
    const tr = await page.$eval('#modalCard .trophy-award', (e) => e.textContent); assert.match(tr, /First Grid/); assert.match(tr, /First Epic/);
    await page.screenshot({ path: `${SHOTS}/trophies-${name}-4-epic.png` });
    await press('#modalCard [data-a="gallery"]'); await page.waitForSelector('#gallery.on');
    const s = await shelf(page); assert.deepEqual(s.items.filter((t) => t.got).map((t) => t.id).sort(), ['epic', 'grid', 'n1']);
    await press('#gBack'); await page.waitForSelector('#home.on');
    await page.evaluate((epic) => { const m = window.__MC; m.store.unmarkDone('happy-fish'); m.store.unmarkDone(epic); }, epic);
    assert.deepEqual(errors, []); assert.deepEqual(external, []);
  });
  await ctx.close();
}
await browser.close();
done('trophies');
