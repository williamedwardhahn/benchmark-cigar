import { houses, cigars, collections, getCigar, ORIGINS } from '../data/index.js';
import { store } from '../store.js';
import { cigarSVG } from '../components/cigar.js';
import { esc, eyebrow, cigarCard, icon } from '../ui.js';

const plural = n => `${n} ${n === 1 ? 'house' : 'houses'}`;

export function render() {
  // The hero is our own band on a robusto, not another maker's cigar.
  const hero = { label: 'A cigar wearing the Benchmark band', name: 'Benchmark', length: 127, ring: 50, shape: 'parejo', shade: 'colorado-maduro', band: { a: '#121212', b: '#C5A059', c: '#C5A059', mark: true } };
  const behike = ['cohiba-bhk-52', 'cohiba-bhk-54', 'cohiba-bhk-56'].map(getCigar);
  const cuban = houses.filter(h => h.origin === 'Cuba').length;
  const inHumidor = store.humidorTotal();

  const html = `
  <section class="hero">
    ${eyebrow('Benchmark Cigar')}
    <h1 class="display">Crafted by Time.<br><em>Perfected by Hand.</em></h1>
    <p class="lede">The great cigar houses of Cuba and beyond: every flagship drawn to scale, with a humidor and tasting journal of your own.</p>
    <div class="hero-art">${cigarSVG(hero)}</div>
    <div class="hero-cta">
      <a class="btn" href="#/houses">Explore the houses</a>
      <a class="btn ghost" href="#/guide">Read the guide</a>
    </div>
    <dl class="stats">
      <div><dt>${houses.length}</dt><dd>Houses</dd></div>
      <div><dt>${cuban}</dt><dd>Cuban marques</dd></div>
      <div><dt>${cigars.length}</dt><dd>Cigars</dd></div>
    </dl>
  </section>

  <section class="section">
    <div class="spotlight">
      ${eyebrow('Reference spotlight — Cohiba')}
      <h2>Línea Behike</h2>
      <p class="serif">The rarest regular-production cigar in Cuba.</p>
      <p class="muted">Behike is Cohiba’s top line, launched in 2010 in three sizes. Its blend adds <strong>medio tiempo</strong>, a scarce leaf that grows above the ligero on only some sun-grown plants.</p>
      <div class="spotlight-list">
        ${behike.map(c => `<a href="#/cigar/${c.id}" class="spotlight-item">
          ${cigarSVG(c, { span: 170 })}
          <span><strong>${esc(c.name.replace('Behike ', ''))}</strong><span class="muted small">${c.length} mm × ${c.ring}</span></span>
        </a>`).join('')}
      </div>
      <a class="link" href="#/house/cohiba">All of Cohiba ${icon('chevron')}</a>
    </div>
  </section>

  ${inHumidor ? `<section class="section">
    <a class="banner" href="#/mine">
      <div><div class="micro gold">Your humidor</div><div class="strong">${inHumidor} cigar${inHumidor === 1 ? '' : 's'} resting</div></div>
      ${icon('chevron')}
    </a>
  </section>` : ''}

  ${collections.map(col => `
  <section class="section">
    <div class="section-head">
      <h2>${esc(col.title)}</h2>
      <p class="muted small">${esc(col.blurb)}</p>
    </div>
    <div class="carousel">
      ${col.cigars.map(getCigar).filter(Boolean).map(cigarCard).join('')}
    </div>
  </section>`).join('')}

  <section class="section">
    <div class="section-head"><h2>By origin</h2></div>
    <div class="origin-grid">
      ${ORIGINS.map(o => `<a class="origin-tile" href="#/houses?origin=${encodeURIComponent(o)}">
        <span class="strong">${esc(o)}</span>
        <span class="muted small">${plural(houses.filter(h => h.origin === o).length)}</span>
      </a>`).join('')}
    </div>
  </section>`;

  return { title: '', html };
}
