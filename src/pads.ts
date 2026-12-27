// What's written on the buttons, on whatever you're holding.
export type By = 'keys' | 'touch' | 'ps' | 'xbox' | 'switch';
export type Named = 'ok' | 'back' | 'menu' | 'less' | 'more' | 'walk';
/** Which sort of pad it says it is. Anything nobody's heard of has got an A and a B on it, more than likely. */
export function sort(id: string): By {
  if (/xbox|xinput|045e|microsoft/i.test(id)) return 'xbox';
  if (/054c|dual ?(sense|shock)|playstation|sony|ps[345]\b|^wireless controller/i.test(id)) return 'ps';
  if (/057e|nintendo|switch|joy-?con|^pro controller/i.test(id)) return 'switch';
  return 'xbox';
}
/** (The same place on the pad each time, whatever they've called it.) */
export const WRITTEN: Record<By, Record<Named, string>> = {
  keys: { ok: 'ENTER', back: 'ESC', menu: 'M', less: 'Q', more: 'E', walk: 'ARROWS' },
  touch: { ok: 'A', back: 'B', menu: '≡', less: '', more: '', walk: 'THUMB' },
  ps: { ok: '✕', back: '○', menu: '△', less: 'L1', more: 'R1', walk: 'STICK' },
  xbox: { ok: 'A', back: 'B', menu: 'Y', less: 'LB', more: 'RB', walk: 'STICK' },
  switch: { ok: 'B', back: 'A', menu: 'X', less: 'L', more: 'R', walk: 'STICK' },
};

// What does what ---------------------------------------------------------------------------------------------------------------------
export type Button = 'up' | 'down' | 'left' | 'right' | 'ok' | 'back' | 'menu' | 'less' | 'more';
export const BUTTONS: readonly Button[] = ['ok', 'back', 'menu', 'less', 'more', 'up', 'down', 'left', 'right'];
/** What every key (or every button on a pad, by number) does, and which one's written down for it, there being more than one sometimes. */
export interface Keys { map: Record<string, Button>; first: Record<Button, string> }
export const USUAL: Record<'keys' | 'pad', Keys> = {
  keys: {
    map: { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Enter: 'ok', Space: 'ok', KeyZ: 'ok', KeyJ: 'ok', Escape: 'back', Backspace: 'back', KeyX: 'back', KeyK: 'back', KeyM: 'menu', KeyC: 'menu', KeyQ: 'less', KeyE: 'more' },
    first: { ok: 'Enter', back: 'Escape', menu: 'KeyM', less: 'KeyQ', more: 'KeyE', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' },
  },
  pad: { map: { 0: 'ok', 1: 'back', 3: 'menu', 9: 'menu', 4: 'less', 5: 'more', 12: 'up', 13: 'down', 14: 'left', 15: 'right' }, first: { ok: '0', back: '1', menu: '3', less: '4', more: '5', up: '12', down: '13', left: '14', right: '15' } },
};
const PAD_SAYS: Record<'ps' | 'xbox' | 'switch', readonly string[]> = {
  ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'SHARE', 'OPTIONS', 'L3', 'R3', 'UP', 'DOWN', 'LEFT', 'RIGHT'],
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'VIEW', 'MENU', 'LS', 'RS', 'UP', 'DOWN', 'LEFT', 'RIGHT'],
  switch: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', 'MINUS', 'PLUS', 'LS', 'RS', 'UP', 'DOWN', 'LEFT', 'RIGHT'],
};
const KEY_SAYS: Record<string, string> = { Enter: 'ENTER', Escape: 'ESC', Space: 'SPACE', Backspace: 'BKSP', ShiftLeft: 'SHIFT', ShiftRight: 'R SHIFT', ArrowUp: 'UP', ArrowDown: 'DOWN', ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: '’', BracketLeft: '[', BracketRight: ']', Backslash: 'BACKSLASH', Minus: '-', Equal: '=', NumpadEnter: 'NUM ENTER', NumpadAdd: 'NUM +', NumpadSubtract: 'NUM -' };
/** What's written on it. Null: it's one that's best left alone (the computer wants it for something). */
export function called(by: By, code: string): string | null {
  if (by === 'touch') return null;
  if (by !== 'keys') return PAD_SAYS[by][+code] ?? null;
  return KEY_SAYS[code] ?? /^Key([A-Z])$/.exec(code)?.[1] ?? /^Digit(\d)$/.exec(code)?.[1] ?? (/^Numpad\d$/.test(code) ? `NUM ${code.slice(-1)}` : null);
}
/** That one does this, from now on. If that leaves something with nothing to press, it gets what this used to have: a swap. */
export function assign(k: Keys, code: string, to: Button): Keys {
  const was = k.map[code], old = k.first[to], map = { ...k.map, [code]: to }, first = { ...k.first, [to]: code };
  if (was && was !== to) {
    const spare = Object.keys(map).find((c) => map[c] === was);
    if (!spare) { map[old] = was; first[was] = old; } else if (first[was] === code) first[was] = spare;
  }
  return { map, first };
}
/** What was kept, if there's still something to press for everything. */
export function sound(x: unknown, usual: Keys): Keys {
  const { map, first } = (x && typeof x === 'object' ? x : {}) as Partial<Keys>;
  if (!map || !first || typeof map !== 'object' || typeof first !== 'object') return usual;
  const ok = Object.values(map).every((b) => BUTTONS.includes(b)) && BUTTONS.every((b) => map[first[b]] === b);
  return ok ? { map: { ...map }, first: { ...first } } : usual;
}
/** What to call it, when telling somebody to press it. */
export function written(by: By, n: Named, k: Keys): string {
  if (by === 'touch') return WRITTEN.touch[n];
  if (n !== 'walk') return called(by, k.first[n]) ?? WRITTEN[by][n];
  if (by !== 'keys') return 'STICK';
  const ways = (['up', 'left', 'down', 'right'] as const).map((b) => k.first[b]);
  if (ways.every((c) => c.startsWith('Arrow'))) return 'ARROWS';
  const says = ways.map((c) => called(by, c) ?? '');
  return says.every((s) => s.length === 1) ? says.join('') : 'YOUR KEYS';
}
