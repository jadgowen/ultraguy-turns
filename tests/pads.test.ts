import { describe, expect, it } from 'vitest';
import { WRITTEN, sort } from '../src/pads';
describe('what you’re holding', () => {
  it('knows a pad when it sees one, whichever browser’s describing it', () => {
    for (const id of ['DualSense Wireless Controller (STANDARD GAMEPAD)', 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', '54c-ce6-DualSense Wireless Controller', 'DUALSHOCK 4 Wireless Controller', 'Wireless Controller Extended Gamepad']) expect(sort(id), id).toBe('ps');
    for (const id of ['Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', 'xinput', 'Some Pad Nobody Has Heard Of', '']) expect(sort(id), id).toBe('xbox');
    for (const id of ['Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)', 'Nintendo Switch Pro Controller', 'Joy-Con L+R']) expect(sort(id), id).toBe('switch');
  });
  it('has something different written on every button', () => { for (const [k, w] of Object.entries(WRITTEN)) { const all = Object.values(w).filter(Boolean); expect(new Set(all).size, k).toBe(all.length); } });
});
