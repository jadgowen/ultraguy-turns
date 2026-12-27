// Getting a game out, and getting one back in.
import { pack, unpack } from '../backup';
import type { Game } from '../game/party';
import { press } from '../input';
import { noise } from '../sound';
import { choose, el, type Option } from './ui';

function sheet(title: string, text: string): { w: HTMLElement; box: HTMLTextAreaElement; said: (t: string) => void } {
  const w = el('win toast backup', `<b>${title}</b><p>${text}</p>`), box = document.createElement('textarea'), p = w.querySelector('p')!;
  Object.assign(box, { spellcheck: false, rows: 4 }); box.setAttribute('autocapitalize', 'off'); box.setAttribute('autocorrect', 'off'); box.setAttribute('aria-label', title);
  // Typing in here is typing, not walking about
  for (const k of ['keydown', 'keyup'] as const) box.addEventListener(k, (e) => { if (e.key === 'Escape') box.blur(); else e.stopPropagation(); });
  w.append(box);
  return { w, box, said: (t) => { p.textContent = t; } };
}
export async function copyOut(g: Game, name: string): Promise<void> {
  const code = await pack(g), { w, box, said } = sheet('A COPY OF YOUR GAME', 'This is all of it. Keep it somewhere safe, or send it to yourself, and BRING ONE IN on the title screen of anything you like.');
  box.readOnly = true; box.value = code; box.addEventListener('focus', () => box.select());
  for (let at = 0; ; ) {
    const i = await choose(w, [{ text: 'COPY IT' }, { text: 'SAVE IT AS A FILE' }, { text: 'DONE' }], { at });
    if (i < 0 || i === 2) break;
    at = i;
    if (i === 0) {
      try { await navigator.clipboard.writeText(code); said('Copied. Paste it somewhere you’ll find it again.'); at = 2; } catch { box.focus(); box.select(); said('It won’t let us. It’s all picked out down there, though: copy it yourself.'); }
    } else {
      const a = document.createElement('a'), url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
      a.href = url; a.download = `${name.toLowerCase().replace(/\W+/g, '-')}.txt`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      said('It’ll be wherever your things go when you save them.'); at = 2;
    }
  }
  w.remove();
}
/** Nothing: you thought better of it. */
export async function bringIn(): Promise<Game | null> {
  const { w, box, said } = sheet('BRING A GAME IN', 'Paste the copy you made, or find the file.'), pick = document.createElement('input');
  let got: Game | null = null, open = true;
  box.placeholder = 'UGTT1.…'; pick.type = 'file'; pick.accept = '.txt,text/plain';
  const take = async (text: string): Promise<void> => {
    if (!text.trim() || got || !open) return;
    const g = await unpack(text);
    if (!open || got) return;
    if (g) { got = g; press('back'); } else { noise('deflect', 0.8, 0.4); said('That isn’t one, or there’s a bit missing. It wants all of it, from the UGTT1 to the very end.'); }
  };
  const pasted = (e: ClipboardEvent): void => { e.preventDefault(); const t = e.clipboardData?.getData('text') ?? ''; box.value = t; void take(t); };
  document.addEventListener('paste', pasted);
  box.addEventListener('input', () => { if (/^\s*UGTT1\.[^.]+\.\w{4,}/.test(box.value)) void take(box.value); });
  pick.addEventListener('change', () => { const f = pick.files?.[0]; if (f && f.size < 1e6) void f.text().then((t) => { box.value = t; return take(t); }); pick.value = ''; });
  for (let at = 0; ; ) {
    const opts: Option[] = [{ text: 'PASTE IT' }, { text: 'FIND THE FILE' }, { text: 'NEVER MIND' }], i = await choose(w, opts, { at });
    if (got || i < 0 || i === 2) break;
    at = i;
    if (i === 1) pick.click(); else try { const t = await navigator.clipboard.readText(); box.value = t; await take(t); if (got) break; } catch { box.focus(); said('It won’t let us look. Paste it in the box yourself.'); }
  }
  open = false; document.removeEventListener('paste', pasted); w.remove();
  return got;
}
