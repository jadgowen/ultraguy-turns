// The menu: the whole screen of it. Who you are, what you've got, who's wearing it, and what you're meant to be doing.
import type { Sheet } from '../art/pix';
import { icon } from '../art/icons';
import { EL_INFO, FOES, GEAR, HEROES, ITEMS, ITEM_IDS, SKILLS, SLOTS, SLOT_IDS, STAT_NAMES, gearDoes, type GearId, type HeroId, type ItemId, type SkillId, type Stats, worthOf } from '../game/data';
import { Chart } from '../art/atlas';
import { LINKS, TALL, WIDE, beenTo, heardOf, spotOf, toward, type Spot, type Way } from '../game/atlas';
import { BOOK, BOOKED } from '../game/book';
import { TROPHIES, won } from '../game/trophies';
import { getMap } from '../game/maps';
import { FRONT, MAX_LEVEL, fits, level, lineUp, duosOf, skillsOf, stats, wear, worn, xpFor, type Game, type Member } from '../game/party';
import { HOW_NAMES, tough } from '../game/tough';
import { KNACK } from '../game/timing';
import { by, catchOne, does, give as reassign, listen, usual } from '../input';
import type { Trip } from '../story/roads';
import { noise, soundOn, speak, toggleSound } from '../sound';
import { KINDS, dress, hero, wearing, type KindId } from '../art/ug';
import { rumbles, toggleRumble } from '../rumble';
import { slot } from '../save';
import { copyOut } from './backup';
import { helpName, moreHelp } from './knack';
import { flashes, gearShows, shaking, textSize, walkovers } from '../prefs';
import { BUTTONS, called, type Button } from '../pads';
import { BORDERS, PAINTS, PATTERNS, READY, USUAL, keep, kept, same, swatch, type BorderId, type Look, type Paint, type PatternId } from './look';
import { key, shown } from './keys';
import { anyKey, ask, choose, clock, el, face, nextSpeed, speedName, type Option } from './ui';

export interface About {
  /** (`on`: if they'd got that on) */
  art(id: string, on?: Game['on']): Sheet;
  place: string;
  goal: string;
  notes: readonly { name: string; text: string }[];
  /** Things you're carrying that aren't for using. */
  keys: readonly { name: string; text: string }[];
  /** What else there is to be getting on with, if anybody's asked. */
  jobs: readonly { name: string; text: string; side: string; done: boolean }[];
  /** Somewhere to act a thing out. */
  rehearse(): { el: HTMLElement; show(who: HeroId, what: SkillId | null): void; stop(): void };
  /** Whether it took. */
  save(): boolean;
  /** Everywhere you could get to from here. */
  roads(): Promise<Map<string, Trip>>;
  /** He's got something else on. */
  /** (`look`: it's him that's changed, and not just what's on him) */
  changed(look?: boolean): void;
}
/** A cup, with two handles, and a dent. */
export const CUP = '<svg viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="#74481c" d="M3 1h10v1h2v5h-2v2h-2v2H9v2h2v2H5v-2h2v-2H5V9H3V7H1V2h2z"/><path fill="#f0c050" d="M4 2h8v6h-2v2H6V8H4zM2 3h1v3H2zM13 3h1v3h-1zM6 13h4v1H6z"/><path fill="#fff0b0" d="M5 3h1v4H5zM6 13h2v1H6z"/><path fill="#b88028" d="M9 4h2v2H9z"/></svg>';
const STATS: readonly (keyof Stats)[] = ['hp', 'en', 'atk', 'mag', 'def', 'spd'];
const STAT_TEXT: Record<keyof Stats, string> = { hp: 'How much you can take', en: 'What skills run on', atk: 'How hard you hit', mag: 'Mending, and anything that glows', def: 'How much bounces off', spd: 'How soon it’s your go again' };
const HANDY: Partial<Record<HeroId, string>> = { ultraguy: 'HOLD the button, and LET GO when the ring shuts.', pip: 'Listen to its three bwees, then tap them back.', rivet: 'Three swings, quicker each time. Tap on every one.', cull: 'A frame swings across them. Tap when it’s DEAD ON.', tock: 'The ring’s late. WAIT for it, and tap when it gets there.', dash: 'Post as many as you can before the flap comes down: keep tapping.', stile: 'They come along in a line. Tap for each one with a ticket, and leave the ones without.' };
const NUMBER = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN'];
const bar = (n: number, x: number, k: string): string => `<div class="bar ${k === 'EN' ? 'en' : ''}"><span><small>${k}</small>${n}/${x}</span><i><u style="width:${(100 * n) / x}%"></u></i></div>`;

