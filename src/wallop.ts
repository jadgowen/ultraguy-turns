// WALKOVERS: when it's not going to be a fight, it isn't one. Everybody just piles in. (`Battle.walkover` says when; this is what it looks like)
import * as THREE from 'three';
import type { Player, Stagehand } from './duets';
import { HEROES, type HeroId } from './game/data';

/** How it goes, and what it says while it does. */
export interface Wallop { name: string; /** People going in and out of sight, rather quickly. */ flickers?: boolean; do(h: Stagehand, us: readonly Player[], them: readonly Player[], hit: (t: Player) => void): Promise<void> }
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), R = (k = 1) => (Math.random() - 0.5) * 2 * k;
const amid = (of: readonly Player[]): THREE.Vector3 => of.reduce((v, t) => v.add(t.home), V()).multiplyScalar(1 / of.length);
const colour = (a: Player): string => HEROES[a.u.key as HeroId]?.colour ?? '#ffffff';
/** Counts up to one, over that long. */
const over = async (h: Stagehand, ms: number, f: (k: number) => void): Promise<void> => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) return; await h.sleep(12); } };
/** Up, over, away, and a little twinkle where they were. */
async function off(h: Stagehand, t: Player, way: number, wait = 0): Promise<void> {
  await h.sleep(wait);
  t.pose = 'hurt'; h.noise('whoosh', 1.3 + Math.random() * 0.3);
  const from = t.s.pos.clone(), to = from.clone().add(V(-7 * way - 1.5, 6.4 + Math.random(), -9));
  await over(h, 620, (k) => { t.s.pos.lerpVectors(from, to, k); t.s.pos.y += Math.sin(k * Math.PI) * 1.6; t.spin = k * 15; t.small = 1 - k * 0.85; });
  t.s.root.visible = false;
  h.fx.burst(to, ['#ffffff', '#fff0a0'], { n: 10, speed: 2.4, size: 0.12, g: 0 }); h.fx.flash(to, '#ffffff', 40); h.noise('perfect', 1.5 + Math.random() * 0.4, 0.5);
}
const home = (h: Stagehand, us: readonly Player[]): Promise<unknown> => Promise.all(us.map((a) => { a.s.root.visible = true; a.spin = 0; a.pose = null; return h.slide(a, a.home, 260, 0.5); }));

