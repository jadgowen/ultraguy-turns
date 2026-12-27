// For trying it out: plays the running game through its own keys. In the console: await import("/tests/walk.js"), then walk(x, z).
// (A tab nobody's looking at only gets a go once a second. A worker's clock doesn't mind)
{
  const w = new Worker(URL.createObjectURL(new Blob(['const t = {}; onmessage = ({ data: [k, id, ms] }) => { if (k === "x") { clearInterval(t[id]); delete t[id]; } else t[id] = (k === "i" ? setInterval : setTimeout)(() => postMessage(id), ms); };']))), f = new Map(); let ids = 1e6;
  w.onmessage = ({ data: id }) => { const x = f.get(id); if (!x) return; if (!x.again) f.delete(id); x.run(); };
  const set = (k) => (run, ms = 0, ...a) => { const id = ++ids; f.set(id, { again: k === 'i', run: () => run(...a) }); w.postMessage([k, id, ms]); return id; }, off = (id) => { if (f.delete(id)) w.postMessage(['x', id]); };
  const [ct, ci] = [clearTimeout.bind(window), clearInterval.bind(window)];
  Object.assign(window, { setTimeout: set('t'), setInterval: set('i'), clearTimeout: (id) => { off(id); ct(id); }, clearInterval: (id) => { off(id); ci(id); }, requestAnimationFrame: (run) => window.setTimeout(() => run(performance.now()), 16), cancelAnimationFrame: off });
}
const K = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' }, on = new Set();
const key = (b, d) => { if (d === on.has(b)) return; d ? on.add(b) : on.delete(b); dispatchEvent(new KeyboardEvent(d ? 'keydown' : 'keyup', { code: K[b] })); };
// (Clicking away lets go of everything)
addEventListener('blur', () => on.clear());
const stop = () => ['up', 'down', 'left', 'right'].forEach((b) => key(b, false));
const zz = window.zz = (ms) => new Promise((r) => setTimeout(r, ms));
while (!window.ug || !document.querySelector('.title .pick button, .pick button') && !ug.field?.free && !ug.fight) await zz(100);
await zz(900);
/** Waits for something, for so long. */
window.till = async (f, ms = 20000) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await zz(50); return !!f(); };
window.L = []; const log = (s) => { if (L.at(-1) !== s) L.push(s); };
addEventListener('error', (e) => log('ERR ' + e.message)); addEventListener('unhandledrejection', (e) => log('REJ ' + (e.reason?.stack ?? e.reason)));
setInterval(() => window.ug && ug.tick(performance.now()), 33);
let n = 0;
// Fights: hit whatever's first, wait now and then; mend when low
setInterval(() => { if (!window.ug || window.hold) return;
  if (window.easy && ug.fight) for (const u of ug.fight.b.units) if (u.side === 'us' && u.hp > 0) { u.hp = u.maxHp; u.en = u.maxEn; }
  const f = ug.fight, t = document.querySelector('.talk'), s = document.querySelector('.spoils');
  if (t) { log(t.innerText.replace(/\s+/g, ' ').slice(0, 90)); ug.press('ok'); return; }
  if (s) { log(s.innerText.replace(/\s+/g, ' ')); ug.press('ok'); return; }
  const note = document.querySelector('.note'); if (note) { log('NOTE ' + note.innerText.replace(/\s+/g, ' ')); ug.press('ok'); return; }
  const ch = document.querySelector('.toast .menu button.on, .toast .menu button'); if (ch && !f && window.auto) { log('PICK ' + ch.innerText); ug.press('ok'); return; }
  // window.quick: fights a sixth as long. window.after: wait, wait, wait (for NEXT)
  if (window.quick && f && !f.cut) { f.cut = true; for (const u of f.b.units) if (u.side !== 'us') { u.maxHp = Math.ceil(u.maxHp / 6); u.hp = Math.min(u.hp, u.maxHp); } }
  if (f && window.after && f.b.units.some((u) => u.side !== 'us' && u.key === 'next' && u.hp <= u.maxHp / 2)) { const w = [...document.querySelectorAll('.cmd button')].find((x) => /WAIT/.test(x.innerText)); if (w) { w.click(); return; } }
  if (f && document.querySelector('.cmd')) { n++; ug.press('ok'); }
}, 150);
const route = (f, x, z, near) => {
  const m = f.map, id = (a, b) => b * m.w + a, sx = Math.floor(f.pos.x), sz = Math.floor(f.pos.z), from = new Map([[id(sx, sz), -1]]), q = [[sx, sz]];
  const blocked = (a, b) => [...(f.blocks?.values() ?? [])].some((k) => k.x === a && k.z === b) || [...f.npcs.values()].some((p) => Math.hypot(p.x - a - 0.5, p.z - b - 0.5) < (['turnstile', 'grind', 'board', 'jobsworth', 'vending', 'spiderplant', 'revolving', 'hoover'].includes(p.n.who) ? 2.8 : 1));
  while (q.length) { const [a, b] = q.shift();
    if (Math.hypot(a + 0.5 - x, b + 0.5 - z) <= near) { const out = []; let i = id(a, b); while (i !== -1) { out.unshift([(i % m.w) + 0.5, Math.floor(i / m.w) + 0.5]); i = from.get(i); } if (out.length > 1) out.shift(); return out; }
    for (const [c, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = a + c, v = b + d, t = m.at(u, v); if (!t || t.solid || m.shut?.(u + .5, v + .5, ug.g.flags) || m.barred?.(a + .5, b + .5, u + .5, v + .5, ug.g.flags) || from.has(id(u, v)) || blocked(u, v) || Math.abs(m.height(u + .5, v + .5) - m.height(a + .5, b + .5)) > 0.6) continue; from.set(id(u, v), id(a, b)); q.push([u, v]); } }
  return null; };
window.walk = async (x, z, near = 0.8) => { const map = ug.field.map.id, t0 = performance.now(); let way = null;
  while (performance.now() - t0 < 150000) { const f = ug.field;
    if (f.map.id !== map) { stop(); return 'left ' + map + ' for ' + f.map.id; }
    if (!f.free || ug.fight) { stop(); way = null; await zz(100); continue; }
    if (!way) { way = route(f, x, z, near); if (!way) { stop(); return 'NO WAY to ' + x + ',' + z; } }
    while (way.length && Math.hypot(way[0][0] - f.pos.x, way[0][1] - f.pos.z) < 0.22) way.shift();
    if (!way.length) { stop(); return 'there'; }
    const dx = way[0][0] - f.pos.x, dz = way[0][1] - f.pos.z;
    key('right', dx > 0.12); key('left', dx < -0.12); key('down', dz > 0.12); key('up', dz < -0.12);
    await zz(20); if ((performance.now() - (way.t ??= performance.now())) > 9000) way = null; }
  stop(); return 'STUCK at ' + ug.field.pos.x.toFixed(1) + ',' + ug.field.pos.z.toFixed(1); };
window.use = async (x, z) => { const f = ug.field, dx = x - f.pos.x, dz = z - f.pos.z, b = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? 'right' : 'left') : dz > 0 ? 'down' : 'up'; key(b, true); await zz(120); stop(); await zz(80); const n = f.near; ug.press('ok'); return n && (n.id ?? n.npc.id); };
