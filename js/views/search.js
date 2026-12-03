import { houses, cigars, STRENGTHS } from '../data/index.js';
import { esc, pageHeader, cigarRow, icon } from '../ui.js';

const fold = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const houseIndex = houses.map(h => ({ h, text: fold(`${h.name} ${h.origin} ${h.region} ${STRENGTHS[h.strength]}`) }));
const cigarIndex = cigars.map(c => ({ c, text: fold(`${c.house.name} ${c.name} ${c.line || ''} ${c.galera || ''} ${c.shape} ${c.house.origin} ${c.ring}`) }));

function results(query) {
  const terms = fold(query.trim()).split(/\s+/).filter(Boolean);
  if (!terms.length) {
    return `<p class="muted small pad">Try “Behike”, “Trinidad”, “robusto”, “Nicaragua” or a ring gauge such as “52”.</p>`;
  }
  const match = text => terms.every(t => text.includes(t));
  const hs = houseIndex.filter(x => match(x.text)).map(x => x.h);
  const cs = cigarIndex.filter(x => match(x.text)).map(x => x.c);
  if (!hs.length && !cs.length) return `<p class="muted pad">Nothing matches “${esc(query)}”.</p>`;
  return `
    ${hs.length ? `<h2 class="line-title">Houses</h2><div class="rows">${hs.map(h => `<a class="result" href="#/house/${h.id}">
      <div><div class="strong">${esc(h.name)}</div><div class="muted small">${esc(h.origin)} · ${STRENGTHS[h.strength]}</div></div>${icon('chevron', 'muted')}
    </a>`).join('')}</div>` : ''}
    ${cs.length ? `<h2 class="line-title">Cigars</h2><div class="rows">${cs.slice(0, 40).map(c => cigarRow(c)).join('')}</div>` : ''}`;
}

export function render({ query }) {
  const q = query.q || '';
  const html = `
  ${pageHeader({ kicker: 'Index', title: 'Search' })}
  <label class="search-field">
    ${icon('search')}
    <input id="searchInput" type="search" value="${esc(q)}" placeholder="House, cigar, shape or origin" autocomplete="off" autocapitalize="off" aria-label="Search houses and cigars">
  </label>
  <div id="searchResults" aria-live="polite">${results(q)}</div>`;
  return { title: 'Search', html };
}

export function mount(root) {
  const input = root.querySelector('#searchInput');
  const out = root.querySelector('#searchResults');
  if (!input) return;
  input.addEventListener('input', () => {
    out.innerHTML = results(input.value);
    // Keep the query in the URL so Back returns to the same results.
    history.replaceState(null, '', input.value ? `#/search?q=${encodeURIComponent(input.value)}` : '#/search');
  });
  if (!input.value && matchMedia('(pointer: fine)').matches) input.focus();
}
