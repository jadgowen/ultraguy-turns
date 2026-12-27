// A whole game, squashed into something you can copy: for keeping somewhere safe, or for getting it off the computer and onto the phone.
// It goes  UGTT1.all of it.a sum to check it by  and whatever comes back in gets looked over, since anybody could have written it.
import { FOES, GEAR, HEROES, ITEM_IDS, SLOT_IDS, type FoeId, type GearId, type HeroId } from './game/data';
import { hasMap } from './game/maps';
import { mend, newGame, rest, wear, type Game } from './game/party';

const MARK = 'UGTT1';
const through = async (b: BufferSource, by: GenericTransformStream): Promise<Uint8Array> => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(by as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
const sum = (s: string): string => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

export async function pack(g: Game): Promise<string> {
  const b = await through(new TextEncoder().encode(JSON.stringify(g)), new CompressionStream('deflate-raw'));
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  const body = btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `${MARK}.${body}.${sum(body)}`;
}
/** Nothing: it isn't one, or there's a bit missing. (Spaces and new lines get in when things are sent about. They don't matter) */
export async function unpack(text: string): Promise<Game | null> {
  const [mark, body, check] = text.replace(/\s+/g, '').split('.');
  if (mark !== MARK || !body || sum(body) !== check || body.length > 400_000) return null;
  try {
    const b = Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    return proper(JSON.parse(new TextDecoder().decode(await through(b, new DecompressionStream('deflate-raw')))));
  } catch { return null; }
}

type Loose = Record<string, unknown>;
const obj = (x: unknown): Loose => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Loose) : {}), arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const num = (x: unknown, most = 1e9, or = 0): number => (typeof x === 'number' && Number.isFinite(x) ? Math.min(most, Math.max(0, x)) : or), whole = (x: unknown, most?: number): number => Math.floor(num(x, most));
const has = (o: object, k: unknown): boolean => typeof k === 'string' && Object.hasOwn(o, k);
/** Only what there really is, and only as much of it as there could be. */
export function proper(x: unknown): Game | null {
  const o = obj(x), g = newGame();
  if (o.v !== 2) return null;
  const party = arr(o.party).map(obj).filter((m, i, all) => has(HEROES, m.id) && all.findIndex((n) => n.id === m.id) === i);
  if (!party.some((m) => m.id === 'ultraguy') || !hasMap(`${o.map}`)) return null;
  g.party = party.map((m) => ({ id: m.id as HeroId, hp: whole(m.hp, 99999), en: whole(m.en, 99999) }));
  g.xp = whole(o.xp); g.bolts = whole(o.bolts); g.secs = num(o.secs); g.once = num(o.once, 100); g.made = whole(o.made, 99) || undefined; g.round = whole(o.round, 999) || undefined; g.inked = whole(o.inked, 9999) || undefined;
  for (const i of ITEM_IDS) g.bag[i] = whole(obj(o.bag)[i], 9999);
  g.gear = [...new Set(arr(o.gear).filter((k) => has(GEAR, k)))] as GearId[];
  g.on = {};
  for (const [id, by] of Object.entries(obj(o.on))) if (has(HEROES, id)) for (const slot of SLOT_IDS) { const k = obj(by)[slot]; if (g.gear.includes(k as GearId)) wear(g, id as HeroId, slot, k as GearId); }
  // (Putting things on trims you to fit. It's how you were that counts)
  g.party.forEach((m, i) => { m.hp = whole(party[i].hp, 99999); m.en = whole(party[i].en, 99999); });
  const t = obj(o.tally); g.tally = { won: whole(t.won), push: whole(t.push), dodge: whole(t.dodge) };
  if (o.odd) g.odd = Object.fromEntries(Object.entries(obj(o.odd)).filter(([k]) => /^\w{1,20}$/.test(k)).map(([k, v]) => [k, whole(v)]));
  for (const [k, v] of Object.entries(obj(o.book))) if (has(FOES, k)) g.book[k as FoeId] = { met: whole(obj(v).met), beat: whole(obj(v).beat) };
  g.notes = arr(o.notes).filter((n): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) < 1000);
  if (o.been) g.been = arr(o.been).filter((m): m is string => typeof m === 'string' && hasMap(m)); else delete g.been;
  g.flags = Object.fromEntries(Object.entries(obj(o.flags)).filter(([k, v]) => v === true && k.length < 160)) as Record<string, boolean>;
  g.map = `${o.map}`; g.x = num(o.x, 500, g.x); g.z = num(o.z, 500, g.z);
  if (o.how === 'gentle' || o.how === 'hard') g.how = o.how;
  const f = obj(o.fire); if (hasMap(`${f.map}`)) g.fire = { map: `${f.map}`, x: num(f.x, 500), z: num(f.z, 500) };
  if (g.party.every((m) => !m.hp)) rest(g);
  return mend(g);
}
