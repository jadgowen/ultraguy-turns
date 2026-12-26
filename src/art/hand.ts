// The hand that points at things in menus. A white glove with an orange cuff: it's one of ULTRAGUY's.
const HAND = [
  '......KKK.......',
  '.....KWWWK......',
  'KKKKKWWWWK......',
  'KLOKWWWWWKKKKKK.',
  'KLOKWWWWWWWWWWWK',
  'KLOKWWWWWWWWWWSK',
  'KLOKWWWWSKKKKKK.',
  'KLOKWWWKWWWWSK..',
  'KOoKWWWSKKKKK...',
  'KOoKWWWKWWWSK...',
  'KOoKSWWSKKKK....',
  'KKKKSSSKWWSK....',
  '....KKKKKKK.....',
];
const INK: Record<string, string> = { K: '#0a0c24', W: '#ffffff', S: '#b4bce8', L: '#ffb45a', O: '#f07a2a', o: '#b84a1c' };
/** Puts it where the stylesheet can get at it. */
export function hand(): void {
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  c.width = HAND[0].length; c.height = HAND.length;
  HAND.forEach((row, y) => [...row].forEach((k, x) => { if (INK[k]) { g.fillStyle = INK[k]; g.fillRect(x, y, 1, 1); } }));
  document.documentElement.style.setProperty('--hand', `url(${c.toDataURL()})`);
}
