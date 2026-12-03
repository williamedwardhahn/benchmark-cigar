import { getCigar, STRENGTHS, SHAPES, SHADES, diameterMm, inches, smokeMinutes } from '../data/index.js';
import { store } from '../store.js';
import { cigarSVG } from '../components/cigar.js';
import { esc, eyebrow, backBar, cigarRow, icon, strengthDots, fmtDate, referenceNote } from '../ui.js';

export const stars = n => `<span class="stars" role="img" aria-label="${n} out of 5">${'★'.repeat(n)}<span>${'★'.repeat(5 - n)}</span></span>`;

export function render({ params }) {
  const c = getCigar(params.id);
  if (!c) return null;
  const h = c.house;
  const n = store.count(c.id);
  const wished = store.wished(c.id);
  const entries = store.entriesFor(c.id);
  const siblings = h.vitolas.filter(v => v.id !== c.id).map(v => getCigar(v.id));

  const html = `
  ${backBar(`#/house/${h.id}`, h.name)}

  <div class="cigar-stage">${cigarSVG(c)}</div>

  <header class="page-head">
    ${eyebrow(`${h.name}${c.line ? ` · ${c.line}` : ''}`)}
    <h1>${esc(c.name)}</h1>
    <p class="body">${esc(c.note)}</p>
  </header>

  <div class="actions">
    <div class="stepper" role="group" aria-label="Cigars in your humidor">
      <button data-action="adjust" data-id="${c.id}" data-delta="-1" aria-label="Remove one" ${n ? '' : 'disabled'}>${icon('minus')}</button>
      <span><strong>${n}</strong><span class="micro muted">in humidor</span></span>
      <button data-action="adjust" data-id="${c.id}" data-delta="1" aria-label="Add one">${icon('plus')}</button>
    </div>
    <a class="btn icon-btn" href="#/log/${c.id}">${icon('pen')}<span>Log a tasting</span></a>
    <button class="btn ghost icon-btn ${wished ? 'active' : ''}" data-action="wish" data-id="${c.id}" aria-pressed="${wished}">${icon('heart')}<span>${wished ? 'Wishlisted' : 'Wishlist'}</span></button>
    <button class="btn ghost icon-btn" data-action="share" data-title="${esc(h.name + ' ' + c.name)}">${icon('share')}<span>Share</span></button>
  </div>

  <dl class="specs">
    <div><dt>Length</dt><dd>${c.length} mm <span class="muted">· ${inches(c.length)}</span></dd></div>
    <div><dt>Ring gauge</dt><dd>${c.ring} <span class="muted">· ${diameterMm(c.ring).toFixed(1)} mm</span></dd></div>
    <div><dt>Smoking time</dt><dd>≈ ${smokeMinutes(c)} min</dd></div>
    <div><dt>Shape</dt><dd>${esc(SHAPES[c.shape] || c.shape)}${c.pressed ? ', box-pressed' : ''}</dd></div>
    ${c.galera ? `<div><dt>Factory name</dt><dd>${esc(c.galera)}</dd></div>` : ''}
    <div><dt>Wrapper shade</dt><dd>${esc(SHADES[c.shade] || c.shade)}</dd></div>
    <div><dt>House strength</dt><dd>${strengthDots(h.strength)} ${STRENGTHS[h.strength]}</dd></div>
    ${c.year ? `<div><dt>Introduced</dt><dd>${c.year}</dd></div>` : ''}
    <div><dt>Origin</dt><dd>${esc(h.origin)}</dd></div>
  </dl>

  <div class="card gold-card">
    ${eyebrow('Pair with')}
    <p class="strong">${esc(h.pairing)}</p>
  </div>

  ${entries.length ? `<section class="section">
    <div class="section-head"><h2>Your tastings</h2></div>
    <div class="rows">
      ${entries.map(e => `<div class="entry">
        <div class="entry-top">${stars(e.rating)}<span class="muted small">${esc(fmtDate(e.date))}</span></div>
        ${e.notes ? `<p>${esc(e.notes)}</p>` : ''}
      </div>`).join('')}
    </div>
  </section>` : ''}

  ${siblings.length ? `<section class="section">
    <div class="section-head"><h2>More from ${esc(h.name)}</h2></div>
    <div class="rows">${siblings.map(s => cigarRow(s, { showHouse: false })).join('')}</div>
  </section>` : ''}

  ${referenceNote(h.name)}`;

  return { title: `${h.name} ${c.name}`, html };
}
