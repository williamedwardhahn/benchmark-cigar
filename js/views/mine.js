// "My Cigars": the humidor, wishlist and tasting journal in one place.

import { getCigar } from '../data/index.js';
import { store } from '../store.js';
import { esc, pageHeader, cigarRow, emptyState, icon, fmtDate } from '../ui.js';
import { stars } from './cigar.js';

const TABS = ['humidor', 'wishlist', 'journal'];

function humidorPanel(owned) {
  if (!owned.length) return emptyState('Your humidor is empty.', 'Open any cigar and tap + to add it here.', '#/houses', 'Browse the houses');
  const stepper = c => `<span class="mini-stepper" role="group" aria-label="${esc(c.name)} in humidor">
    <button data-action="adjust" data-id="${c.id}" data-delta="-1" aria-label="Remove one ${esc(c.name)}">${icon('minus')}</button>
    <strong aria-live="polite">${store.count(c.id)}</strong>
    <button data-action="adjust" data-id="${c.id}" data-delta="1" aria-label="Add one ${esc(c.name)}">${icon('plus')}</button>
  </span>`;
  return `
    <dl class="stats left">
      <div><dt>${store.humidorTotal()}</dt><dd>Cigars</dd></div>
      <div><dt>${owned.length}</dt><dd>Vitolas</dd></div>
      <div><dt>${new Set(owned.map(c => c.house.id)).size}</dt><dd>Houses</dd></div>
    </dl>
    <div class="rows">${owned.map(c => cigarRow(c, { extra: stepper(c) })).join('')}</div>`;
}

function wishlistPanel(wished) {
  return wished.length
    ? `<div class="rows">${wished.map(c => cigarRow(c)).join('')}</div>`
    : emptyState('Nothing on your wishlist yet.', 'Tap the heart on any cigar to save it for later.', '#/', 'Discover cigars');
}

function journalPanel(journal) {
  const avg = journal.length ? (journal.reduce((a, e) => a + e.rating, 0) / journal.length).toFixed(1) : '—';
  return `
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
              <a href="${c ? `#/cigar/${c.id}` : '#/mine?tab=journal'}">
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
    : emptyState('No tastings yet.', 'Record what you smoked, what you drank with it and what you thought.')}`;
}

export function render({ query }) {
  const tab = TABS.includes(query.tab) ? query.tab : 'humidor';
  const state = store.get();
  const owned = Object.keys(state.humidor).map(getCigar).filter(Boolean);
  const wished = state.wishlist.map(getCigar).filter(Boolean);

  const seg = (key, label, count) =>
    `<a role="tab" id="tab-${key}" aria-selected="${tab === key}" class="${tab === key ? 'on' : ''}" href="#/mine${key === 'humidor' ? '' : `?tab=${key}`}" data-replace>${label} <span class="muted">${count}</span></a>`;

  const html = `
  ${pageHeader({ kicker: 'Your collection', title: 'My Cigars' })}

  <div class="segmented" role="tablist" aria-label="My cigars">
    ${seg('humidor', 'Humidor', store.humidorTotal())}
    ${seg('wishlist', 'Wishlist', wished.length)}
    ${seg('journal', 'Journal', state.journal.length)}
  </div>

  <div role="tabpanel" aria-labelledby="tab-${tab}">
    ${tab === 'humidor' ? humidorPanel(owned) : tab === 'wishlist' ? wishlistPanel(wished) : journalPanel(state.journal)}
  </div>

  <section class="section">
    <div class="card">
      <p class="eyebrow">Your data</p>
      <p class="muted small">Your humidor, wishlist and journal are stored only in this browser. Export a backup to keep them safe or move them to another device.</p>
      <div class="btn-row">
        <button class="btn ghost" data-action="export">Export backup</button>
        <label class="btn ghost">Import backup<input type="file" accept="application/json,.json" data-import hidden></label>
        <button class="btn ghost" data-action="units">Units: ${state.units === 'metric' ? 'mm' : 'inches'}</button>
      </div>
    </div>
  </section>`;

  return { title: 'My Cigars', html };
}
