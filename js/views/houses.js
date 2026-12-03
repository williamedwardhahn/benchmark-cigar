import { houses, ORIGINS } from '../data/index.js';
import { esc, pageHeader, houseCard, icon } from '../ui.js';

const STRENGTH_GROUPS = { Mild: [1, 2], Medium: [3], Full: [4, 5] };

const link = (query, patch) => {
  const q = { ...query, ...patch };
  const s = Object.entries(q).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
  return `#/houses${s ? `?${s}` : ''}`;
};

export function render({ query }) {
  const origin = ORIGINS.includes(query.origin) ? query.origin : '';
  const strength = STRENGTH_GROUPS[query.strength] ? query.strength : '';
  const list = houses.filter(h => (!origin || h.origin === origin) && (!strength || STRENGTH_GROUPS[strength].includes(h.strength)));

  const chip = (label, patch, on) =>
    `<a class="chip ${on ? 'on' : ''}" href="${link({ origin, strength }, patch)}" data-replace aria-current="${on ? 'true' : 'false'}">${esc(label)}</a>`;

  const html = `
  ${pageHeader({ kicker: 'Reference', title: 'The Houses', lede: 'An independent guide to the great makers. Open a house to see its range, blend and flavour profile.' })}

  <label class="search-field">
    ${icon('search')}
    <input id="houseFilter" type="search" placeholder="Filter houses" autocomplete="off" aria-label="Filter houses by name">
  </label>

  <div class="chips" role="group" aria-label="Filter by origin">
    ${chip('All origins', { origin: '' }, !origin)}
    ${ORIGINS.map(o => chip(o, { origin: o }, origin === o)).join('')}
  </div>
  <div class="chips" role="group" aria-label="Filter by strength">
    ${chip('Any strength', { strength: '' }, !strength)}
    ${Object.keys(STRENGTH_GROUPS).map(s => chip(s, { strength: s }, strength === s)).join('')}
  </div>

  <p class="muted small count" id="houseCount" aria-live="polite">${list.length} ${list.length === 1 ? 'house' : 'houses'}</p>

  <div class="grid" id="houseGrid">
    ${list.map(h => `<div data-name="${esc((h.name + ' ' + h.origin).toLowerCase())}">${houseCard(h)}</div>`).join('')}
  </div>
  <div class="empty" id="houseEmpty" ${list.length ? 'hidden' : ''}>
    <p class="serif big">No houses match.</p>
    <a class="btn" href="#/houses" data-replace>Show all houses</a>
  </div>`;

  return { title: 'The Houses', html };
}

const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function mount(root) {
  const input = root.querySelector('#houseFilter');
  const items = [...root.querySelectorAll('#houseGrid > div')];
  input?.addEventListener('input', () => {
    const q = fold(input.value.trim());
    let shown = 0;
    for (const el of items) {
      const hit = fold(el.dataset.name).includes(q);
      el.hidden = !hit;
      if (hit) shown++;
    }
    root.querySelector('#houseCount').textContent = `${shown} ${shown === 1 ? 'house' : 'houses'}`;
    root.querySelector('#houseEmpty').hidden = shown > 0;
  });
}
