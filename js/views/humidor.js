import { getCigar } from '../data/index.js';
import { store } from '../store.js';
import { pageHeader, cigarRow, emptyState, icon } from '../ui.js';

export function render({ query }) {
  const tab = query.tab === 'wishlist' ? 'wishlist' : 'humidor';
  const state = store.get();
  const owned = Object.keys(state.humidor).map(getCigar).filter(Boolean);
  const wished = state.wishlist.map(getCigar).filter(Boolean);
  const total = store.humidorTotal();
  const houses = new Set(owned.map(c => c.house.id)).size;

  const stepper = c => `<span class="mini-stepper" data-stop>
    <button data-action="adjust" data-id="${c.id}" data-delta="-1" aria-label="Remove one ${c.name}">${icon('minus')}</button>
    <strong>${store.count(c.id)}</strong>
    <button data-action="adjust" data-id="${c.id}" data-delta="1" aria-label="Add one ${c.name}">${icon('plus')}</button>
  </span>`;

  const html = `
  ${pageHeader({ kicker: 'Your collection', title: 'Humidor' })}

  <div class="segmented" role="tablist">
    <a role="tab" aria-selected="${tab === 'humidor'}" class="${tab === 'humidor' ? 'on' : ''}" href="#/humidor" data-replace>Resting <span class="muted">${total}</span></a>
    <a role="tab" aria-selected="${tab === 'wishlist'}" class="${tab === 'wishlist' ? 'on' : ''}" href="#/humidor?tab=wishlist" data-replace>Wishlist <span class="muted">${wished.length}</span></a>
  </div>

  ${tab === 'humidor' ? (owned.length ? `
    <dl class="stats left">
      <div><dt>${total}</dt><dd>Cigars</dd></div>
      <div><dt>${owned.length}</dt><dd>Vitolas</dd></div>
      <div><dt>${houses}</dt><dd>Houses</dd></div>
    </dl>
    <div class="rows">${owned.map(c => cigarRow(c, { extra: stepper(c) })).join('')}</div>`
    : emptyState('Your humidor is empty.', 'Open any cigar and tap + to add it here.', '#/houses', 'Browse the houses'))
  : (wished.length ? `<div class="rows">${wished.map(c => cigarRow(c)).join('')}</div>`
    : emptyState('Nothing on your wishlist yet.', 'Tap the heart on any cigar to save it for later.', '#/', 'Discover cigars'))}

  <p class="muted micro center pad">Saved on this device only. Back it up from the Journal tab.</p>`;

  return { title: 'Humidor', html };
}
