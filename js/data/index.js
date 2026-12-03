// Single entry point for all catalogue data. Views import from here only,
// so new regions or data sources can be added without touching the views.

import { cuba } from './cuba.js';
import { newWorld } from './new-world.js';

export const STRENGTHS = ['', 'Mild', 'Mild-Medium', 'Medium', 'Medium-Full', 'Full'];
export const ORIGINS = ['Cuba', 'Nicaragua', 'Dominican Republic', 'Honduras'];

export const houses = [...cuba, ...newWorld].sort((a, b) => a.prestige - b.prestige || (a.origin === 'Cuba' ? -1 : 1) - (b.origin === 'Cuba' ? -1 : 1));

const houseById = new Map(houses.map(h => [h.id, h]));
const cigarById = new Map();
for (const h of houses) {
  for (const v of h.vitolas) {
    if (cigarById.has(v.id)) console.warn('Duplicate cigar id', v.id);
    cigarById.set(v.id, { ...v, house: h });
  }
}

export const cigars = [...cigarById.values()];
export const getHouse = id => houseById.get(id);
export const getCigar = id => cigarById.get(id);
export const flagshipOf = house => getCigar((house.vitolas.find(v => v.flagship) || house.vitolas[0]).id);

// ---- Derived values -------------------------------------------------------

export const inches = mm => {
  const total = Math.round((mm / 25.4) * 8);
  const whole = Math.floor(total / 8);
  const frac = total % 8;
  const map = { 1: '⅛', 2: '¼', 3: '⅜', 4: '½', 5: '⅝', 6: '¾', 7: '⅞' };
  return `${whole}${frac ? map[frac] : ''}″`;
};

export const diameterMm = ring => (ring / 64) * 25.4;

// Rough smoking time. A guide only: pace and construction change it a lot.
export const smokeMinutes = c => Math.round((c.length * c.ring * 0.009) / 5) * 5;

export const sizeLabel = c => `${c.length} mm × ${c.ring}`;
export const sizeLabelImperial = c => `${inches(c.length)} × ${c.ring}`;

export const SHAPES = {
  parejo: 'Parejo (straight)',
  pigtail: 'Parejo with pigtail cap',
  piramide: 'Pirámide (torpedo)',
  belicoso: 'Belicoso',
  perfecto: 'Perfecto (double figurado)',
  salomon: 'Salomón (double figurado)'
};

export const SHADES = {
  claro: 'Claro',
  'colorado-claro': 'Colorado claro',
  colorado: 'Colorado',
  'colorado-maduro': 'Colorado maduro',
  maduro: 'Maduro',
  oscuro: 'Oscuro'
};

// ---- Curated collections --------------------------------------------------

export const collections = [
  {
    id: 'pinnacle',
    title: 'The Pinnacle of Havana',
    blurb: 'The rarest and most coveted cigars Cuba produces.',
    cigars: ['cohiba-bhk-52', 'cohiba-bhk-54', 'cohiba-bhk-56', 'trinidad-fundadores', 'cohiba-talisman', 'montecristo-1935-leyenda', 'cohiba-siglo-vi', 'trinidad-esmeralda']
  },
  {
    id: 'benchmarks',
    title: 'Cuban Benchmarks',
    blurb: 'The reference cigar for each classic shape.',
    cigars: ['montecristo-no-2', 'partagas-serie-d-4', 'ryj-churchills', 'upmann-sir-winston', 'partagas-lusitanias', 'hoyo-epicure-2', 'bolivar-belicosos-finos', 'allones-specially-selected']
  },
  {
    id: 'new-world',
    title: 'New World Icons',
    blurb: 'The cigars that put Nicaragua and the Dominican Republic on equal footing.',
    cigars: ['padron-1964-exclusivo', 'fuente-opusx-perfecxion-x', 'davidoff-signature-2000', 'padron-1926-no-9', 'myfather-le-bijou-torpedo', 'oliva-melanio-figurado', 'liga-no-9-toro', 'plasencia-alma-fuerte-sixto']
  },
  {
    id: 'first',
    title: 'A Gentle Introduction',
    blurb: 'Mild, forgiving and full of flavour.',
    cigars: ['hoyo-epicure-2', 'quai-no-54', 'davidoff-signature-2000', 'ashton-classic-magnum', 'trinidad-reyes', 'upmann-magnum-46']
  },
  {
    id: 'short',
    title: 'Under Forty-Five Minutes',
    blurb: 'Serious cigars for when time is short.',
    cigars: ['trinidad-reyes', 'allones-small-club', 'sancristobal-el-principe', 'fuente-hemingway-short-story', 'quai-no-50', 'cohiba-siglo-ii']
  }
];

for (const col of collections) {
  for (const id of col.cigars) if (!cigarById.has(id)) console.warn('Collection', col.id, 'references unknown cigar', id);
}
