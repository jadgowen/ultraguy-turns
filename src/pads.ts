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
