// Run before every push:  node scripts/check.mjs
// Fails (exit 1) if the catalogue data or the offline file list is inconsistent.

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { houses, cigars, collections, getCigar, ORIGINS, SHAPES, SHADES, inches, smokeMinutes } from '../js/data/index.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const errors = [];
const fail = msg => errors.push(msg);
const need = (cond, msg) => cond || fail(msg);

// ---- Catalogue ------------------------------------------------------------
const houseIds = new Set();
const cigarIds = new Set();
for (const h of houses) {
  const at = `house "${h.id}"`;
  need(/^[a-z0-9-]+$/.test(h.id || ''), `${at}: id must be lowercase letters, digits and dashes`);
  need(!houseIds.has(h.id), `${at}: duplicate house id`);
  houseIds.add(h.id);
  for (const key of ['name', 'region', 'tagline', 'story', 'maker', 'pairing']) need(typeof h[key] === 'string' && h[key].trim(), `${at}: missing ${key}`);
  need(ORIGINS.includes(h.origin), `${at}: unknown origin "${h.origin}"`);
  need(Number.isInteger(h.founded) && h.founded > 1700 && h.founded <= new Date().getFullYear(), `${at}: implausible founding year ${h.founded}`);
  need(Number.isInteger(h.strength) && h.strength >= 1 && h.strength <= 5, `${at}: strength must be 1–5`);
  need([1, 2, 3].includes(h.prestige), `${at}: prestige must be 1, 2 or 3`);
  need(h.blend && h.blend.wrapper && h.blend.binder && h.blend.filler, `${at}: blend needs wrapper, binder and filler`);
  need(h.band && h.band.a && h.band.b && h.band.c, `${at}: band needs colours a, b and c`);
  const notes = Object.values(h.notes || {});
  need(notes.length === 6 && notes.every(n => n >= 0 && n <= 100), `${at}: notes must be six values from 0 to 100`);
  need(Array.isArray(h.vitolas) && h.vitolas.length > 0, `${at}: needs at least one vitola`);
  need((h.vitolas || []).filter(v => v.flagship).length === 1, `${at}: needs exactly one flagship`);

  for (const v of h.vitolas || []) {
    const vat = `cigar "${v.id}"`;
    need(/^[a-z0-9-]+$/.test(v.id || ''), `${vat}: id must be lowercase letters, digits and dashes`);
    need(!cigarIds.has(v.id), `${vat}: duplicate cigar id`);
    cigarIds.add(v.id);
    need(typeof v.name === 'string' && v.name.trim(), `${vat}: missing name`);
    need(typeof v.note === 'string' && v.note.trim(), `${vat}: missing note`);
    need(Number.isFinite(v.length) && v.length >= 80 && v.length <= 200, `${vat}: length ${v.length} mm is outside 80–200 (drawings assume 200 mm max)`);
    need(Number.isInteger(v.ring) && v.ring >= 26 && v.ring <= 70, `${vat}: ring gauge ${v.ring} is outside 26–70`);
    need(v.shape in SHAPES, `${vat}: unknown shape "${v.shape}"`);
    need(v.shade in SHADES, `${vat}: unknown shade "${v.shade}"`);
    need(v.year === undefined || (Number.isInteger(v.year) && v.year >= h.founded - 1 && v.year <= new Date().getFullYear()), `${vat}: year ${v.year} is before the house was founded or in the future`);
  }
}
need(cigars.length === cigarIds.size, 'cigar index size does not match the number of unique ids');

// ---- References to cigars -------------------------------------------------
for (const col of collections) {
  need(col.cigars.length > 0, `collection "${col.id}" is empty`);
  for (const id of col.cigars) need(getCigar(id), `collection "${col.id}" references unknown cigar "${id}"`);
}
const walk = dir => readdirSync(dir).flatMap(name => {
  const p = join(dir, name);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
for (const file of walk(join(root, 'js/views'))) {
  const src = readFileSync(file, 'utf8');
  // Any quoted id that looks like "<house>-<something>" and starts with a known house prefix.
  for (const [, id] of src.matchAll(/['"]((?:cohiba|trinidad|montecristo|partagas|ryj|hoyo|upmann|bolivar|allones|punch|cuaba|sancristobal|quai|robaina|padron|fuente|davidoff|oliva|liga|ashton|myfather|plasencia|camacho)-[a-z0-9-]+)['"]/g)) {
    need(getCigar(id), `${relative(root, file)} references unknown cigar "${id}"`);
  }
}

// ---- Derived values -------------------------------------------------------
need(inches(127) === '5″', `inches(127) should be 5″, got ${inches(127)}`);
need(inches(124) === '4⅞″', `inches(124) should be 4⅞″, got ${inches(124)}`);
need(smokeMinutes({ length: 124, ring: 50 }) === 55, 'smokeMinutes for a robusto should be 55');

// ---- Offline file list ----------------------------------------------------
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
const listed = new Set([...sw.matchAll(/'\.\/([^']+)'/g)].map(m => m[1]));
const expected = [
  'index.html', 'manifest.webmanifest',
  ...walk(join(root, 'css')), ...walk(join(root, 'js')), ...walk(join(root, 'assets'))
].map(p => (p.startsWith(root) ? relative(root, p) : p)).filter(p => !p.endsWith('.DS_Store') && p !== 'assets/og.png');
for (const f of expected) need(listed.has(f), `sw.js does not precache ${f}`);
for (const f of listed) need(expected.includes(f), `sw.js precaches ${f}, which does not exist`);

// ---- Result ---------------------------------------------------------------
if (errors.length) {
  console.error(`✗ ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n` + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ ${houses.length} houses, ${cigars.length} cigars, ${collections.length} collections, ${listed.size} offline files — all consistent`);
