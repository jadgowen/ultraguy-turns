// Plays the timing by watching the rings, the way you would. After walk.js: await import('/tests/hands.js'); hands = 'push', 'dodge', 'early' or 'none'
window.hands ??= 'push'; window.H = {};
const count = (k) => { H[k] = (H[k] ?? 0) + 1; }, seen = new WeakSet();
let demo = [], back = 0;
setInterval(() => window.ug?.fight && ug.tick(performance.now()), 8);
setInterval(() => {
  if (!window.ug?.fight || hands === 'none') return;
  const now = performance.now(), r = document.querySelector('.ring:not(.great, .good, .bad)'), t = document.querySelector('.tune:not(.great, .done)');
  if (r) {
    const word = r.querySelector('span')?.textContent, scale = +/scale\(([\d.]+)/.exec(r.querySelector('b').style.transform)?.[1];
    if (word === 'HOLD') { if (!r.down) { r.down = true; ug.press('ok'); } }
    else if (word === 'LET GO') { if (scale <= 1.06) ug.lift(); }
    else if (!seen.has(r) && scale <= (hands === 'dodge' ? 1.42 : hands === 'early' ? 2.3 : 1.06)) { seen.add(r); ug.press('ok'); }
  }
  const c = document.querySelector('.crop:not(.great, .good, .bad)'); if (c && !seen.has(c) && Math.abs(+/translateX\((-?[\d.e-]+)/.exec(c.lastChild.style.transform)?.[1]) < 0.35) { seen.add(c); ug.press('ok'); }
  if (t && !t.classList.contains('mine')) { const n = t.querySelectorAll('.on').length; if (n === 1 && demo.length !== 1) { demo = [now]; back = 0; } else if (n > demo.length) demo.push(now); }
  else if (t && demo.length === 3) { if (!back) back = now + 120; const n = t.querySelectorAll('.on, .off').length; if (n < 3 && now >= back + demo[n] - demo[0]) ug.press('ok'); }
}, 4);
new MutationObserver((l) => { for (const m of l) for (const n of m.addedNodes) if (n.classList?.contains('num') && /[A-Z]{4}/.test(n.textContent)) count(n.textContent); }).observe(document.getElementById('ui'), { childList: true });
