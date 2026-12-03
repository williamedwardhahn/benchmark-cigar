// The form for recording a tasting. Entries are listed in views/mine.js.

import { houses, getCigar } from '../data/index.js';
import { store } from '../store.js';
import { esc, pageHeader, backBar, size } from '../ui.js';
import { cigarSVG } from '../components/cigar.js';

// ---- Log a tasting --------------------------------------------------------

export function renderLog({ params }) {
  const chosen = params.id ? getCigar(params.id) : null;
  const today = new Date();
  const iso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const have = chosen ? store.count(chosen.id) : 0;

  const html = `
  ${backBar(chosen ? `#/cigar/${chosen.id}` : '#/mine?tab=journal', chosen ? chosen.name : 'My Cigars')}
  ${pageHeader({ kicker: 'My Cigars', title: 'Log a tasting' })}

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
