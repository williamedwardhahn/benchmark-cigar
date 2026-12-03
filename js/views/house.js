import { getHouse, getCigar, STRENGTHS } from '../data/index.js';
import { store } from '../store.js';
import { esc, eyebrow, backBar, cigarRow, radar, strengthDots, referenceNote } from '../ui.js';

export function render({ params }) {
  const h = getHouse(params.id);
  if (!h) return null;

  // Group vitolas by line, keeping the order they are listed in.
  const groups = new Map();
  for (const v of h.vitolas) {
    const key = v.line || '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(getCigar(v.id));
  }

  const html = `
  ${backBar('#/houses', 'Houses')}
  <header class="page-head">
    ${eyebrow(`${h.origin} · Est. ${h.founded}`)}
    <h1>${esc(h.name)}</h1>
    <p class="serif big gold">${esc(h.tagline)}</p>
  </header>

  <p class="body">${esc(h.story)}</p>

  <dl class="facts">
    <div><dt>Region</dt><dd>${esc(h.region)}</dd></div>
    <div><dt>Made at</dt><dd>${esc(h.maker)}</dd></div>
    <div><dt>House strength</dt><dd>${strengthDots(h.strength)} ${STRENGTHS[h.strength]}</dd></div>
  </dl>

  <section class="section">
    <div class="section-head split">
      <h2>The range</h2>
      <button class="chip" data-action="units" aria-label="Switch units">${store.get().units === 'metric' ? 'mm' : 'inches'}</button>
    </div>
    <p class="muted small">Every cigar is drawn to the same scale.</p>
    ${[...groups].map(([line, list]) => `
      ${line ? `<h3 class="line-title">${esc(line)}</h3>` : ''}
      <div class="rows">${list.map(c => cigarRow(c, { showHouse: false })).join('')}</div>
    `).join('')}
  </section>

  <section class="section two-col">
    <div class="card">
      ${eyebrow('House flavour profile')}
      ${radar(h.notes)}
      <p class="muted micro center">An editorial impression of the house style, not a measurement.</p>
    </div>
    <div class="stack">
      <div class="card">
        ${eyebrow('Blend')}
        <dl class="kv">
          <div><dt>Capa · wrapper</dt><dd>${esc(h.blend.wrapper)}</dd></div>
          <div><dt>Capote · binder</dt><dd>${esc(h.blend.binder)}</dd></div>
          <div><dt>Tripa · filler</dt><dd>${esc(h.blend.filler)}</dd></div>
        </dl>
      </div>
      <div class="card gold-card">
        ${eyebrow('Pair with')}
        <p class="strong">${esc(h.pairing)}</p>
      </div>
    </div>
  </section>

  ${referenceNote(h.name)}`;

  return { title: h.name, html };
}
