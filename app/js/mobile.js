/* Spoken World · layout for touch screens. Loaded by host.js; does nothing where the main pointer is a mouse. */
'use strict';
(function () {
  if (!window.matchMedia || !matchMedia('(pointer: coarse)').matches) return;
  const root = document.documentElement, top = document.getElementById('top'), tools = top && top.querySelector('.tools');
  if (!tools) return;
  root.classList.add('m');

  const css = document.createElement('style');
  css.textContent = `
/* no keyboard: hide everything that only talks about keys, and the keyboard tutorial */
html.m .hint, html.m #guide, html.m #stat, html.m #bHelp, html.m .tbtn kbd, html.m #live kbd, html.m .chip:not(.lock) em, html.m .how3, html.m .cta .or { display: none !important; }

/* top: name on the left, time and menu on the right */
html.m #top { left: max(8px, env(safe-area-inset-left)); right: max(8px, env(safe-area-inset-right)); top: 8px; gap: 6px; flex-wrap: nowrap; align-items: center; }
html.m .brand { min-width: 0; height: 36px; padding: 0 10px; white-space: nowrap; overflow: hidden; }
html.m .brand b { font-size: 10px; letter-spacing: .18em; }
html.m #timepill { margin: 0 0 0 auto; height: 36px; padding: 0 10px; flex: none; font-size: 10.5px; }
html.m #mMenu { height: 36px; width: 42px; flex: none; font-size: 18px; line-height: 1; }
html.m #top .tools { display: none; position: absolute; right: 0; top: 42px; width: min(300px, 90vw); max-height: calc(100vh - 62px); overflow-y: auto; grid-template-columns: 1fr 1fr; gap: 4px; padding: 6px; }
html.m #top.menu .tools { display: grid; }
html.m .tools .tbtn { justify-content: center; min-height: 38px; }

/* command bar and one scrolling row of suggestions */
html.m #bar { bottom: max(8px, env(safe-area-inset-bottom)); gap: 6px; }
html.m #chips { flex-wrap: nowrap; overflow-x: auto; touch-action: pan-x; }
html.m .chip { padding: 6px 10px; font-size: 12px; }
html.m #say { padding: 4px; gap: 4px; }
html.m #mic { width: 40px; height: 40px; }
html.m #cmd { font-size: 16px; }
html.m #live { padding: 9px 10px; }

/* messages sit above the bar */
html.m #spell { bottom: calc(var(--bar-h, 100px) + 14px); }
html.m #spellText { font-size: 18px; }
html.m #log { top: 52px; bottom: auto; left: 8px; width: min(280px, 60vw); max-height: 30vh; overflow: hidden; }
html.m .pop { top: 52px; max-height: calc(100vh - 60px); }

/* walking: a joystick in place of the four buttons */
html.m #pad { grid-template-columns: 112px; grid-template-rows: 112px; gap: 0; }
html.m #pad > button { display: none; }
#joy { position: relative; width: 112px; height: 112px; border-radius: 50%; border: 1px solid var(--line); background: var(--ink-soft); touch-action: none; -webkit-tap-highlight-color: transparent; }
#joy i { position: absolute; left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px; border-radius: 50%; background: rgba(242, 244, 247, .82); box-shadow: 0 2px 10px rgba(0, 0, 0, .4); pointer-events: none; }
#joy.run i { background: var(--voice); }

@media (orientation: landscape) and (max-height: 560px) {
  html.m #pad { left: max(8px, env(safe-area-inset-left)); right: auto; bottom: max(8px, env(safe-area-inset-bottom)); }
  html.m #bar { left: calc(128px + env(safe-area-inset-left)); right: max(8px, env(safe-area-inset-right)); width: auto; transform: none; }
  html.m #spell { left: calc(50% + 60px); width: calc(100% - 150px); }
  html.m #director, html.m #outliner { top: 52px; right: 8px; bottom: 8px; width: min(320px, 48vw); max-height: none; z-index: 7; }
}
@media (orientation: portrait) {
  html.m .brand b { display: none; }
  html.m #pad { right: 8px; bottom: calc(var(--bar-h, 100px) + 18px); }
  html.m #director, html.m #outliner { top: 52px; left: 8px; right: 8px; bottom: calc(var(--bar-h, 100px) + 14px); width: auto; max-height: none; z-index: 7; }
}`;
  document.head.appendChild(css);

  /* the joystick: up/down walks, left/right turns (the further, the faster), dragged well past the top it runs */
  const pad = document.getElementById('pad'), YX = window.YX, I = YX && YX.input;
  if (pad && I) {
    const joy = document.createElement('div'), knob = document.createElement('i');
    joy.id = 'joy'; joy.appendChild(knob); pad.appendChild(joy);
    const R = 40, DEAD = 0.18;
    let id = null, turn = 0, last = 0, raf = 0;
    const spin = (t) => { // the page only knows "turning or not", so the proportional turn is applied to the view here
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (turn && !(YX.cine && YX.cine.active) && !document.body.classList.contains('title')) YX.world.player.yaw -= turn * 1.9 * dt;
      raf = requestAnimationFrame(spin);
    };
    const move = (e) => {
      const r = joy.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const len = Math.hypot(dx, dy), k = len > R ? R / len : 1, x = (dx * k) / R, y = (dy * k) / R;
      knob.style.transform = 'translate(' + dx * k + 'px,' + dy * k + 'px)';
      I.f = y < -0.35 ? 1 : 0; I.b = y > 0.35 ? 1 : 0;
      I.run = I.f && -dy > R * 1.7 ? 1 : 0; joy.classList.toggle('run', !!I.run);
      turn = Math.abs(x) > DEAD ? Math.sign(x) * (Math.abs(x) - DEAD) / (1 - DEAD) : 0;
    };
    const end = (e) => {
      if (id === null || (e && e.pointerId !== undefined && e.pointerId !== id)) return;
      id = null; turn = 0; I.f = I.b = I.run = 0; cancelAnimationFrame(raf);
      knob.style.transform = ''; joy.classList.remove('run');
    };
    joy.addEventListener('pointerdown', (e) => {
      if (id !== null) return; e.preventDefault(); id = e.pointerId;
      try { joy.setPointerCapture(id); } catch (x) {}
      last = performance.now(); raf = requestAnimationFrame(spin); move(e);
    });
    joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) joy.addEventListener(ev, end);
    window.addEventListener('blur', () => end());
    document.addEventListener('visibilitychange', () => end());
  }

  // the page's placeholder talks about Space and Tab: reword it each time ui.js sets it
  const cmd = document.getElementById('cmd');
  if (cmd) {
    const fix = () => { const t = cmd.placeholder.replace(/^Hold Space to talk, or type here/, 'Type here').replace(/^按住空格说话，或打.*/, '在这里打字').replace(/[\s　]*[（(]Tab[^）)]*[）)]/, ''); if (t !== cmd.placeholder) cmd.placeholder = t; };
    new MutationObserver(fix).observe(cmd, { attributes: true, attributeFilter: ['placeholder'] }); fix();
  }

  const btn = document.createElement('button');
  btn.id = 'mMenu'; btn.type = 'button'; btn.className = 'glass'; btn.textContent = '☰';
  btn.setAttribute('aria-label', 'Menu'); btn.setAttribute('aria-expanded', 'false');
  top.insertBefore(btn, tools);
  const set = (open) => { top.classList.toggle('menu', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); set(!top.classList.contains('menu')); });
  // choosing a tool, or touching anywhere else, closes the menu
  tools.addEventListener('click', () => set(false));
  document.addEventListener('pointerdown', (e) => { if (!top.contains(e.target)) set(false); }, true);
})();
