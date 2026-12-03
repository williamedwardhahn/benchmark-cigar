// Shared rendering helpers and small components used by several views.

import { STRENGTHS, sizeLabel, sizeLabelImperial, smokeMinutes, flagshipOf } from './data/index.js';
import { store } from './store.js';
import { cigarSVG } from './components/cigar.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const ICONS = {
  discover: '<path d="M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z"/>',
  houses: '<path d="M4 10l8-6 8 6v9a1 1 0 01-1 1h-4v-6h-6v6H5a1 1 0 01-1-1z"/>',
  humidor: '<rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M3.5 11h17M10 11v2.5h4V11"/>',
  journal: '<path d="M6 4h11a1 1 0 011 1v15H7a2 2 0 01-2-2V5a1 1 0 011-1zM9 8h6M9 12h6"/>',
  guide: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.3-4.3"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  pen: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
  share: '<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>'
};

export const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

export const size = c => (store.get().units === 'imperial' ? sizeLabelImperial(c) : sizeLabel(c));

export const strengthDots = n =>
  `<span class="dots" role="img" aria-label="Strength: ${STRENGTHS[n]}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

export const eyebrow = text => `<p class="eyebrow">${esc(text)}</p>`;

export function pageHeader({ kicker, title, lede = '' }) {
  return `<header class="page-head">
    ${kicker ? eyebrow(kicker) : ''}
    <h1>${esc(title)}</h1>
    ${lede ? `<p class="lede">${esc(lede)}</p>` : ''}
  </header>`;
}

export function backBar(href, label) {
  return `<a class="back" href="${href}">${icon('back')}<span>${esc(label)}</span></a>`;
}

// A cigar in a vertical list, drawn to a shared scale of 200 mm.
// `extra` holds controls (such as a stepper). It is rendered beside the link,
// never inside it, so buttons are not nested in an anchor.
export function cigarRow(c, { showHouse = true, extra = '' } = {}) {
  const n = store.count(c.id);
  return `<div class="cigar-row ${extra ? 'has-extra' : ''}">
    <a class="cigar-row-link" href="#/cigar/${c.id}">
      <div class="cigar-row-art">${cigarSVG(c, { span: 200 })}</div>
      <div class="cigar-row-body">
        <div>
          ${showHouse ? `<div class="micro gold">${esc(c.house.name)}</div>` : ''}
          <div class="cigar-row-name">${esc(c.name)}</div>
          <div class="muted small">${esc(size(c))} · ≈${smokeMinutes(c)} min${c.galera ? ` · ${esc(c.galera)}` : ''}</div>
        </div>
        ${extra ? '' : `<div class="cigar-row-meta">
          ${n ? `<span class="pill gold-pill">${n} in humidor</span>` : ''}
          ${store.wished(c.id) ? `<span class="heart-on">${icon('heart')}</span>` : ''}
          ${icon('chevron', 'muted')}
        </div>`}
      </div>
    </a>
    ${extra ? `<div class="cigar-row-extra">${extra}</div>` : ''}
  </div>`;
}

// Shown wherever another maker's cigars are described.
export const referenceNote = name =>
  `<p class="muted micro center pad">Reference only. Benchmark Cigar is independent, is not affiliated with ${esc(name)}, and does not sell these cigars.</p>`;

// The Benchmark mark: a surveyor's bench mark (a bar over a broad arrow).
export const MARK_PATH = 'M5 6.5h14M12 6.5v11.500M12 6.500L6.800 17.500M12 6.500l5.200 11';
export const mark = (cls = '') =>
  `<svg class="mark ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${MARK_PATH}"/></svg>`;

// A cigar in a horizontal carousel.
export function cigarCard(c) {
  return `<a class="cigar-card" href="#/cigar/${c.id}">
    <div class="cigar-card-art">${cigarSVG(c)}</div>
    <div class="micro gold">${esc(c.house.name)}</div>
    <div class="cigar-card-name">${esc(c.name)}</div>
    <div class="muted small">${esc(size(c))}</div>
  </a>`;
}

export function houseCard(h) {
  const f = flagshipOf(h);
  return `<a class="house-card" href="#/house/${h.id}">
    <div class="house-card-top">
      <span class="micro gold">${esc(h.origin)}</span>
      <span class="micro muted">Est. ${h.founded}</span>
    </div>
    <h3>${esc(h.name)}</h3>
    <p class="serif">${esc(h.tagline)}</p>
    <div class="house-card-art">${cigarSVG(f, { span: 200 })}</div>
    <div class="house-card-foot">
      <div>
        <div class="micro muted">Flagship</div>
        <div class="small strong">${esc(f.name)}</div>
      </div>
      <div class="house-card-strength">
        ${strengthDots(h.strength)}
        <span class="micro muted">${STRENGTHS[h.strength]}</span>
      </div>
    </div>
  </a>`;
}

// Six-axis flavour chart.
export function radar(notes) {
  const keys = Object.keys(notes);
  const cx = 110, cy = 104, R = 70;
  const pt = (i, r) => {
    const a = (Math.PI * 2 * i) / keys.length - Math.PI / 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const ring = f => keys.map((_, i) => pt(i, R * f).map(n => n.toFixed(1)).join(',')).join(' ');
  const shape = keys.map((k, i) => pt(i, (R * notes[k]) / 100).map(n => n.toFixed(1)).join(',')).join(' ');
  const labels = keys.map((k, i) => {
    const [x, y] = pt(i, R + 16);
    const anchor = Math.abs(x - cx) < 4 ? 'middle' : x > cx ? 'start' : 'end';
    return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" text-anchor="${anchor}">${esc(k)}</text>`;
  }).join('');
  const spokes = keys.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join('');
  const summary = keys.map(k => `${k} ${notes[k]}`).join(', ');
  return `<svg class="radar" viewBox="-34 0 288 208" role="img" aria-label="Flavour profile: ${esc(summary)}">
    <g class="radar-grid">${[0.33, 0.66, 1].map(f => `<polygon points="${ring(f)}"/>`).join('')}${spokes}</g>
    <polygon class="radar-shape" points="${shape}"/>
    <g class="radar-labels">${labels}</g>
  </svg>`;
}

export function emptyState(title, text, href, cta) {
  return `<div class="empty">
    <p class="serif big">${esc(title)}</p>
    <p class="muted small">${esc(text)}</p>
    ${href ? `<a class="btn" href="${href}">${esc(cta)}</a>` : ''}
  </div>`;
}

let toastTimer;
export function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

export const fmtDate = iso => {
  const d = new Date(iso + (iso.length === 10 ? 'T12:00:00' : ''));
  return isNaN(d) ? iso : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};
