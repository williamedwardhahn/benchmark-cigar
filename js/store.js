// Personal data (humidor, wishlist, tasting journal, preferences).
// Everything lives in this browser's localStorage. Swap `load`/`save` for a
// remote backend later without touching the views.

const KEY = 'benchmark.v1';
const LEGACY_KEY = 'atelier.v1'; // name used before the rebrand
const defaults = () => ({ ageOk: false, units: 'metric', humidor: {}, wishlist: [], journal: [] });

function load() {
  try {
    return { ...defaults(), ...JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || '{}') };
  } catch {
    return defaults();
  }
}

let state = load();
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode or full storage: keep working in memory */
  }
  listeners.forEach(fn => fn(state));
}

export const store = {
  get: () => state,
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  confirmAge() {
    state.ageOk = true;
    save();
  },
  toggleUnits() {
    state.units = state.units === 'metric' ? 'imperial' : 'metric';
    save();
  },

  // Humidor
  count: id => state.humidor[id] || 0,
  adjust(id, delta) {
    const next = Math.max(0, (state.humidor[id] || 0) + delta);
    if (next) state.humidor[id] = next;
    else delete state.humidor[id];
    save();
  },
  humidorTotal: () => Object.values(state.humidor).reduce((a, b) => a + b, 0),

  // Wishlist
  wished: id => state.wishlist.includes(id),
  toggleWish(id) {
    state.wishlist = store.wished(id) ? state.wishlist.filter(x => x !== id) : [id, ...state.wishlist];
    save();
  },

  // Journal
  entriesFor: id => state.journal.filter(e => e.cigarId === id),
  addEntry(entry) {
    state.journal = [{ id: Date.now().toString(36), ...entry }, ...state.journal];
    save();
  },
  removeEntry(id) {
    state.journal = state.journal.filter(e => e.id !== id);
    save();
  },

  // Backup
  exportJSON: () => JSON.stringify({ app: 'benchmark-cigar', version: 1, exported: new Date().toISOString(), ...state }, null, 2),
  importJSON(text) {
    const data = JSON.parse(text);
    if (data.app !== 'benchmark-cigar' && data.app !== 'atelier') throw new Error('Not a Benchmark Cigar backup file');
    state = {
      ...defaults(),
      ageOk: state.ageOk,
      units: data.units === 'imperial' ? 'imperial' : 'metric',
      humidor: typeof data.humidor === 'object' && data.humidor ? data.humidor : {},
      wishlist: Array.isArray(data.wishlist) ? data.wishlist : [],
      journal: Array.isArray(data.journal) ? data.journal : []
    };
    save();
  }
};
