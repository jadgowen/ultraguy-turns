// It saves by itself: after a fight, a sit down, a scene, a find, a shop, a door and the menu, and when you go off and do something else.
import { mend, type Game } from './game/party';
const KEY = 'ultraguy-turns';
/** Whether it took. (Private windows don't: play on without.) */
export function save(g: Game): boolean { try { localStorage.setItem(KEY, JSON.stringify(g)); return true; } catch { return false; } }
export function load(): Game | null {
  try { const g = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Game | null; return g?.v === 2 && g.party?.length ? mend(g) : null; } catch { return null; }
}
