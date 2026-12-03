// Application shell: hash router, event delegation and global actions.
// To add a screen: create js/views/<name>.js exporting render(), then add a route below.

import { store } from './store.js';
import { toast, esc } from './ui.js';
import * as discover from './views/discover.js';
import * as housesView from './views/houses.js';
import * as houseView from './views/house.js';
import * as cigarView from './views/cigar.js';
import * as mine from './views/mine.js';
import * as journal from './views/journal.js';
import * as guide from './views/guide.js';
import * as search from './views/search.js';

const routes = [
  { path: /^\/?$/, tab: 'discover', view: discover },
  { path: /^\/houses$/, tab: 'houses', view: housesView },
  { path: /^\/house\/(?<id>[\w-]+)$/, tab: 'houses', view: houseView },
  { path: /^\/cigar\/(?<id>[\w-]+)$/, tab: 'houses', view: cigarView },
  { path: /^\/mine$/, tab: 'mine', view: mine },
  { path: /^\/log(?:\/(?<id>[\w-]+))?$/, tab: 'mine', view: { render: journal.renderLog } },
  { path: /^\/guide$/, tab: 'guide', view: guide },
  { path: /^\/search$/, tab: '', view: search }
];

const root = document.getElementById('view');
let currentPath = null;

// Addresses used before Humidor and Journal were merged into My Cigars.
const REDIRECTS = { '/humidor': '#/mine', '/journal': '#/mine?tab=journal' };

// A selector that finds the same control again after the view is redrawn.
function focusKey(el) {
  if (!el || el === document.body || !root.contains(el)) return null;
  if (el.id) return `#${CSS.escape(el.id)}`;
  const d = el.dataset;
  if (d.action) return `[data-action="${d.action}"]${d.id ? `[data-id="${CSS.escape(d.id)}"]` : ''}${d.delta ? `[data-delta="${d.delta}"]` : ''}`;
  if (el.matches('a[href]')) return `a[href="${CSS.escape(el.getAttribute('href'))}"]`;
  return null;
}

function parse() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const [path, qs = ''] = raw.split('?');
  const query = Object.fromEntries(new URLSearchParams(qs));
  return { path, query };
}

function render({ keepScroll = false } = {}) {
  const { path, query } = parse();
  if (REDIRECTS[path]) {
    history.replaceState(null, '', REDIRECTS[path]);
    return render({ keepScroll });
  }
  const refocus = focusKey(document.activeElement);
  const route = routes.find(r => r.path.test(path));
  const params = route ? path.match(route.path).groups || {} : {};
  const out = route ? route.view.render({ params, query }) : null;
  const scrollY = window.scrollY;

  if (!out) {
    root.innerHTML = `<div class="empty"><p class="serif big">That page isn’t in the archive.</p><a class="btn" href="#/">Back to Discover</a></div>`;
    document.title = 'Not found — Benchmark Cigar';
  } else {
    root.innerHTML = out.html;
    document.title = out.title ? `${out.title} — Benchmark Cigar` : 'Benchmark Cigar — a guide to the great cigar houses';
    route.view.mount?.(root);
  }

  document.querySelectorAll('[data-tab]').forEach(a => {
    const on = route && a.dataset.tab === route.tab;
    a.classList.toggle('on', !!on);
    if (on) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const samePage = path === currentPath;
  if (keepScroll || samePage) {
    window.scrollTo(0, scrollY);
    // Redrawing replaced the focused control: put focus back on its successor.
    if (refocus) {
      const next = root.querySelector(refocus);
      if (next && !next.disabled) next.focus({ preventScroll: true });
      else root.focus({ preventScroll: true });
    }
  } else {
    window.scrollTo(0, 0);
    // New screen: move focus to it so keyboard and screen-reader users start at the top.
    if (currentPath !== null) root.focus({ preventScroll: true });
    root.classList.remove('enter');
    void root.offsetWidth;
    root.classList.add('enter');
  }
  currentPath = path;
}

window.addEventListener('hashchange', () => render());
store.subscribe(() => render({ keepScroll: true }));

// ---- Actions --------------------------------------------------------------

const actions = {
  adjust(el) {
    store.adjust(el.dataset.id, Number(el.dataset.delta));
  },
  wish(el) {
    const was = store.wished(el.dataset.id);
    store.toggleWish(el.dataset.id);
    toast(was ? 'Removed from wishlist' : 'Added to wishlist');
  },
  units() {
    store.toggleUnits();
  },
  async share(el) {
    const data = { title: `${el.dataset.title} — Benchmark Cigar`, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(location.href);
        toast('Link copied');
      }
    } catch {
      /* share sheet dismissed */
    }
  },
  'delete-entry'(el) {
    if (confirm('Delete this tasting?')) {
      store.removeEntry(el.dataset.id);
      toast('Tasting deleted');
    }
  },
  export() {
    const blob = new Blob([store.exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `benchmark-cigar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  'confirm-age'() {
    store.confirmAge();
    document.getElementById('gate').hidden = true;
    document.documentElement.classList.remove('gated');
  }
};

document.addEventListener('click', e => {
  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    e.preventDefault();
    actions[actionEl.dataset.action]?.(actionEl);
    return;
  }
  // Filter and tab links replace the current history entry instead of adding one.
  const replace = e.target.closest('a[data-replace]');
  if (replace) {
    e.preventDefault();
    history.replaceState(null, '', replace.getAttribute('href'));
    render({ keepScroll: true });
  }
});

document.addEventListener('change', async e => {
  if (!e.target.matches('[data-import]')) return;
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    store.importJSON(await file.text());
    toast('Backup restored');
  } catch (err) {
    toast(`Could not import: ${err.message}`);
  }
});

document.addEventListener('submit', e => {
  const form = e.target.closest('[data-form="log"]');
  if (!form) return;
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const error = form.querySelector('.form-error');
  if (!data.cigarId || !data.date) {
    error.textContent = !data.cigarId ? 'Choose the cigar you smoked.' : 'Enter the date.';
    error.hidden = false;
    return;
  }
  const entry = {
    cigarId: data.cigarId,
    date: data.date,
    rating: Math.min(5, Math.max(1, Number(data.rating) || 3)),
    pairing: (data.pairing || '').trim(),
    notes: (data.notes || '').trim()
  };
  // Navigate first so the store's re-render lands on the journal.
  history.replaceState(null, '', '#/mine?tab=journal');
  if (data.fromHumidor && store.count(entry.cigarId) > 0) store.adjust(entry.cigarId, -1);
  store.addEntry(entry);
  toast('Tasting saved');
});

// ---- Boot -----------------------------------------------------------------

if (!store.get().ageOk) {
  document.getElementById('gate').hidden = false;
  document.documentElement.classList.add('gated');
}

render();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

window.addEventListener('error', e => console.error('Benchmark Cigar error:', esc(e.message)));
