import { mend, type Game } from './game/party';
const KEY = 'ultraguy-turns';
export function save(g: Game): void { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch { /* private windows: play on without */ } }
export function load(): Game | null {
  try { const g = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Game | null; return g?.v === 2 && g.party?.length ? mend(g) : null; } catch { return null; }
}