export const WALLOPS: readonly Wallop[] = [
  // All in, and nobody can see a thing
  { name: 'THIS WON’T TAKE A MINUTE', flickers: true, do: async (h, us, them, hit) => {
    const at = amid(them), c = [...us.map(colour), '#ffffff', '#ffe080'];
    for (const a of us) a.pose = 'attack';
    h.noise('whoosh', 0.8);
    await Promise.all(us.map((a, i) => h.slide(a, at.clone().add(V(0.9 - i * 0.5, 0, 0.5)), 240, 1.3)));
    h.shot(at, 0.72, 0.1);
    const all = [...us, ...them], from = all.map((a) => a.s.pos.clone()), sounds = ['punch', 'rpgHit', 'weakHit', 'deflect'] as const;
    for (let n = 0; n < 17; n++) {
      // Somebody's arm. Somebody's hat. A bit of a shoe
      for (const [i, a] of all.entries()) { a.s.root.visible = Math.random() < 0.55; a.s.pos.copy(at).add(V(R(1.3), Math.random() * 1.1, R(0.5))); a.spin = R(2.6); a.pose = i < us.length ? 'attack' : 'hurt'; }
      for (let k = 0; k < 13; k++) h.fx.bit(at.clone().add(V(R(1.7), 0.3 + Math.random() * 1.7, 0.7 + R(0.4))), V(R(2.6), R(1.6) + 0.8, 0), k % 4 ? ['#f4ecdc', '#d8ccb8', '#b8a890'][k % 3] : c[k % c.length], { life: 0.42, size: k % 4 ? 0.4 : 0.16, drag: 2, g: 0, glow: k % 4 ? 0.2 : 1.4 });
      if (n % 2 === 0) { h.fx.slash(at.clone().add(V(R(1.4), 1 + R(0.7), 1)), c[n % c.length], R(3), 2); h.noise(sounds[(n / 2) % 4], 0.9 + Math.random() * 0.4, 0.75); }
      h.fx.shake = 0.42;
      await h.sleep(50);
    }
    for (const [i, a] of all.entries()) { a.s.root.visible = true; a.spin = 0; if (i >= us.length) a.s.pos.copy(from[i]); }
    for (const t of them) { hit(t); h.fx.burst(h.mid(t), c, { n: 30, speed: 9 }); }
    h.noise('explode', 1.2, 0.7); h.fx.shake = 0.9; h.shot(null, 1.05);
    await Promise.all([home(h, us), ...them.map((t, i) => off(h, t, 1 - i * 0.35, i * 90))]);
  } },
  // Straight through the middle, without stopping
  { name: 'COMING THROUGH', do: async (h, us, them, hit) => {
    const row = [...them].sort((a, b) => b.home.x - a.home.x), left = Math.min(...them.map((t) => t.home.x)) - 7;
    h.shot(amid(them), 0.95, -0.12);
    for (const a of us) { a.pose = 'attack'; h.fx.ring(a.home, colour(a), 1.6); }
    h.noise('powerUp', 1.4, 0.6); await h.sleep(170); h.noise('whoosh', 0.7);
    const gone: Promise<void>[] = [], down = new Set<Player>();
    await Promise.all(us.map((a, i) => h.sleep(i * 85).then(async () => {
      const from = a.s.pos.clone(), to = V(left, 0, 11.4 + i * 0.35);
      await over(h, 520, (k) => {
        a.s.pos.lerpVectors(from, to, k); a.s.pos.y = Math.abs(Math.sin(k * 14)) * 0.22;
        h.fx.bit(a.s.pos.clone().add(V(0.4, 0.2, 0)), V(3, 0.9, 0), i % 2 ? '#e8dcc8' : colour(a), { life: 0.35, size: 0.2 });
        for (const t of row) if (!down.has(t) && a.s.pos.x < t.home.x + 0.5) { down.add(t); hit(t); h.fx.shake = 0.8; h.noise('punch', 0.9 + down.size * 0.12); h.fx.burst(h.mid(t), ['#ffffff', colour(a), '#ffe080'], { n: 34, speed: 9 }); gone.push(off(h, t, 0.4 + down.size * 0.25)); }
      });
    })));
    await Promise.all(gone);
    // And back round again, as if nothing had happened
    for (const a of us) { a.s.pos.copy(a.home).add(V(6, 0, 0)); a.pose = null; }
    h.shot(null); await home(h, us);
  } },
  // One of them goes. The others don't even look up
  { name: 'YOU GET THIS ONE', do: async (h, us, them, hit) => {
    const a = us[Math.floor(Math.random() * us.length)], row = [...them].sort((x, y) => y.home.x - x.home.x);
    for (const b of us) if (b !== a) b.pose = 'wait';
    h.shot(a.home, 0.7, 0.2); a.s.flash('#ffffff', 0.5); h.noise('move', 0.8); await h.sleep(330);
    a.pose = 'attack'; h.shot(row[0].home, 0.82, -0.15); h.noise('whoosh', 1.1);
    await h.slide(a, row[0].home.clone().add(V(1.5, 0, 0.3)), 230, 0.9);
    // Just the one tap. They do the rest themselves
    h.noise('select', 0.7); h.fx.burst(h.mid(row[0]), ['#ffffff'], { n: 6, speed: 2 }); await h.sleep(260);
    const gone = row.map(async (t, i) => {
      await h.sleep(i * 170); hit(t); h.fx.shake = 0.6 + i * 0.15; h.noise('weakHit', 0.9 + i * 0.12, 0.9); h.fx.burst(h.mid(t), ['#ffffff', colour(a), '#ffe080'], { n: 34, speed: 9 });
      if (row[i + 1]) void h.slide(t, row[i + 1].home, 130);
      await off(h, t, 0.6 + i * 0.2, 60);
    });
    await h.sleep(300); a.pose = 'win'; await Promise.all(gone); h.shot(null); await home(h, us);
  } },
];
