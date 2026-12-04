// Utilidades de interfaz: plantillas, hojas emergentes, avisos y confeti.
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function h(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function toast(msg, kind = '') {
  const wrap = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = `toast ${kind}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2700);
  if (kind === 'level' || kind === 'badge') confetti();
}

const BACK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';

const openSheets = new Set();
// Cierra todas las hojas sin tocar el historial (para navegación programática)
export function closeAllSheets() { [...openSheets].forEach(c => c(true)); }

// Abre una hoja a pantalla completa. Devuelve { body, close }
export function openSheet(title, { onClose } = {}) {
  const sheet = h(`<div class="sheet" role="dialog" aria-modal="true" aria-label="${title}">
    <div class="sheet-inner">
      <div class="sheet-head"><button class="iconbtn" aria-label="Volver">${BACK_ICON}</button><h2></h2></div>
      <div class="sheet-body"></div>
    </div></div>`);
  sheet.querySelector('h2').textContent = title;
  document.body.appendChild(sheet);
  document.body.style.overflow = 'hidden';
  let closed = false;
  const close = (silent = false) => {
    if (closed) return;
    closed = true;
    sheet.remove();
    openSheets.delete(close);
    if (!document.querySelector('.sheet')) document.body.style.overflow = '';
    onClose && onClose();
    if (!silent && history.state && history.state.sheet) history.back();
  };
  openSheets.add(close);
  sheet.querySelector('.sheet-head button').onclick = () => close();
  history.pushState({ sheet: true }, '');
  const onPop = () => { window.removeEventListener('popstate', onPop); close(true); };
  window.addEventListener('popstate', onPop);
  sheet.querySelector('.sheet-inner').focus?.();
  return { body: sheet.querySelector('.sheet-body'), close, el: sheet };
}

export function vibrate(p = 25) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = document.createElement('canvas');
  cv.className = 'confetti';
  const dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.appendChild(cv);
  const g = cv.getContext('2d');
  g.scale(dpr, dpr);
  const colors = ['#FFC93C', '#E8457C', '#0E7C86', '#3FA34D', '#7B5CD6'];
  const parts = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 80, y: innerHeight * 0.3,
    vx: (Math.random() - 0.5) * 9, vy: -Math.random() * 9 - 3,
    r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3,
    w: 6 + Math.random() * 6, c: colors[Math.floor(Math.random() * colors.length)],
  }));
  let frame = 0;
  const step = () => {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.25; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore();
    }
    if (++frame < 110) requestAnimationFrame(step); else cv.remove();
  };
  requestAnimationFrame(step);
}

export function shuffle(a) {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}
export const pick = a => a[Math.floor(Math.random() * a.length)];

// Mascota: un ukelele sonriente
export const MASCOT = `<svg class="mascot" viewBox="0 0 80 80" aria-hidden="true">
  <rect x="35" y="4" width="10" height="34" rx="3" fill="#8A5A3B"/>
  <rect x="31" y="2" width="18" height="10" rx="4" fill="#5E3B24"/>
  <path d="M40 30c-13 0-18 8-15 17-6 4-8 10-6 16 3 9 12 13 21 13s18-4 21-13c2-6 0-12-6-16 3-9-2-17-15-17z" fill="#FFC93C"/>
  <circle cx="40" cy="52" r="7" fill="#5E3B24"/>
  <circle cx="33" cy="42" r="2.4" fill="#2B1D14"/><circle cx="47" cy="42" r="2.4" fill="#2B1D14"/>
  <path d="M35 64q5 4 10 0" stroke="#2B1D14" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <circle cx="28" cy="48" r="3" fill="#E8457C" opacity=".5"/><circle cx="52" cy="48" r="3" fill="#E8457C" opacity=".5"/>
  <path d="M38 12v20M42 12v20" stroke="#fff" stroke-width=".8" opacity=".7"/>
</svg>`;
