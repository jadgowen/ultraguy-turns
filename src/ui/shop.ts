// The shop: who's selling, what there is, and what it'd do for whoever it's for. All of it before you've paid for it.
import type { Sheet } from '../art/pix';
import { icon } from '../art/icons';
import { GEAR, GEAR_IDS, HEROES, ITEMS, ITEM_IDS, SLOTS, SLOT_IDS, STAT_NAMES, type GearId, type HeroId, type ItemId, type Slot, type Stats } from '../game/data';
import { FRONT, bestow, fits, level, stats, wares, wear, type Game, type Member } from '../game/party';
import { press } from '../input';
import { blip, noise } from '../sound';
import type { Vendor } from '../story/shops';
import { key } from './keys';
import { VOICES, ask, choose, el, face, type Option } from './ui';

const SHELF: Record<Slot, string> = { hands: 'WEAPONS', body: 'ARMOUR', extra: 'KEEPSAKES' }, ONE: Record<Slot, string> = { hands: 'WEAPON', body: 'ARMOUR', extra: 'KEEPSAKE' };
const STATS: readonly (keyof Stats)[] = ['hp', 'en', 'atk', 'mag', 'def', 'spd'];
interface Good { shelf: string; item?: ItemId; gear?: GearId; name: string; price: number }

/** What's out, shelf by shelf: things for the bag, then a shelf for each place you can wear something, with everything that's for the same one of you together. */
export function goods(g: Game, ch: number): Good[] {
  const whose = (x: GearId) => g.party.findIndex((m) => m.id === GEAR[x].who), gear = wares(g, ch, GEAR_IDS).sort((a, b) => whose(a) - whose(b) || GEAR[b].ch - GEAR[a].ch);
  return [...ITEM_IDS.filter((x) => ch > 1 || g.round || (x !== 'flask' && x !== 'battery')).map((id): Good => ({ shelf: 'FOR THE BAG', item: id, name: ITEMS[id].name, price: ITEMS[id].price })),
    ...SLOT_IDS.flatMap((s) => gear.filter((x) => GEAR[x].slot === s).map((id): Good => ({ shelf: SHELF[s], gear: id, name: GEAR[id].name, price: GEAR[id].price })))];
}
/** How they are now, and how they'd be with it on instead of whatever's there. */
export function trying(g: Game, id: HeroId, x: GearId): { now: Stats; then: Stats; was?: GearId } {
  const on = g.on[id] ?? {}, slot = GEAR[x].slot;
  return { now: stats(id, level(g), g.on), then: stats(id, level(g), { ...g.on, [id]: { ...on, [slot]: x } }), was: on[slot] };
}

