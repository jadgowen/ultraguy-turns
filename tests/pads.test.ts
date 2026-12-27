import { describe, expect, it } from 'vitest';
import { BUTTONS, USUAL, WRITTEN, assign, called, sort, sound, written } from '../src/pads';
describe('what you’re holding', () => {
  it('knows a pad when it sees one, whichever browser’s describing it', () => {
    for (const id of ['DualSense Wireless Controller (STANDARD GAMEPAD)', 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', '54c-ce6-DualSense Wireless Controller', 'DUALSHOCK 4 Wireless Controller', 'Wireless Controller Extended Gamepad']) expect(sort(id), id).toBe('ps');
    for (const id of ['Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'xinput', 'Some Pad Nobody Has Heard Of', '']) expect(sort(id), id).toBe('xbox');
    for (const id of ['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', 'Nintendo Switch Pro Controller', 'Joy-Con L+R']) expect(sort(id), id).toBe('switch');
  });
  it('has something different written on every button', () => { for (const [k, w] of Object.entries(WRITTEN)) { const all = Object.values(w).filter(Boolean); expect(new Set(all).size, k).toBe(all.length); } });
});

describe('changing what does what', () => {
  it('says the same as it always did, till you change something', () => { for (const by of ['keys', 'ps', 'xbox', 'switch'] as const) for (const n of ['ok', 'back', 'menu', 'less', 'more', 'walk'] as const) expect(written(by, n, USUAL[by === 'keys' ? 'keys' : 'pad']), `${by} ${n}`).toBe(WRITTEN[by][n]); });
  it('says the new one', () => { const k = assign(USUAL.keys, 'KeyP', 'menu'); expect(written('keys', 'menu', k)).toBe('P'); expect(k.map.KeyM).toBe('menu'); });
  it('swaps, when it’d leave something with nothing', () => { const k = assign(USUAL.pad, '0', 'back'); expect(k.map).toMatchObject({ 0: 'back', 1: 'ok' }); expect(k.first).toMatchObject({ back: '0', ok: '1' }); });
  it('uses the other one, when there was one', () => { const k = assign(USUAL.keys, 'Enter', 'back'); expect(k.map[k.first.ok]).toBe('ok'); expect(k.first.ok).not.toBe('Enter'); });
  it('never leaves you stuck, whatever you do to it', () => {
    let n = 7; const r = (m: number) => (n = (n * 48271) % 2147483647) % m;
    for (const u of [USUAL.keys, USUAL.pad]) { let k = u; const codes = u === USUAL.keys ? [...Object.keys(u.map), 'KeyP', 'KeyO', 'Digit1', 'ShiftLeft'] : Array.from({ length: 16 }, (_, i) => `${i}`);
      for (let i = 0; i < 3000; i++) { k = assign(k, codes[r(codes.length)], BUTTONS[r(BUTTONS.length)]); for (const b of BUTTONS) expect(k.map[k.first[b]], b).toBe(b); expect(new Set(Object.values(k.first)).size).toBe(BUTTONS.length); expect(sound(JSON.parse(JSON.stringify(k)), u)).toEqual(k); } }
  });
  it('goes back to the usual if what was kept is nonsense', () => { for (const x of [null, 3, {}, { map: {}, first: {} }, { map: { KeyA: 'fly' }, first: USUAL.keys.first }]) expect(sound(x, USUAL.keys)).toBe(USUAL.keys); });
  it('leaves alone what the computer wants', () => { expect(called('keys', 'F5')).toBeNull(); expect(called('keys', 'Tab')).toBeNull(); expect(called('ps', '16')).toBeNull(); });
});
