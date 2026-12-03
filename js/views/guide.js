import { anatomy, terroir, pairings, ritual } from '../data/guide.js';
import { getCigar, houses, inches } from '../data/index.js';
import { cigarSVG } from '../components/cigar.js';
import { esc, eyebrow, pageHeader, icon } from '../ui.js';

const SIZE_CHART = [
  ['Reyes', 'trinidad-reyes'],
  ['Petit corona · Marevas', 'montecristo-no-4'],
  ['Robusto', 'partagas-serie-d-4'],
  ['Corona gorda', 'upmann-magnum-46'],
  ['Belicoso · Campanas', 'bolivar-belicosos-finos'],
  ['Pirámide', 'montecristo-no-2'],
  ['Behike · Laguito No. 6', 'cohiba-bhk-56'],
  ['Churchill · Julieta No. 2', 'ryj-churchills'],
  ['Salomón', 'cuaba-salomones'],
  ['Lancero · Laguito No. 1', 'cohiba-lanceros'],
  ['Double corona · Prominentes', 'partagas-lusitanias']
];

function crossSection(active) {
  const ring = (key, r, fill) =>
    `<circle cx="160" cy="160" r="${r}" fill="${fill}" class="layer ${active === key ? 'on' : ''}"/>`;
  return `<svg class="cross" viewBox="0 0 320 320" role="img" aria-label="Cross-section of a cigar: wrapper, binder and filler">
    ${ring('capa', 140, '#2A190E')}
    ${ring('capote', 118, '#1C130D')}
    ${ring('tripa', 96, '#14100D')}
    <g fill="#231811" stroke="#C5A059" stroke-opacity=".4" class="${active === 'tripa' ? 'leaves on' : 'leaves'}">
      <path d="M160 78c30 6 52 30 54 58-22 8-46 2-58-18-6-12-4-28 4-40z"/>
      <path d="M100 150c6-30 30-50 58-52 6 22-2 46-22 58-12 6-26 4-36-6z"/>
      <path d="M126 232c-18-22-18-54-2-76 22 8 36 28 34 52-2 12-14 22-32 24z"/>
      <path d="M222 206c-24 16-56 14-76-4 10-22 32-34 54-30 12 4 20 16 22 34z"/>
      <circle cx="166" cy="158" r="20" fill="#3A2618"/>
    </g>
  </svg>`;
}

export function render({ query }) {
  const active = anatomy[query.layer] ? query.layer : 'capa';
  const a = anatomy[active];

  const html = `
  ${pageHeader({ kicker: 'The Guide', title: 'Know the leaf', lede: 'How a cigar is built, where it comes from and how to enjoy it.' })}

  <nav class="chips jump" aria-label="Guide sections">
    <a class="chip" href="#/guide" data-jump="anatomy">Anatomy</a>
    <a class="chip" href="#/guide" data-jump="sizes">Sizes</a>
    <a class="chip" href="#/guide" data-jump="terroir">Terroir</a>
    <a class="chip" href="#/guide" data-jump="pairing">Pairing</a>
    <a class="chip" href="#/guide" data-jump="ritual">Ritual</a>
  </nav>

  <section class="section" id="anatomy">
    <div class="section-head"><h2>Anatomy</h2><p class="muted small">Three leaves, each with its own job.</p></div>
    <div class="two-col">
      <div class="card center">${crossSection(active)}</div>
      <div class="stack">
        <div class="segmented" role="tablist">
          ${Object.entries(anatomy).map(([k, v]) => `<a role="tab" aria-selected="${k === active}" class="${k === active ? 'on' : ''}" href="#/guide?layer=${k}" data-replace>${esc(v.short)}</a>`).join('')}
        </div>
        <div class="card">
          ${eyebrow(a.step)}
          <h3>${esc(a.title)}</h3>
          <p class="serif">${esc(a.subtitle)}</p>
          <p class="muted">${esc(a.description)}</p>
          <dl class="kv three">${a.metrics.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        </div>
      </div>
    </div>
  </section>

  <section class="section" id="sizes">
    <div class="section-head"><h2>Sizes, to scale</h2><p class="muted small">Cuban factory names (vitolas de galera) with a well-known example of each.</p></div>
    <div class="rows">
      ${SIZE_CHART.map(([label, id]) => {
        const c = getCigar(id);
        return c ? `<a class="size-row" href="#/cigar/${c.id}">
          ${cigarSVG(c, { span: 200 })}
          <div class="size-row-text"><span class="strong">${esc(label)}</span><span class="muted small">${c.length} mm · ${inches(c.length)} × ${c.ring} — ${esc(c.house.name)} ${esc(c.name)}</span></div>
        </a>` : '';
      }).join('')}
    </div>
  </section>

  <section class="section" id="terroir">
    <div class="section-head"><h2>Terroir</h2><p class="muted small">Soil and climate shape the leaf before any blender does.</p></div>
    <div class="grid">
      ${terroir.map(t => `<a class="card terroir" href="#/houses?origin=${encodeURIComponent(t.origin)}">
        <div class="house-card-top"><span class="micro gold">${esc(t.zone)}</span><span class="micro muted">${esc(t.lat)}</span></div>
        <h3>${esc(t.origin)}</h3>
        <p class="serif">${esc(t.line)}</p>
        <p class="muted small">${esc(t.text)}</p>
        <dl class="kv">
          <div><dt>Soil</dt><dd>${esc(t.soil)}</dd></div>
          <div><dt>Leaf</dt><dd>${esc(t.leaf)}</dd></div>
          <div><dt>Body</dt><dd>${esc(t.body)}</dd></div>
        </dl>
        <span class="link">${(n => `${n} ${n === 1 ? 'house' : 'houses'}`)(houses.filter(h => h.origin === t.origin).length)} ${icon('chevron')}</span>
      </a>`).join('')}
    </div>
  </section>

  <section class="section" id="pairing">
    <div class="section-head"><h2>Pairing</h2><p class="muted small">Match the weight of the drink to the weight of the smoke.</p></div>
    <div class="grid">
      ${pairings.map(p => `<div class="card">
        ${eyebrow(p.profile)}
        <h3>${esc(p.pour)}</h3>
        <p class="muted small">${esc(p.text)}</p>
      </div>`).join('')}
    </div>
  </section>

  <section class="section" id="ritual">
    <div class="section-head"><h2>The ritual</h2></div>
    <ol class="steps">
      ${ritual.map((r, i) => `<li><span class="step-n">${String(i + 1).padStart(2, '0')}</span><div><h3>${esc(r.title)}</h3><p class="muted">${esc(r.text)}</p></div></li>`).join('')}
    </ol>
  </section>

  <p class="muted micro center pad">Benchmark Cigar is an independent reference for adults of legal smoking age. It sells nothing and is not affiliated with any brand shown. Smoking is harmful to health.</p>`;

  return { title: 'Guide', html };
}

export function mount(root) {
  root.querySelectorAll('[data-jump]').forEach(a =>
    a.addEventListener('click', e => {
      e.preventDefault();
      document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    })
  );
}