export async function openShop(g: Game, v: Vendor, ch: number, art: (id: string, on?: Game['on']) => Sheet): Promise<void> {
  const away = !!v.away?.(g.flags), who = v.by ? VOICES[v.by] : undefined, w = el('win shop');
  w.style.setProperty('--stripe', v.stripe); w.style.setProperty('--wall', v.wall);
  el('awning', '', w);
  const top = el('keeper', '', w), pic = el('face', '', top), words = el('', `<b>${v.name}</b><p></p>`, top), purse = el('purse', '', top), said = words.querySelector('p')!;
  if (who?.art) pic.append(who.art()); else pic.innerHTML = icon('tin');
  const list = el('shelves', '', w), side = el('trying', '', w), foot = el('foot', `<span class="hands">${key('ok')} BUY · ◀ ▶ NEXT SHELF · ${key('back')} LEAVE</span>`, w);
  const out = document.createElement('button'); out.textContent = 'LEAVE'; out.addEventListener('click', () => press('back')); foot.append(out);
  const turn = new Map<readonly string[], number>();
  const speak = (of: readonly string[], n = 0) => { const i = turn.get(of) ?? Math.floor(Math.random() * of.length); turn.set(of, i + 1); said.textContent = of[i % of.length].replace('#', `${n}`); if (who && !away) blip(who.pitch); };
  if (away && v.card) said.textContent = v.card; else speak(v.hello);
  const small = (id: HeroId, cls = ''): HTMLElement => { const d = document.createElement('i'); d.className = `mug ${cls}`; d.append(face(art(id), 's0', id === 'pip')); return d; };

  const name = (x: Good, text: string, tag: string) => { el('what', `${icon(x.item ?? GEAR[x.gear!].slot)}<div><b>${x.name}</b><small>${tag}</small></div>`, side); el('says', text, side); };
  /** Something to eat: who could do with it, and how they'd be after. */
  const bite = (x: Good) => {
    const it = ITEMS[x.item!], lv = level(g);
    name(x, it.text, `YOU’VE GOT ${g.bag[x.item!]}`);
    const l = el('who-needs', '', side);
    for (const m of g.party) {
      const s = stats(m.id, lv, g.on), en = 'en' in it, a = en ? m.en : m.hp, b = en ? s.en : s.hp, up = 'heal' in it ? it.heal : 'en' in it ? it.en : 0, then = Math.min(b, a + up), r = el('', '', l);
      r.append(small(m.id));
      el('gauge', `<span><small>${en ? 'EN' : 'HP'}</small>${a}${then > a ? ` <em>▶ ${then}</em>` : ''}<small>/${b}</small></span><i class="${en ? 'en' : ''}"><u class="more-of" style="width:${(100 * then) / b}%"></u><u style="width:${(100 * a) / b}%"></u></i>`, r);
    }
  };
  /** Something to wear: everybody who could, as they are and as they'd be. */
  const fit = (x: Good) => {
    const d = GEAR[x.gear!], on = g.party.filter((m) => fits(x.gear!, m.id));
    name(x, d.text, `${ONE[d.slot]} · ${d.who === 'any' ? 'ANYBODY' : HEROES[d.who].name}`);
    for (const m of on) {
      const { now, then, was } = trying(g, m.id, x.gear!), c = el('fitting', '', side), h = el('wearer', '', c), all = on.length === 1 ? STATS : STATS.filter((k) => now[k] !== then[k]);
      const pic = document.createElement('i'); pic.className = 'mug big whole'; pic.append(face(art(m.id, { [m.id]: { ...g.on[m.id], [d.slot]: x.gear } }), 'idle0', true)); h.append(pic);
      el('', `<b>${HEROES[m.id].name}</b>${g.party.indexOf(m) >= FRONT ? '<small>ON THE BENCH</small>' : ''}<div><small>${SLOTS[d.slot]}</small> ${was ? GEAR[was].name : 'Nothing'}</div>`, h);
      el('before', `<small></small><small>NOW</small><small></small><small>WITH IT</small>${all.map((k) => { const n = then[k] - now[k], cl = n > 0 ? 'up' : n < 0 ? 'down' : 'same'; return `<span>${STAT_NAMES[k]}</span><b>${now[k]}</b><i class="${cl}">${n > 0 ? '▲' : n < 0 ? '▼' : ''}</i><b class="${cl}">${then[k]}${n ? `<small>${n > 0 ? '+' : '−'}${Math.abs(n)}</small>` : ''}</b>`; }).join('')}`, c);
    }
  };
  const row = (x: Good): HTMLElement => {
    const r = document.createElement('span');
    r.className = 'good'; r.innerHTML = `${icon(x.item ?? GEAR[x.gear!].slot)}<span>${x.name}</span>`;
    if (x.item) { if (g.bag[x.item]) { const n = document.createElement('small'); n.textContent = `×${g.bag[x.item]}`; r.append(n); } } else for (const m of g.party.filter((p: Member) => GEAR[x.gear!].who === p.id)) r.append(small(m.id));
    return r;
  };

  for (let at = 0; ; ) {
    const all = goods(g, ch), first = all.map((x, i) => (x.shelf !== all[i - 1]?.shelf ? i : -1)).filter((i) => i >= 0), was = list.scrollTop;
    purse.innerHTML = `<small>BOLTS</small>${g.bolts}`;
    list.replaceChildren();
    const picked = choose(list, all.map((x, i): Option => ({ text: '', el: row(x), side: `${x.price}`, no: g.bolts < x.price, head: first.includes(i) ? x.shelf : undefined })), {
      at: Math.min(at, all.length - 1), look: true, keep: true,
      moved: (i) => {
        const x = all[i], can = g.bolts >= x.price;
        side.replaceChildren(); side.scrollTop = 0;
        if (x.item) bite(x); else fit(x);
        const b = document.createElement('button'); b.className = `buy ${can ? '' : 'no'}`; b.innerHTML = can ? `BUY <small>${x.price} BOLTS</small>` : `<small>${x.price - g.bolts} BOLTS SHORT</small>`; b.addEventListener('click', () => press('ok')); side.append(b);
      },
      // A shelf at a time
      other: (b, i) => { const n = first.filter((f) => f <= i).length - 1; return first[(n + (b === 'left' || b === 'less' ? -1 : 1) + first.length) % first.length]; },
      refused: (i) => speak(v.short, all[i].price - g.bolts),
    });
    if (was) { list.scrollTop = was; list.querySelector('.on')?.scrollIntoView({ block: 'nearest' }); }
    const i = await picked;
    if (i < 0) break;
    at = i;
    const x = all[i];
    g.bolts -= x.price; noise('pickup');
    if (x.item) g.bag[x.item]++;
    else {
      const id = x.gear!, slot = GEAR[id].slot, h = GEAR[id].who as HeroId, had = g.on[h]?.[slot];
      purse.innerHTML = `<small>BOLTS</small>${g.bolts}`;
      w.inert = true;
      if (!bestow(g, id) && had && (await ask(`${HEROES[h].name}’s got the ${GEAR[had].name} on.`, [{ text: 'SWAP THEM' }, { text: 'KEEP IT FOR LATER' }])) === 0) { wear(g, h, slot, id); noise('door', 1.7, 0.5); }
      w.inert = false;
    }
    speak(away ? ['(Clink.)'] : v.thanks);
  }
  w.remove();
}