/** Hands back whether you want the title, or you're off somewhere. */
export async function openMenu(g: Game, about: About): Promise<'close' | 'title' | Trip> {
  const w = el('full'), tabs = el('win tabs', '', w), page = el('win page', '', w), info = el('win info', '', w), tip = el('win tip', '', w), lv = (): number => level(g), of = (m: Member) => stats(m.id, lv(), g.on);
  const say = (t: string) => { tip.textContent = t; }, goal = () => { tip.innerHTML = `<small>WHAT NOW</small>${about.goal}`; };
  const tell = () => { info.innerHTML = `<div><small>WHERE</small>${about.place}</div><div><small>LEVEL</small>${lv()}</div><div><small>BOLTS</small>${g.bolts}</div><div><small>TIME</small>${clock(g.secs)}</div>${g.round ? `<div><small>TIME ROUND</small>${g.round + 1}</div>` : ''}`; };
  const fresh = (cls: string, title = ''): HTMLElement => { page.replaceChildren(); page.className = `win page ${cls}`; if (title) el('title-bar', title, page); return page; };
  const pic = (id: HeroId, whole = false): HTMLCanvasElement => face(about.art(id), 's0', whole || id === 'pip');

  const card = (m: Member): HTMLElement => {
    const s = of(m), h = HEROES[m.id], c = document.createElement('div'), on = Object.values(g.on[m.id] ?? {}).map((x) => GEAR[x].name).join(' · ');
    c.className = 'card'; c.append(pic(m.id));
    const sat = g.party.indexOf(m) >= FRONT;
    if (sat) c.classList.add('sat');
    el('', `<div class="who"><b>${h.name}</b><small>${sat ? 'On the bench' : h.job}</small><em>LEVEL ${lv()}</em></div><div class="bars">${bar(m.hp, s.hp, 'HP')}${bar(m.en, s.en, 'EN')}</div><small class="on">${on || 'Nothing on'}</small>`, c);
    return c;
  };
  const party = (): void => { const p = fresh('party-page', 'THE QUEUE SO FAR'), l = el('cards', '', p); p.style.setProperty('--n', `${g.party.length}`); p.style.setProperty('--half', `${Math.ceil(g.party.length / 2)}`); for (const m of g.party) l.append(card(m)); };
  /** Which of you. (There's no asking if there's only one) */
  const who = async (title: string, at = 0, always = false): Promise<number> => {
    if (g.party.length === 1 && !always) return 0;
    return choose(el('cards pick', '', fresh('party-page', title)), g.party.map((m): Option => ({ text: '', el: card(m) })), { at, moved: (i) => say(HEROES[g.party[i].id].about) });
  };

  // Things ---------------------------------------------------------------------------------------------------------------------
  /** Three sorts: what you use up, what you wear, and what you're looking after. */
  interface Had { sort: string; icon: string; text: string; side: string; tip: string; item?: ItemId; gear?: GearId }
  // (Everybody's together, in the order you're stood in. Then what's anybody's, then what's for somebody who isn't here)
  const whose = (x: GearId): number => { const n = g.party.findIndex((m) => m.id === GEAR[x].who); return n >= 0 ? n : GEAR[x].who === 'any' ? 90 : 99; };
  const listed = (): Had[] => [
    ...ITEM_IDS.filter((i) => g.bag[i] > 0).map((i): Had => ({ sort: 'CONSUMABLES', icon: icon(i), text: ITEMS[i].name, side: `×${g.bag[i]}`, tip: ITEMS[i].text, item: i })),
    ...SLOT_IDS.flatMap((s) => g.gear.filter((x) => GEAR[x].slot === s).sort((a, b) => whose(a) - whose(b) || worthOf(GEAR[b].gives) - worthOf(GEAR[a].gives))).map((x): Had => ({ sort: 'EQUIPMENT', icon: icon(GEAR[x].slot), text: GEAR[x].name, side: worn(g, x) ? 'ON' : '', tip: `${GEAR[x].who === 'any' ? 'Anybody' : HEROES[GEAR[x].who as HeroId].name}, ${SLOTS[GEAR[x].slot].toLowerCase()}. ${GEAR[x].text} ${gearDoes(x)}.`, gear: x })),
    ...about.keys.map((k): Had => ({ sort: 'KEY ITEMS', icon: icon('key'), text: k.name, side: '', tip: k.text })),
  ];
  /** (With whoever it's on, or whoever it'd go on) */
  const thing = (x: Had): HTMLElement => {
    const r = document.createElement('span'), by = x.gear && (worn(g, x.gear) ?? (GEAR[x.gear].who as HeroId | 'any'));
    r.className = 'good'; r.innerHTML = `${x.icon}<span>${x.text}</span>`;
    if (by && by !== 'any') { const d = document.createElement('i'); d.className = 'mug'; d.append(pic(by)); r.append(d); }
    return r;
  };
  /** On it goes, on whoever it's for. */
  async function don(x: GearId): Promise<void> {
    const on = g.party.filter((m) => fits(x, m.id));
    if (!on.length) { no('Whoever that’s for isn’t here.'); await pause(); return; }
    const n = on.length > 1 ? await who(`${GEAR[x].name}: who for?`, Math.max(0, g.party.findIndex((m) => m.id === worn(g, x)))) : g.party.indexOf(on[0]);
    if (n < 0) return;
    const m = g.party[n];
    if (worn(g, x) === m.id) { no(`${HEROES[m.id].name}’s already got it on.`); await pause(); return; }
    wear(g, m.id, GEAR[x].slot, x); noise('door', 1.7, 0.5);
  }
  const itemPage = (): HTMLElement => { const p = fresh('list-page', 'THE BAG'); if (!listed().length) el('none', 'Nothing in it. Some fluff.', p); return p; };
  /** Whether there'd be any point. */
  const needs = (i: ItemId, m: Member): boolean => { const it = ITEMS[i], s = of(m); return 'heal' in it ? m.hp < s.hp : 'en' in it ? m.en < s.en : false; };
  const give = (i: ItemId, m: Member): void => { const it = ITEMS[i], s = of(m); if ('heal' in it) m.hp = Math.min(s.hp, m.hp + it.heal); if ('en' in it) m.en = Math.min(s.en, m.en + it.en); };
  const no = (t: string) => { say(t); noise('deflect', 0.8, 0.3); };
  async function items(): Promise<void> {
    for (let at = 0; ; ) {
      const l = listed(), p = itemPage();
      if (!l.length) return;
      const first = l.map((x, n) => (x.sort !== l[n - 1]?.sort ? n : -1)).filter((n) => n >= 0);
      const i = await choose(el('scroll two sorted', '', p), l.map((x, n): Option => ({ text: '', el: thing(x), side: x.side, cls: x.sort === 'KEY ITEMS' ? 'key' : '', head: first.includes(n) ? x.sort : undefined })), {
        at: Math.min(at, l.length - 1), look: true, moved: (n) => say(l[n].tip),
        // A sort at a time
        other: (b, n) => { const k = first.filter((f) => f <= n).length - 1; return first.length < 2 ? undefined : first[(k + (b === 'left' || b === 'less' ? -1 : 1) + first.length) % first.length]; },
      });
      if (i < 0) return;
      at = i;
      const id = l[i].item, x = l[i].gear;
      if (x) { await don(x); continue; }
      if (!id) continue;
      if (ITEMS[id].aim === 'fallen') { no('Everybody’s up already.'); await pause(); continue; }
      if (ITEMS[id].aim === 'allies') { if (!g.party.some((m) => needs(id, m))) { no('Everybody’s fine as they are.'); await pause(); continue; } g.bag[id]--; for (const m of g.party) give(id, m); noise('checkpoint'); continue; }
      for (let to = 0; g.bag[id] > 0; ) {
        to = await who(`${ITEMS[id].name} ×${g.bag[id]}: who for?`, to, true);
        if (to < 0) break;
        if (!needs(id, g.party[to])) { no('Full up already.'); await pause(); continue; }
        g.bag[id]--; give(id, g.party[to]); noise('checkpoint');
      }
    }
  }
  const pause = () => new Promise<void>((r) => setTimeout(r, 750));

  // What you can do ---------------------------------------------------------------------------------------------------------------
  /** Everything there is to know about it, a line each. */
  const facts = (m: Member, id: SkillId): string => {
    const s = SKILLS[id], pal = s.duo?.find((x) => x !== m.id), st = of(m), them = s.aim === 'foe' || s.aim === 'foes', n = (x: number) => ['', 'ONE', 'TWO', 'THREE'][x] ?? `${x}`, all: [string, string][] = [];
    all.push(['WHO', { foe: 'One of them', foes: 'All of them', ally: 'One of you', allies: 'All of you', party: 'All of you, up or down', self: 'Just them', fallen: 'Somebody who’s down' }[s.aim]]);
    if (pal) all.unshift(['WITH', HEROES[pal].name]);
    if (s.power) all.push(['HOW HARD', pal ? `The both of you ×${s.power}` : `${STAT_NAMES[s.by ?? 'atk']} ×${s.power}`]);
    if (s.el) all.push(['KIND', `<i style="color:${EL_INFO[s.el].colour}">${EL_INFO[s.el].name}</i>`]);
    if (s.heal) all.push(['MENDS', `${pal ? 'A good bit' : `About ${Math.round(st.mag * s.heal)}`}${s.revive ? ', and gets them up' : ''}`]);
    if (s.weight && Math.abs(s.weight - 1) > 0.09) all.push(['AFTER IT', s.weight < 1 ? '<em>Next go’s sooner</em>' : '<u>Next go’s later</u>']);
    const also = [s.shove && `Shoves ${them && s.aim === 'foes' ? 'them all' : 'it'} back in the queue`, s.scan && 'Finds every weak spot', s.expose && `It takes half as much again, for ${n(s.expose)} turns`, s.barrier && `The next ${n(s.barrier)} hits are halved`, s.hurry && 'They go next', s.gives && `A GO in hand${s.aim === 'allies' ? ' each' : ''}`, s.turret && 'It fires after each go. THREE at most'].filter(Boolean);
    if (also.length) all.push(['AND', also.join('. ')]);
    return `<div class="facts">${all.map(([k, v]) => `<small>${k}</small><span>${v}</span>`).join('')}</div>${pal || (s.power && KNACK.includes(m.id)) ? `<div class="about"><small>THE KNACK</small>${pal ? 'A ring round each of you, and then one for the pair of you. Tap on every one.' : HANDY[m.id]}</div>` : ''}`;
  };
  const sort = (id: SkillId): string => { const s = SKILLS[id], [c, t] = s.heal ? ['#8affa0', '✚'] : s.power ? [s.el ? EL_INFO[s.el].colour : '#ffffff', '◆'] : ['#8ad8ff', '★']; return `<i class="sort" style="color:${c}">${t}</i>`; };
  async function skills(): Promise<void> {
    let shown: ReturnType<About['rehearse']> | null = null;
    try {
      for (let n = 0; ; ) {
        n = await who('Whose?', Math.max(0, n));
        if (n < 0) return;
        for (let at = 0; ; ) {
          const m = g.party[n], h = HEROES[m.id], duos = duosOf(g.party.map((x) => x.id), lv()).filter((s) => SKILLS[s].duo!.includes(m.id)), ids = [h.fight, ...skillsOf(m.id, lv()), ...duos], later = h.learns.filter(([l]) => l > lv()), p = fresh('skill-page'), can = (id: SkillId) => { const s = SKILLS[id]; return !!s.heal && !s.revive && !s.duo && (s.aim === 'ally' || s.aim === 'allies'); };
          let turn = 0;
          p.append(head(m, g.party.length > 1));
          const list = el('scroll', '', p), side = el('col', '', p), show = (shown ??= about.rehearse()), said = el('said', '');
          side.append(show.el, said);
          const row = (icon: string, text: string): HTMLElement => { const r = document.createElement('span'); r.className = 'good'; r.innerHTML = `${icon}<span>${text}</span>`; return r; };
          const i = await choose(list, [...ids.map((id): Option => ({ text: '', el: row(sort(id), id === h.fight ? 'FIGHT' : SKILLS[id].name), side: `${can(id) ? 'USE · ' : ''}${SKILLS[id].cost ? `${SKILLS[id].cost} EN${SKILLS[id].duo ? ' EACH' : ''}` : 'FREE'}`, ...(id === duos[0] && { head: 'TOGETHER' }) })), ...later.map(([l]): Option => ({ text: '', el: row('<i class="sort">?</i>', '...'), side: `LEVEL ${l}`, cls: 'unmet' }))], {
            at: Math.min(at, ids.length + later.length - 1), look: true,
            moved: (k) => {
              const id = ids[k];
              show.show(m.id, id ?? null);
              said.innerHTML = id ? `<b>${id === h.fight ? 'FIGHT' : SKILLS[id].name}</b>${facts(m, id)}` : `<b>NOT YET</b><div class="about">${h.name} gets the hang of this one at LEVEL ${later[k - ids.length][0]}.</div>`;
              side.scrollTop = 0;
              say(id ? SKILLS[id].text : 'It’ll come.');
            },
            other: (b) => { turn = b === 'left' || b === 'less' ? -1 : 1; return g.party.length > 1; },
          });
          if (turn) { n = (n + turn + g.party.length) % g.party.length; at = 0; noise('move'); continue; }
          if (i < 0) break;
          at = i;
          if (!ids[i]) { no('Not yet.'); await pause(); continue; }
          const s = SKILLS[ids[i]], much = Math.round(of(m).mag * (s.heal ?? 0));
          if (!can(ids[i])) { no('That’s one for a fight.'); await pause(); continue; }
          if (m.en < s.cost) { no('Not enough EN for it.'); await pause(); continue; }
          const to = s.aim === 'allies' ? g.party : [g.party[await who(`${s.name}: who for?`, 0, true)]].filter(Boolean);
          if (!to.length) continue;
          if (!to.some((x) => x.hp < of(x).hp)) { no('Nobody needs it.'); await pause(); continue; }
          m.en -= s.cost; for (const x of to) x.hp = Math.min(of(x).hp, x.hp + much); noise('checkpoint');
        }
        if (g.party.length === 1) return;
      }
    } finally { shown?.stop(); }
  }
  /** Who it's about, along the top, with a way round to the next one. */
  const head = (m: Member, turns: boolean, turn?: (d: number) => void): HTMLElement => {
    const s = of(m), h = document.createElement('div');
    h.className = 'head'; h.append(pic(m.id));
    el('', `<div class="who"><b>${HEROES[m.id].name}</b><small>${HEROES[m.id].job}</small><em>LEVEL ${lv()}</em></div><div class="bars">${bar(m.hp, s.hp, 'HP')}${bar(m.en, s.en, 'EN')}</div>`, h);
    if (turns) { const t = el('turns', turn ? '' : '◀ ▶', h); if (turn) for (const [d, a] of [[-1, '◀'], [1, '▶']] as const) { const b = document.createElement('button'); b.textContent = a; b.setAttribute('aria-label', d < 0 ? 'The one before' : 'The next one'); b.addEventListener('click', () => turn(d)); t.append(b); } }
    return h;
  };

  // What you've got on ----------------------------------------------------------------------------------------------------------------
  const table = (m: Member, then?: Stats): string => { const s = of(m); return `<div class="stats">${STATS.map((k) => { const d = (then?.[k] ?? s[k]) - s[k]; return `<span>${STAT_NAMES[k]}</span><b>${s[k]}</b><i class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d ? `${d > 0 ? '▲' : '▼'} ${s[k] + d}` : ''}</i>`; }).join('')}</div>`; };
  async function equip(): Promise<void> {
    for (let n = 0; ; ) {
      n = await who('Who’s getting changed?', Math.max(0, n));
      if (n < 0) return;
      for (let at = 0; ; ) {
        const m = g.party[n], p = fresh('equip-page'), on = g.on[m.id] ?? {};
        let turn = 0;
        p.append(head(m, g.party.length > 1));
        const left = el('col', '', p), right = el('col', '', p);
        /** How they'd look in it, and what it'd do for them. */
        const trying = (o: typeof on): void => { right.innerHTML = table(m, stats(m.id, lv(), { [m.id]: o })); const f = document.createElement('div'); f.className = 'figure'; f.append(face(about.art(m.id, { [m.id]: o }), 'idle0', true)); right.prepend(f); };
        trying(on);
        const i = await choose(left, SLOT_IDS.map((k) => { const o = document.createElement('span'); o.className = 'slot'; o.innerHTML = `<small>${SLOTS[k]}</small>${on[k] ? GEAR[on[k]!].name : '...'}`; return { text: '', el: o }; }), { at, moved: (k) => { const x = on[SLOT_IDS[k]]; say(x ? `${GEAR[x].text} ${gearDoes(x)}.` : 'Nothing there.'); }, other: (b) => { turn = b === 'left' || b === 'less' ? -1 : 1; return g.party.length > 1; } });
        if (turn) { n = (n + turn + g.party.length) % g.party.length; noise('move'); continue; }
        if (i < 0) break;
        at = i;
        const slot = SLOT_IDS[i], have = g.gear.filter((x) => GEAR[x].slot === slot && fits(x, m.id)).sort((a, b) => worthOf(GEAR[b].gives) - worthOf(GEAR[a].gives));
        if (!have.length) { no('Nothing to go there. Yet.'); await pause(); continue; }
        const list: (GearId | undefined)[] = [...have, undefined];
        el('title-bar', SLOTS[slot], left);
        const j = await choose(el('scroll', '', left), list.map((x) => { const by = x && worn(g, x); return { text: x ? GEAR[x].name : 'TAKE IT OFF', side: by === m.id ? 'ON' : by ? `${HEROES[by].name} has it` : '' }; }), {
          at: Math.max(0, list.indexOf(on[slot])), moved: (k) => { const x = list[k]; trying({ ...on, [slot]: x }); say(x ? `${GEAR[x].text} ${gearDoes(x)}.` : 'Goes without.'); },
        });
        if (j < 0) continue;
        wear(g, m.id, slot, list[j]); noise('door', 1.7, 0.5);
      }
      if (g.party.length === 1) return;
    }
  }

  // All about somebody -------------------------------------------------------------------------------------------------------------------
  async function status(): Promise<void> {
    for (let n = 0; ; ) {
      n = await who('Who?', Math.max(0, n));
      if (n < 0) return;
      await new Promise<void>((done) => {
        const turn = (d: number) => { n = (n + d + g.party.length) % g.party.length; noise('move'); show(); }, end = () => { off(); noise('undo'); done(); };
        const show = () => {
          const m = g.party[n], h = HEROES[m.id], p = fresh('status-page'), a = xpFor(lv()), b = xpFor(lv() + 1), s = of(m), plain = stats(m.id, lv());
          p.append(head(m, g.party.length > 1, turn));
          const l = el('col', '', p), r = el('col', '', p), f = el('figure', '', l);
          f.append(pic(m.id, true)); f.style.setProperty('--c', h.colour);
          el('about', h.about, l);
          if (lv() >= MAX_LEVEL) el('next', '<small>THAT’S ALL THE LEVELS THERE ARE</small>', l); else el('next', `<small>TO LEVEL ${lv() + 1}</small><i><u style="width:${Math.min(100, (100 * (g.xp - a)) / (b - a))}%"></u></i><small>${Math.max(0, b - g.xp)} MORE</small>`, l);
          if (KNACK.includes(m.id)) el('about', `<small>THE KNACK</small>${HANDY[m.id]}`, l);
          el('stats full-stats', STATS.map((k) => `<span>${STAT_NAMES[k]}<small>${STAT_TEXT[k]}</small></span><b>${s[k]}</b><i class="up">${s[k] > plain[k] ? `+${s[k] - plain[k]}` : ''}</i>`).join(''), r);
          el('worn', SLOT_IDS.map((k) => `<div><small>${SLOTS[k]}</small>${g.on[m.id]?.[k] ? GEAR[g.on[m.id]![k]!].name : '...'}</div>`).join(''), r);
          el('can', `<small>CAN DO</small>${[h.fight, ...skillsOf(m.id, lv())].map((x) => (x === h.fight ? SKILLS[x].text : SKILLS[x].name)).join(' · ')}`, r);
          say(`Between you: ${g.tally.won} ${g.tally.won === 1 ? 'fight' : 'fights'} won, PUSHED IN ${g.tally.push}, dodged ${g.tally.dodge}. ${Object.keys(FOES).filter((k) => FOES[k as 'bud'].weak.some((x) => g.flags[`weak:${k}:${x}`])).length} kinds of things worked out.`);
        };
        const off = listen((b) => {
          // More of it than there's room for: up and down is for reading, then
          const long = b === 'up' || b === 'down' ? [...document.querySelectorAll<HTMLElement>('.status-page, .status-page .col')].filter((x) => x.scrollHeight > x.clientHeight + 6 && getComputedStyle(x).overflowY === 'auto') : [];
          if (long.length) { for (const x of long) x.scrollBy({ top: b === 'up' ? -60 : 60 }); return; }
          if (b === 'left' || b === 'less' || b === 'up') turn(-1); else if (b === 'right' || b === 'more' || b === 'down') turn(1); else end(); });
        show();
      });
      if (g.party.length === 1) return;
    }
  }

  // Who's in it ------------------------------------------------------------------------------------------------------------------------------
  async function line(): Promise<void> {
    for (let at = 1; ; ) {
      const a = await who('WHO’S IN IT? (THE FIRST FOUR)', at);
      if (a < 0) return;
      at = a;
      if (g.party[a].id === 'ultraguy') { no('He’s always in it. Nobody’s ever thought to ask.'); await pause(); continue; }
      const b = await who(`${HEROES[g.party[a].id].name} CHANGES PLACES WITH...`, a);
      if (b < 0 || a === b) continue;
      if (!lineUp(g, a, b)) { no('He’s always in it. Nobody’s ever thought to ask.'); await pause(); continue; }
      at = b; noise('door', 1.7, 0.5);
    }
  }
  /** Everything that's wanted a go. */
  const title = (c: { ch: number; name: string }): string => (c.ch > 9 ? c.name : `CHAPTER ${NUMBER[c.ch]}`);
  async function book(): Promise<void> {
    const met = BOOKED.filter((k) => g.book[k]).length, p = fresh('book-page', `BESTIARY <small>${met} OF ${BOOKED.length}</small>`), l = el('scroll', '', p), side = el('col', '', p);
    const all = BOOK.filter((c) => c.of.some(([k]) => g.book[k])).flatMap((c) => c.of.map(([k, text]) => ({ k, text, c })));
    if (!all.length) { el('none', 'Nothing’s wanted a go yet. Give it a minute.', l); say('It fills itself in, as you go.'); await pause(); return; }
    await choose(l, all.map((x) => ({ text: g.book[x.k] ? FOES[x.k].name : '...', side: x.c.ch > 9 ? '+' : `${x.c.ch}`, cls: g.book[x.k] ? (FOES[x.k].boss ? 'key' : '') : 'unmet' })), { moved: (i) => {
      const { k, text, c } = all[i], b = g.book[k], d = tough(g, k);
      side.replaceChildren();
      const f = el('figure', '', side); f.style.setProperty('--c', d.boss ? '#8a3a50' : '#4a5aa0');
      const cv = face(about.art(k), 'idle0', true); if (!b) cv.classList.add('dark'); f.append(cv);
      if (!b) { el('about', `<small>${title(c)}</small>You’ve not met. It’s about, though.`, side); say(c.name); return; }
      const weak = d.weak.filter((w) => g.flags[`weak:${k}:${w}`]);
      el('about', text, side);
      el('stats', `<span>LIFE</span><b>${d.stats.hp}</b><i></i><span>GRIP</span><b>${'◆'.repeat(d.grip)}</b><i></i><span>SEEN OFF</span><b>${b.beat}</b><i></i>`, side);
      el('about', `<small>WEAK TO</small>${[...weak.map((w) => `<span style="color:${EL_INFO[w].colour}">${EL_INFO[w].name}</span>`), ...d.weak.slice(weak.length).map(() => '?')].join(' · ')}`, side);
      el('about', `<small>WHAT IT DOES</small>${[...new Set([...d.moves, ...(d.later ?? [])].map(([m]) => SKILLS[m].name))].join(' · ')}`, side);
      say(c.ch > 9 ? c.name : `${title(c)}: ${c.name}`);
    } });
  }

  // What you've got to show for it ----------------------------------------------------------------------------------------------
  async function trophies(): Promise<void> {
    const got = TROPHIES.filter((t) => won(g, t.id)).length, p = fresh('list-page trophies', `TROPHIES <small>${got} OF ${TROPHIES.length}</small>`), l = el('scroll', '', p), at = new Date();
    // (What you've got goes at the front of the shelf)
    const all = [...TROPHIES].sort((a, b) => +won(g, b.id) - +won(g, a.id));
    await choose(l, all.map((t): Option => { const has = won(g, t.id), [n, of] = t.far(g, at), e = document.createElement('span'); e.className = has ? 'cup' : 'cup not'; e.innerHTML = `${CUP}<span>${t.name}</span>${!has && of > 1 ? `<i>${Math.min(n, of)}/${of}</i>` : ''}`; return { text: '', el: e, cls: has ? '' : 'unmet' }; }), { look: true, moved: (i) => say(won(g, all[i].id) ? all[i].text : all[i].hint) });
  }

  // Where you've been ----------------------------------------------------------------------------------------------------------
  const BY_WAY: Record<Way, string> = { path: '', hauler: ' (in the HAULER)', train: ' (on the 5:04)', post: ' (by post)', lift: ' (in the lift)' };
  async function map(): Promise<Trip | void> {
    const been = beenTo(g), heard = heardOf(been), all = [...been, ...heard], here = spotOf(g.map) ?? been[0], done = Math.min(g.inked ?? 0, been.length), chart = new Chart(been.slice(0, done), been.slice(done), heard), roads = await about.roads();
    const p = fresh('map-page', `THE MAP <small>${been.length === 1 ? 'ONE PLACE' : `${NUMBER[been.length] ?? been.length} PLACES`}, SO FAR</small>`), view = el('chart', '', p), sheet = el('sheet', '', view), what = el('where', '', p);
    const you = el('you', '', sheet), ring = el('ringed', '', sheet);
    sheet.prepend(chart.canvas); you.append(face(about.art(g.party[0].id), 's0', true));
    let at = Math.max(0, all.indexOf(here)), k = 1, x0 = 0, y0 = 0;
    const put = (x: number, y: number): void => { const { clientWidth: W, clientHeight: H } = view, hold = (v: number, room: number, size: number) => (size <= room ? (room - size) / 2 : Math.min(0, Math.max(room - size, v))); x0 = hold(x, W, WIDE * k); y0 = hold(y, H, TALL * k); sheet.style.transform = `translate(${x0}px, ${y0}px)`; };
    const size = (): void => { const { clientWidth: W, clientHeight: H } = view; k = Math.max(1.6, Math.min(W / WIDE, H / TALL)); sheet.style.setProperty('--k', `${k}px`); go(); };
    const go = (): void => { const s = all[at]; put(view.clientWidth / 2 - s.x * k, view.clientHeight / 2 - s.y * k); };
    const spot = (e: HTMLElement, s: Spot): void => { e.style.setProperty('--x', `${s.x}`); e.style.setProperty('--y', `${s.y}`); };
    const show = (): void => {
      const s = all[at], known = been.includes(s), next = LINKS.flatMap(([a, b, by]): [string, Way][] => (a === s.id ? [[b, by]] : b === s.id ? [[a, by]] : [])).flatMap(([id, by]) => { const o = been.find((q) => q.id === id); return o ? [`${o.name}${BY_WAY[by]}`] : []; }), rooms = (s.in ?? []).filter((r) => g.been?.includes(r)).map((r) => getMap(r).name);
      spot(ring, s); go();
      what.innerHTML = known ? `<div><b>${s.name}</b><small>${s === here ? 'YOU’RE HERE' : roads.has(s.id) ? (by() === 'touch' ? 'TAP IT AGAIN TO GO' : `${key('ok')} GO THERE`) : `CHAPTER ${NUMBER[s.ch]}`}</small></div>${next.length ? `<p><small>NEXT DOOR</small>${next.join(' · ')}</p>` : ''}${rooms.length ? `<p><small>INSIDE</small>${rooms.join(' · ')}</p>` : ''}` : `<div><b>...</b><small>NOT YET</small></div><p><small>FROM</small>${next.join(' · ')}</p>`;
      say(known ? s.text : 'There’s a way there. Nobody’s been down it to see.');
    };
    spot(you, here); size(); show();
    const seen = new ResizeObserver(size); seen.observe(view);
    // Whatever's new gets drawn in while you watch
    if (done < been.length) {
      noise('whoosh', 0.7, 0.6);
      const t0 = performance.now(), ms = 1500, step = (): void => { if (!view.isConnected) return; const q = Math.min(1, (performance.now() - t0) / ms); chart.draw(q); if (q < 1) requestAnimationFrame(step); else noise('checkpoint', 1.1, 0.5); };
      requestAnimationFrame(step);
      g.inked = been.length;
    }
    const to = (i: number): void => { if (i < 0 || i === at) return; at = i; noise('move', 1, 0.8); show(); };
    const trip = await new Promise<Trip | void>((over) => {
      let asking = false;
      const set = async (): Promise<void> => {
        const s = all[at], t = roads.get(s.id);
        if (asking) return;
        if (!t || s === here) { if (s !== here) { noise('deflect', 0.8, 0.4); say(been.includes(s) ? 'There’s no getting there from here. Not just now.' : 'Nobody’s been there yet. You’ll have to walk it, the first time.'); } return; }
        asking = true;
        const i = await ask(`Off to ${s.name}?`, [{ text: 'OFF WE GO' }, { text: 'NOT JUST YET' }], true, 0, 'over');
        asking = false;
        if (i === 0) { off(); over(t); }
      };
      const off = listen((b) => {
        if (b === 'back' || b === 'menu') { off(); noise('undo'); over(); }
        else if (b === 'ok') void set();
        else if (b === 'less' || b === 'more') to((at + (b === 'more' ? 1 : all.length - 1)) % all.length);
        else {
          const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[b as 'left'] ?? [0, 0], s = all[at];
          to(all.indexOf(toward(all, s, dx, dy)!));
        }
      });
      let from: [number, number, number, number] | null = null, dragged = false;
      view.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY, x0, y0]; dragged = false; view.setPointerCapture(e.pointerId); });
      view.addEventListener('pointermove', (e) => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; if (dragged || Math.hypot(x, y) > 7) { dragged = true; put(from[2] + x, from[3] + y); } });
      view.addEventListener('pointerup', (e) => {
        if (from && !dragged) { const r = view.getBoundingClientRect(), x = (e.clientX - r.left - x0) / k, y = (e.clientY - r.top - y0) / k; let best = 20, hit = -1; all.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - 4 - y); if (d < best) { best = d; hit = i; } }); if (hit === at && been.includes(all[at]) && all[at] !== here) void set(); else to(hit); }
        from = null;
      });
      view.addEventListener('pointercancel', () => { from = null; });
    });
    seen.disconnect();
    return trip;
  }

  /** Nobody's in a hurry for any of it. */
  async function odd(): Promise<void> {
    const p = fresh('notes-page', `ODD JOBS <small>${about.jobs.filter((j) => j.done).length} DONE</small>`), l = el('scroll', '', p);
    let shown: HTMLElement | null = null;
    await choose(l, about.jobs.map((j) => ({ text: j.name, side: j.done ? '✓' : j.side, cls: j.done ? 'key' : '' })), { moved: (i) => { shown?.remove(); shown = el('paper', `<b>${about.jobs[i].name}</b>${about.jobs[i].text}`); p.append(shown); say('They’ll keep. It’ll all still go on without them.'); }, other: () => false });
  }

  // Reading matter, and how you like it ------------------------------------------------------------------------------------------------------
  const paper = (n: number): HTMLElement => el('paper', `<b>${about.notes[n].name}</b>${about.notes[n].text}`);
  async function notes(): Promise<void> {
    const p = fresh('notes-page', 'BITS OF PAPER'), l = el('scroll', '', p);
    let shown: HTMLElement | null = null;
    await choose(l, about.notes.map((x) => ({ text: x.name })), { moved: (i) => { shown?.remove(); shown = paper(i); p.append(shown); say('Somebody screwed it up, and somebody smoothed it out again.'); }, other: () => false });
  }
  // The windows, and what they look like -----------------------------------------------------------------------------------------
  const CORNERS = ['TOP LEFT', 'TOP RIGHT', 'BOTTOM LEFT', 'BOTTOM RIGHT'] as const;
  const span = (html: string): HTMLElement => { const r = document.createElement('span'); r.className = 'pick'; r.innerHTML = html; return r; };
  /** Somebody saying something, to see what it's like when they do; and the corners, to prod. */
  const sample = (p: HTMLElement, l: Look, on: number, prod?: (i: number) => void): void => {
    const side = el('col', '', p), s = el('win sample', '<div class="face"></div><div><b>ULTRAGUY</b><p>...</p><p><small>(He likes it.)</small></p></div>', side);
    s.firstElementChild!.append(pic('ultraguy'));
    const c = el('corners', '', side);
    l.corners.forEach((q, i) => { const b = document.createElement('button'); b.tabIndex = -1; b.textContent = CORNERS[i]; b.style.background = swatch(q); b.classList.toggle('on', i === on || on === 4); if (prod) b.addEventListener('click', () => prod(i)); c.append(b); });
  };
  async function windows(): Promise<void> {
    const next = <T,>(of: readonly T[], x: T, by: number): T => of[(of.indexOf(x) + by + of.length) % of.length], pats = Object.keys(PATTERNS) as PatternId[], edges = Object.keys(BORDERS) as BorderId[];
    const text = ['Some we did earlier.', 'What’s on them, if you look closely.', 'What goes round the outside.', 'What colour that is.', ...CORNERS.map(() => 'A colour in each corner, and they run into each other.'), 'The same all over.', 'Back to the blue one. You know where you are with the blue one.'];
    for (let at = 0; ; ) {
      const l = kept(), n = READY.findIndex(([, x]) => same(x, l)), p = fresh('look-page', 'WINDOWS');
      let by = 1;
      const list = el('scroll', '', p), chip = (name: string, q: Paint, dimmed = true) => span(`${name}<i style="background:${swatch(q, dimmed)}"></i>`), pick = (name: string, v: string) => span(`${name}<small>${v}</small>`);
      const rows = [pick('READY-MADE', READY[n]?.[0] ?? 'YOUR OWN'), pick('PATTERN', PATTERNS[l.pattern].name), pick('BORDER', BORDERS[l.border].name), chip('BORDER COLOUR', l.edge, false), ...l.corners.map((q, i) => chip(CORNERS[i], q)), span('ALL FOUR CORNERS'), span('PUT IT BACK')];
      sample(p, l, -1, (k) => list.querySelectorAll('button')[4 + k].click());
      const i = await choose(list, rows.map((r): Option => ({ text: '', el: r })), { at, moved: (k) => say(text[k]), other: (b, k) => { by = b === 'left' || b === 'less' ? -1 : 1; return k < 3; } });
      if (i < 0) return;
      at = i;
      if (i === 0) keep(READY[n < 0 ? (by > 0 ? 0 : READY.length - 1) : (n + by + READY.length) % READY.length][1]);
      else if (i === 1) keep({ ...l, pattern: next(pats, l.pattern, by) });
      else if (i === 2) keep({ ...l, border: next(edges, l.border, by) });
      else if (i === 9) keep(USUAL);
      else await mixing(i === 3 ? 'BORDER COLOUR' : i === 8 ? 'ALL FOUR CORNERS' : CORNERS[i - 4], i === 3 ? -1 : i - 4);
      if (i < 3) noise('move');
    }
  }
  /** Red, green and blue, till it's right. `which`: the corner, 4 for the lot, -1 for the edge. */
  async function mixing(name: string, which: number): Promise<void> {
    for (let at = 0; ; ) {
      const l = kept(), was = which < 0 ? l.edge : l.corners[which % 4], p = fresh('look-page', name), list = el('scroll', '', p);
      let now = was;
      const tin = (): number => PAINTS.findIndex(([, q]) => q.join() === now.join());
      const bars = ['RED', 'GREEN', 'BLUE'].map((k, i) => span(`${k}<span class="slide" style="--k:${['#ff6a5a', '#6ae070', '#6a9aff'][i]}"><u></u></span><em></em>`)), mixed = span('READY-MIXED<small></small>');
      const show = (): void => {
        bars.forEach((r, i) => { r.querySelector('u')!.style.width = `${(now[i] / 31) * 100}%`; r.querySelector('em')!.textContent = `${now[i]}`; });
        mixed.querySelector('small')!.textContent = PAINTS[tin()]?.[0] ?? 'YOUR OWN';
        p.querySelector('.col')?.remove();
        sample(p, kept(), which);
      };
      const put = (q: Paint): void => { if (q.join() === now.join()) return; now = q; const k = kept(); keep(which < 0 ? { ...k, edge: q } : { ...k, corners: k.corners.map((c, i) => (which === 4 || i === which ? q : c)) as unknown as Look['corners'] }); show(); };
      bars.forEach((r, i) => {
        const s = r.querySelector<HTMLElement>('.slide')!, to = (e: PointerEvent) => { const b = s.getBoundingClientRect(), v = Math.round(Math.min(1, Math.max(0, (e.clientX - b.left) / b.width)) * 31); put(now.map((x, k) => (k === i ? v : x)) as unknown as Paint); };
        s.addEventListener('pointerdown', (e) => { s.setPointerCapture(e.pointerId); to(e); });
        s.addEventListener('pointermove', (e) => { if (s.hasPointerCapture(e.pointerId)) to(e); });
        s.addEventListener('click', (e) => e.stopPropagation());
      });
      show();
      const step = (b: string, k: number): void => {
        const by = b === 'left' || b === 'less' ? -1 : 1;
        if (k < 3) put(now.map((x, j) => (j === k ? Math.min(31, Math.max(0, x + by * (b === 'less' || b === 'more' ? 4 : 1))) : x)) as unknown as Paint);
        else if (k === 3) { const n = tin(); put(PAINTS[n < 0 ? (by > 0 ? 0 : PAINTS.length - 1) : (n + by + PAINTS.length) % PAINTS.length][1]); }
        if (k < 4) noise('move', 1.2, 0.5);
      };
      const i = await choose(list, [...bars, mixed, span('THAT’LL DO')].map((r): Option => ({ text: '', el: r })), { at, moved: (k) => say(k < 3 ? (which < 0 ? 'Left for less of it, right for more, or drag it.' : 'Left for less, right for more, or drag it. Too bright to read by, and it turns itself down.') : k === 3 ? 'Out of a tin.' : 'Lovely.'), other: step });
      if (i < 0 || i === 4) return;
      if (i === 3) step('right', 3);
      at = i === 3 ? 3 : i + 1;
    }
  }
  // Which of him it is --------------------------------------------------------------------------------------------------------
  const HIM: Record<KindId, readonly [name: string, text: string]> = { classic: ['CLASSIC', 'Him as he’s always been.'], helmet: ['BIG HELMET', 'Rounder, and shorter, and nearly all visor.'], traveller: ['TRAVELLER', 'A blue cloak, and a bedroll. He’s come a long way round.'], knight: ['KNIGHT', 'Long legs, shoulder pads, and a plume. He found it. He likes it.'] };
  async function him(): Promise<void> {
    const ids = Object.keys(KINDS) as KindId[], p = fresh('look-page', 'ULTRAGUY'), list = el('scroll', '', p), side = el('col', '', p), box = el('figure him', '', side), c = document.createElement('canvas'), sheets = new Map<KindId, Sheet>();
    c.className = 'px'; box.append(c);
    let at = ids.indexOf(wearing()), n = 0;
    // Round he goes: towards you, along, and away, and then has a shot at something
    const STEPS = ['s', 'e', 'n', 'e'].flatMap((d) => [0, 1, 2, 3, 0, 1, 2, 3].map((k) => `${d}${k}`)), FRAMES = [...STEPS, 'idle0', 'idle1', 'idle0', 'cast', 'attack', 'attack', 'idle0', 'win', 'win', 'win'];
    const step = (): void => { const k = ids[at], s = sheets.get(k) ?? sheets.set(k, hero(KINDS[k])).get(k)!; c.width = 40; c.height = 42; const q = c.getContext('2d')!; q.imageSmoothingEnabled = false; q.drawImage(s.canvas, s.names[FRAMES[n % FRAMES.length]] * s.w, 0, s.w, s.h, (40 - s.w) >> 1, 42 - s.h, s.w, s.h); };
    const t = setInterval(() => { n++; step(); }, 170);
    try {
      for (;;) {
        const i = await choose(list, ids.map((k) => ({ text: HIM[k][0], side: k === wearing() ? 'ON' : '' })), { at, moved: (k) => { at = k; n = 0; step(); say(HIM[ids[k]][1]); } });
        if (i < 0) return;
        if (ids[i] !== wearing()) { dress(ids[i]); about.changed(); noise('pickup'); }
      }
    } finally { clearInterval(t); }
  }
  // What does what --------------------------------------------------------------------------------------------------------------------------
  const DOES: Record<Button, readonly [name: string, tip: string]> = {
    ok: ['PICK IT', 'Yes, that one. And talking to people, and hitting things.'], back: ['BACK OUT', 'No, not that one. (It’ll do for the timing, as well.)'], menu: ['THE MENU', 'This.'],
    less: ['ONE LESS', 'Fewer GOES, in a fight. Round to the last page, in here.'], more: ['ONE MORE', 'More GOES, in a fight. Round to the next page, in here.'],
    up: ['UP', 'Away from you.'], down: ['DOWN', 'Towards you.'], left: ['LEFT', 'That way.'], right: ['RIGHT', 'The other way.'],
  };
  async function buttons(): Promise<void> {
    for (let at = 0; ; ) {
      const p = fresh('list-page', 'WHAT DOES WHAT'), using = by();
      if (using === 'touch') { el('none', 'There’s only the two, and they’re drawn on. (Plug something in, press a button on it, and come back.)', p); await anyKey(); return; }
      const rows = [...BUTTONS.map((b) => { const o = document.createElement('span'), says = called(using, does(using).first[b]) ?? '?'; o.className = 'does'; o.innerHTML = `<span>${DOES[b][0]}</span><kbd>${shown(says)}</kbd>`; return { text: '', el: o }; }), { text: 'BACK TO HOW THEY WERE' }];
      at = await choose(el('scroll', '', p), rows, { at, moved: (i) => say(BUTTONS[i] ? DOES[BUTTONS[i]][1] : 'All of them, on whatever you’re holding.'), keep: true });
      if (at < 0) return;
      const b = BUTTONS[at];
      if (!b) { usual(); noise('pickup'); continue; }
      say(`${DOES[b][0]}: press whatever you’d like for that. (Or leave it, and it’ll leave it.)`);
      p.querySelectorAll('.does kbd')[at].innerHTML = '...';
      const got = await new Promise<readonly ['keys' | 'pad', string] | null>((done) => { const off = catchOne((k, code) => { clearTimeout(t); done([k, code]); }), t = setTimeout(() => { off(); done(null); }, 6000); });
      if (!got) { noise('undo'); continue; }
      if (called(got[0] === 'keys' ? 'keys' : by(), got[1]) === null) { no('Not that one. Something else wants it.'); await pause(); continue; }
      reassign(got[0], got[1], b); noise('pickup');
    }
  }
  async function options(): Promise<void> {
    const onOff = (b: boolean): string => (b ? 'ON' : 'OFF');
    const HOWS = [undefined, 'hard', 'gentle'] as const;
    const all: readonly { text: string; tip: string; head?: string; side?: () => string; go: () => unknown }[] = [
      { text: 'MUSIC', head: 'WHAT YOU HEAR', tip: 'The tunes.', side: () => onOff(soundOn('music')), go: () => toggleSound('music') },
      { text: 'SFX', tip: 'Clangs and beeps.', side: () => onOff(soundOn('sfx')), go: () => { toggleSound('sfx'); noise('select'); } },
      { text: 'VOICES', tip: 'What people shout, in a fight. (Not ULTRAGUY. He’s never been one for it.)', side: () => onOff(soundOn('voice')), go: () => { toggleSound('voice'); speak('rivet', 'win'); } },
      { text: 'HOW HARD', head: 'FIGHTS', tip: 'GENTLE: they don’t hit so hard, and there’s less of them. HARD: they mean it, and you’ll want to be good at the timing.', side: () => HOW_NAMES[g.how ?? 'normal'], go: () => { g.how = HOWS[(HOWS.indexOf(g.how) + 1) % HOWS.length]; if (!g.how) delete g.how; } },
      { text: 'TIMING', tip: 'NORMAL, EASY (you’ve longer), or DOES ITSELF: it dodges and swings for you.', side: helpName, go: moreHelp },
      { text: 'WALKOVERS', tip: 'When it’s not going to be a fight, everybody just piles in. Or you can still do it all BY HAND.', side: walkovers.is, go: walkovers.next },
      { text: 'TEXT SIZE', head: 'EASIER ON YOU', tip: 'How big all the words are.', side: textSize.is, go: textSize.next },
      { text: 'TALKING', tip: 'How quickly people talk.', side: speedName, go: nextSpeed },
      { text: 'SHAKING', tip: 'How much the picture shakes, when something lands.', side: shaking.is, go: shaking.next },
      { text: 'FLASHES', tip: 'SOFTER: nothing goes white, nothing flickers, and fights come in out of the dark.', side: flashes.is, go: flashes.next },
      { text: 'RUMBLE', tip: 'Whether you feel it in your hands, when something lands. (If what you’re holding can.)', side: () => onOff(rumbles()), go: toggleRumble },
      { text: 'BUTTONS', tip: 'What does what.', go: buttons },
      { text: 'WINDOWS', head: 'HOW IT LOOKS', tip: 'What colour all this is, and what goes round it.', side: () => READY.find(([, l]) => same(l, kept()))?.[0] ?? 'YOUR OWN', go: windows },
      { text: 'ULTRAGUY', tip: 'There’s four of him. He doesn’t mind which.', side: () => HIM[wearing()][0], go: him },
      { text: 'GEAR', tip: 'Whether you can see what everybody’s got on. Some of it’s knitted.', side: gearShows.is, go: () => { gearShows.next(); about.changed(false); } },
      { text: 'BACK UP', head: 'YOUR GAME', tip: 'A copy of your game, to keep somewhere safe or take to something else.', go: () => { about.save(); return copyOut(g, `taking turns game ${slot() + 1}`); } },
    ];
    for (let at = 0; ; ) {
      at = await choose(el('scroll sorted', '', fresh('list-page', 'HOW YOU LIKE IT')), all.map((x) => ({ text: x.text, side: x.side?.(), head: x.head })), { at, moved: (i) => say(all[i].tip) });
      if (at < 0) return;
      await all[at].go();
    }
  }

  tell(); party(); goal();
  let how: 'close' | 'title' | Trip = 'close';
  for (let at = 0; ; ) {
    const all: readonly { text: string; no?: boolean; go?: () => Promise<void | Trip> }[] = [{ text: 'ITEMS', go: items }, { text: 'SKILLS', go: skills }, { text: 'EQUIP', go: equip }, { text: 'STATUS', go: status }, ...(g.party.length > FRONT ? [{ text: 'LINE-UP', go: line }] : []), { text: 'MAP', go: map }, { text: 'BESTIARY', go: book }, { text: 'TROPHIES', go: trophies }, ...(about.jobs.length ? [{ text: 'ODD JOBS', go: odd }] : []), { text: 'NOTES', no: !about.notes.length, go: notes }, { text: 'OPTIONS', go: options }, { text: 'TITLE SCREEN' }, { text: 'CLOSE' }];
    tabs.style.setProperty('--rows', `${all.length}`);
    at = await choose(tabs, all, { at, moved: (i) => (all[i].text === 'TITLE SCREEN' ? say('Back to the title. It’s all saved for you: it always is.') : goal()) });
    if (at < 0 || at === all.length - 1) break;
    if (!all[at].go) { how = 'title'; break; }
    // Which one you're in stays lit, while you're in it
    const crumb = el('menu crumb', all.map((x, i) => `<button tabindex="-1" class="${i === at ? 'on' : 'off'}">${x.text}</button>`).join(''), tabs);
    crumb.querySelector('.on')?.scrollIntoView({ block: 'nearest' });
    const off = await all[at].go!();
    if (off) { how = off; break; }
    crumb.remove(); party(); tell(); goal();
  }
  about.save();
  w.remove();
  return how;
}
