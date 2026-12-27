// Buttons, drawn in with the words. One letter each, so they can be typed out with everything else, and they change if you pick something else up.
import { by, does, swapped } from '../input';
import { written, type Named } from '../pads';
const NAMED: readonly Named[] = ['ok', 'back', 'menu', 'less', 'more', 'walk'], FROM = 0xe000;
/** Put these in what anybody says. */
export const KEY = Object.fromEntries(NAMED.map((n, i) => [n, String.fromCharCode(FROM + i)])) as Record<Named, string>;
// (The shapes are drawn, since not everybody's letters have got them)
const SHAPES: Record<string, string> = { '✕': '<path d="M3 3l10 10M13 3L3 13"/>', '○': '<circle cx="8" cy="8" r="5.4"/>', '□': '<path d="M3 3h10v10H3z"/>', '△': '<path d="M8 2.6L14 13H2z"/>' };
const drawn = (n: Named): string => { const w = written(by(), n, does(by())); return shown(w); };
/** What's on a button, drawn if it's a shape. */
export const shown = (w: string): string => {
  return SHAPES[w] ? `<svg viewBox="0 0 16 16" role="img" aria-label="${w}">${SHAPES[w]}</svg>` : w; };
export const key = (n: Named): string => `<kbd data-b="${n}">${drawn(n)}</kbd>`;
/** Words that might have buttons in, as something to show. */
export const rich = (text: string): string => text.replace(/[&<>]/g, (c) => `&#${c.charCodeAt(0)};`).replace(/[\ue000-\ue005]/g, (c) => key(NAMED[c.charCodeAt(0) - FROM]));
swapped(() => { for (const k of document.querySelectorAll<HTMLElement>('kbd[data-b]')) k.innerHTML = drawn(k.dataset.b as Named); });
