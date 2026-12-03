import { houses, getCigar } from '../data/index.js';
import { store } from '../store.js';
import { esc, pageHeader, backBar, emptyState, icon, fmtDate, size } from '../ui.js';
import { cigarSVG } from '../components/cigar.js';
import { stars } from './cigar.js';

export function render() {
  const { journal, units } = store.get();
  const avg = journal.length ? (journal.reduce((a, e) => a + e.rating, 0) / journal.length).toFixed(1) : '—';

  const html = `
  ${pageHeader({ kicker: 'Your notes', title: 'Journal' })}
  <a class="btn block" href="#/log">${icon('pen')}<span>Log a tasting</span></a>

  ${journal.length ? `
    <dl class="stats left">
      <div><dt>${journal.length}</dt><dd>Tastings</dd></div>
      <div><dt>${avg}</dt><dd>Average</dd></div>
      <div><dt>${new Set(journal.map(e => e.cigarId)).size}</dt><dd>Cigars tried</dd></div>
    </dl>
    <div class="rows">
      ${journal.map(e => {
        const c = getCigar(e.cigarId);
        return `<article class="entry">
          <div class="entry-top">
            <a href="${c ? `#/cigar/${c.id}` : '#/journal'}">
              <div class="micro gold">${esc(c ? c.house.name : 'Unknown')}</div>
              <div class="strong">${esc(c ? c.name : e.cigarId)}</div>
            </a>
            <button class="icon-only" data-action="delete-entry" data-id="${esc(e.id)}" aria-label="Delete this tasting">${icon('trash')}</button>
          </div>
          <div class="entry-top">${stars(e.rating)}<span class="muted small">${esc(fmtDate(e.date))}</span></div>
          ${e.pairing ? `<p class="muted small">With ${esc(e.pairing)}</p>` : ''}
          ${e.notes ? `<p>${esc(e.notes)}</p>` : ''}
        </article>`;
      }).join('')}
    </div>`
  : emptyState('No tastings yet.', 'Record what you smoked, what you drank with it and what you thought.')}

  <section class="section">
    <div class="card">
      <p class="eyebrow">Your data</p>
      <p class="muted small">Your humidor, wishlist and journal are stored only in this browser. Export a backup to keep them safe or move them to another device.</p>
      <div class="btn-row">
        <button class="btn ghost" data-action="export">Export backup</button>
        <label class="btn ghost">Import backup<input type="file" accept="application/json,.json" data-import hidden></label>
        <button class="btn ghost" data-action="units">Units: ${units === 'metric' ? 'mm' : 'inches'}</button>
      </div>
    </div>
  </section>`;

  return { title: 'Journal', html };
}

// ---- Log a tasting --------------------------------------------------------

export function renderLog({ params }) {
  const chosen = params.id ? getCigar(params.id) : null;
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const have = chosen ? store.count(chosen.id) : 0;

  const html = `
  ${backBar(chosen ? `#/cigar/${chosen.id}` : '#/journal', chosen ? chosen.name : 'Journal')}
  ${pageHeader({ kicker: 'Journal', title: 'Log a tasting' })}

  ${chosen ? `<div class="cigar-stage small">${cigarSVG(chosen)}</div>` : ''}

  <form class="form" data-form="log" novalidate>
    <label class="field">
      <span>Cigar</span>
      <select name="cigarId" required>
        ${chosen ? '' : '<option value="">Choose a cigar…</option>'}
        ${houses.map(h => `<optgroup label="${esc(h.name)}">
          ${h.vitolas.map(v => `<option value="${v.id}" ${chosen?.id === v.id ? 'selected' : ''}>${esc(v.name)} — ${esc(size(v))}</option>`).join('')}
        </optgroup>`).join('')}
      </select>
    </label>

    <fieldset class="field">
      <legend>Rating</legend>
      <div class="star-input">
        ${[5, 4, 3, 2, 1].map(n => `<input type="radio" name="rating" id="r${n}" value="${n}" ${n === 4 ? 'checked' : ''}><label for="r${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</label>`).join('')}
      </div>
    </fieldset>

    <label class="field">
      <span>Date</span>
      <input type="date" name="date" value="${iso}" max="${iso}" required>
    </label>

    <label class="field">
      <span>Paired with <em class="muted">optional</em></span>
      <input type="text" name="pairing" maxlength="80" placeholder="${esc(chosen ? chosen.house.pairing : 'Rum, coffee, whisky…')}">
    </label>

    <label class="field">
      <span>Notes <em class="muted">optional</em></span>
      <textarea name="notes" rows="4" maxlength="1000" placeholder="Draw, burn, flavours, how it changed…"></textarea>
    </label>

    ${have ? `<label class="check"><input type="checkbox" name="fromHumidor" checked><span>Take one from my humidor (${have} resting)</span></label>` : ''}

    <p class="form-error" role="alert" hidden></p>
    <button class="btn block" type="submit">Save tasting</button>
  </form>`;

  return { title: 'Log a tasting', html };
}
