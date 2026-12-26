// The whole story from any point, played by itself: await import('/tests/play.js'); play('two')
await import('/tests/walk.js');
window.auto = window.easy = window.quick = window.after = true; window.R = [];
const r = (...a) => R.push(a.join(' ')), F = () => ug.g.flags;
const free = (ms = 90000) => till(() => ug.field?.free && !ug.fight, ms);
const until = async (flag, ms = 200000) => r(flag, await till(() => F()[flag] && ug.field.free && !ug.fight, ms), ug.g.party.map((m) => m.id).join(','), 'xp', ug.g.xp);
const to = async (x, z, near) => { const a = await walk(x, z, near); if (a !== 'there') r('walk', x, z, a); await free(); };
const chests = async () => { for (const t of ug.field.map.things.filter((t) => t.kind === 'chest')) { await to(t.x + 0.5, t.z + 0.5, 1.1); await use(t.x + 0.5, t.z + 0.5); await zz(500); await free(); r(t.id, F()[t.id] ?? '-'); } };
const drive = async (n) => { const h = ug.field.map.things.find((t) => t.kind === 'hauler'); await to(h.x + 2, h.z + 1.8, 1.8); window.auto = false; r('at', await use(h.x + 1, h.z)); await till(() => document.querySelector('.toast .menu button'), 5000); await zz(400); const b = [...document.querySelectorAll('.toast .menu button')]; r('routes', b.map((x) => x.innerText).join('/')); b.find((x) => x.innerText.includes(n))?.click(); window.auto = true; };
const on = (id) => till(() => ug.field.map.id === id, 40000).then((ok) => { r('in', id, ok); return zz(1500).then(() => free()); });
const S = {
  async title() { const b = () => [...document.querySelectorAll('.pick button')].find((x) => /NEW GAME/.test(x.innerText)); await till(b, 20000); window.auto = false; b().click(); await zz(700); [...document.querySelectorAll('.toast button')].find((x) => /AGAIN/.test(x.innerText))?.click(); await zz(1500); window.auto = true; r('new game', !document.querySelector('.title')); },
  async one() { await till(() => ug.field?.free && ug.g.map === 'halfway', 120000); await free(); r('opened', ug.g.party.map((m) => m.id)); await walk(19.5, 17.5, 0.5); await until('mayor'); await chests(); await walk(19.5, 0.5, 0.6); await on('wood'); await walk(19.5, 50.5, 0.6); await until('pip'); await chests(); await walk(17.5, 11.5, 0.6); await until('ch2'); await walk(16.5, 69.5, 0.6); await on('halfway'); },
  async two() { if (ug.field.map.id === 'halfway') { await drive('HOLDING'); await on('harbour'); } if (!F().cull) { await chests(); await walk(23.5, 6.6, 0.5); await until('cull'); await walk(46.6, 20.5, 0.6); await on('cliff'); } await chests(); await walk(18.5, 11, 0.5); await until('ch3'); },
  async three() { if (!F().junction) { await walk(17.5, 64.5, 0.6); await on('harbour'); await drive('SOMEWHERE'); await on('junction'); } if (!F().tock) { await walk(23.5, 23, 0.5); await until('tock'); } await walk(23.5, 19.6, 0.6); await on('works'); await chests(); await walk(17.5, 11, 0.5); await until('tick'); await walk(17.5, 60.5, 0.6); await on('junction'); await chests(); await to(14.5, 11, 1); r('train', await use(14.5, 9.5)); await on('back'); },
  async four() { await chests(); await until('list', 1000); if (!F().alone) { await walk(18.5, 33, 0.5); await until('alone'); } r('party', ug.g.party.map((m) => m.id)); await walk(18.5, 16.5, 0.5); await until('backlog'); await walk(18.5, 5.5, 0.6); await on('desk'); },
  async five() { await until('desk', 9000); await walk(16.5, 13.5, 0.5); await until('done', 400000); r('map', ug.field.map.id); },
};
window.play = async (...of) => { if (of[0] !== 'title') await free(); for (const k of of) { r('== ' + k); await S[k]().catch((e) => r('ERR', e.stack)); } r('END'); };
