// A nudge in the hands. A pad does it if it's got the motors, and so does a phone, if it'll let us.
import { by } from './input';
const KEY = 'ug-turns-rumble';
let on = true;
try { on = localStorage.getItem(KEY) !== 'off'; } catch { /* It's on */ }
export const rumbles = (): boolean => on;
export function toggleRumble(): void { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* For now, then */ } if (on) rumble(0.8, 220); }
interface Motor { playEffect?(kind: 'dual-rumble', o: { duration: number; startDelay: number; strongMagnitude: number; weakMagnitude: number }): Promise<unknown> }
let last = 0, hard = 0;
/** `k`: how hard, up to one. `sharp`: the quick little motor, not the big slow one. */
export function rumble(k: number, ms = 60 + k * 240, sharp = false): void {
  const now = performance.now();
  // One on top of another is just a buzz. Only something harder gets a word in
  if (!on || !document.hasFocus() || (now - last < 70 && k <= hard)) return;
  last = now; hard = k = Math.min(1, k);
  if (by() === 'touch') { try { navigator.vibrate?.(Math.round(ms * 0.35)); } catch { /* It won't */ } return; }
  if (by() === 'keys') return;
  const pad = navigator.getGamepads?.().find((p) => p?.connected), m = (pad as unknown as { vibrationActuator?: Motor } | undefined)?.vibrationActuator;
  void m?.playEffect?.('dual-rumble', { duration: ms, startDelay: 0, strongMagnitude: sharp ? k * 0.25 : k, weakMagnitude: sharp ? k : k * 0.4 }).catch(() => undefined);
}
