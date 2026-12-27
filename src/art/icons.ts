// What's what, on a shelf: one little picture for each thing you can eat, and one for each place you can wear something.
import type { ItemId, Slot } from '../game/data';

const PICS: Record<ItemId | Slot | 'tin' | 'key', readonly string[]> = {
  orange: ['......gG....', '.....gGG....', '...KKKKKK...', '..KoOOOOoK..', '.KOwOOOOOoK.', '.KOOOOOOOoK.', '.KOOOOOOOoK.', '.KOOOOOOoRK.', '..KoOOOoRK..', '...KKKKKK...'],
  bun: ['............', '...KKKKKK...', '..KYYYYYYK..', '.KYwYKYYYnK.', '.KYYYYYKYnK.', '.KYKYYYYYnK.', '.KNYYKYYNnK.', '.KnNNNNNnnK.', '..KKKKKKKK..'],
  urn: ['.....KK.....', '....KRRK....', '..KKKKKKKK..', '.KBBwBBBBKKK', 'KKBwBBBBbK.K', 'KBKBBBBBbK.K', '.KKBBBBBbKK.', '..KBBBBbbK..', '...KKKKKK...'],
  mint: ['............', 'K..KKKKKK..K', 'KKKwWWWTTKKK', 'KTKWTWWTWKTK', 'KKKWTTWWTKKK', 'K..KKKKKK..K', '............'],
  crisps: ['..KKKKKKKK..', '..KRwRRRRK..', '..KRwRRRrK..', '..KYYYYYYK..', '..KYYKKYYK..', '..KYYKKYYK..', '..KRRRRRrK..', '..KRRRRrrK..', '..KKKKKKKK..'],
  flask: ['....KKKK....', '...KWWWWK...', '...KWSSSK...', '..KKKKKKKK..', '..KRwRRRrK..', '..KRwRRRrK..', '..KYYYYYYK..', '..KRwRRRrK..', '..KRRRRrrK..', '..KKKKKKKK..'],
  battery: ['....KKKK....', '....KSSK....', '..KKKKKKKK..', '..KOwOOOoK..', '..KKKKKKKK..', '..KSwYYSSK..', '..KSYYSSSK..', '..KSSYYSSK..', '..KSSYSSSK..', '..KKKKKKKK..'],
  fuse: ['............', '............', '.KKK....KKK.', 'KSwSKKKKSwSK', 'KSSSTTTTSSSK', 'KSSSTYYTSSSK', 'KSSSKKKKSSSK', '.KKK....KKK.', '............'],
  hands: ['.KKK...KKK..', 'KSwK...KwSK.', 'KSSKK.KKSSK.', 'KSSSSKSSSSK.', '.KSSSSSSSK..', '..KKSSSKK...', '...KRRRK....', '...KRrRK....', '...KRRRK....', '...KRrRK....', '...KKKKK....'],
  body: ['..KKK..KKK..', '.KOOKKKKOOK.', 'KOwOOooOOOOK', 'KOOKOOOOKoOK', 'KOOKOYYOKooK', '.KKKOYYOKKK.', '...KOOOoK...', '...KOOooK...', '...KKKKKK...'],
  extra: ['...KKKKKK...', '..KYwYYYYK..', '.KYwYYYYYnK.', '.KYYKYYKYnK.', '.KYYYYYYYnK.', '.KYYKYYKYnK.', '.KYYYYYYnnK.', '..KnYYYnnK..', '...KKKKKK...'],
  key: ['...KKKK.....', '..KYwYYK....', '.KYYKKYnK...', '.KYK..KnK...', '.KYYKKYnK...', '..KYYYnK....', '...KYnK.....', '...KYnKKK...', '...KYYYnK...', '...KYnKK....', '...KYYYnK...', '....KKKK....'],
  tin: ['................', '................', '...KKKKKKKKKK...', '..KgGGGGGGGGgK..', '..KgGGKKKKGGgK..', '..KKKKKKKKKKKK..', '..KYwYYYYYYYnK..', '..KYWWWWWWWWnK..', '..KYWRRRRRWWnK..', '..KYWWWWWWWWnK..', '..KYWRRRWWWWnK..', '..KYWWWWWWWWnK..', '..KYYYYYYYYnnK..', '..KKKKKKKKKKKK..', '................', '................'],
};
const INK: Record<string, string> = { K: '#14122c', w: '#ffffff', W: '#fff4e0', S: '#b8c4dc', T: '#a8e8e0', O: '#f88a28', o: '#d0641c', R: '#e0505a', r: '#a83448', Y: '#f8c858', n: '#b87a30', N: '#d89a48', B: '#5a9ae0', b: '#3a68b0', G: '#6ac070', g: '#3a8048' };
const done = new Map<string, string>();
/** As something to put in a page. */
export function icon(id: ItemId | Slot | 'tin' | 'key', name = ''): string {
  let src = done.get(id);
  if (!src) {
    const rows = PICS[id], w = Math.max(...rows.map((r) => r.length)), n = Math.max(w, rows.length), c = document.createElement('canvas'), g = c.getContext('2d')!, x0 = Math.floor((n - w) / 2), y0 = Math.floor((n - rows.length) / 2);
    c.width = c.height = n;
    rows.forEach((row, y) => [...row].forEach((k, x) => { if (INK[k]) { g.fillStyle = INK[k]; g.fillRect(x + x0, y + y0, 1, 1); } }));
    done.set(id, (src = c.toDataURL()));
  }
  return `<img class="icon" src="${src}" alt="${name}">`;
}
