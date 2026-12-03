// Draws a cigar as inline SVG, to scale. One SVG unit = one millimetre, so two
// drawings rendered at the same `span` can be compared by eye.

import { diameterMm } from '../data/index.js';

const SHADE_COLORS = {
  claro: ['#C9A46A', '#A9824A', '#7E5E33'],
  'colorado-claro': ['#B5834A', '#93622F', '#6A4320'],
  colorado: ['#9A6436', '#7A4A24', '#553016'],
  'colorado-maduro': ['#7C4C28', '#5E361A', '#3E220F'],
  maduro: ['#56351E', '#3E2413', '#27160A'],
  oscuro: ['#3A2416', '#28170D', '#170C06']
};

let uid = 0;

function outline(shape, L, D, pressed) {
  const m = D / 2;
  const f = n => n.toFixed(2);
  switch (shape) {
    case 'piramide': {
      const a = L * 0.66, hw = D * 0.2;
      return `M0,0 H${f(a)} C${f(a + (L - a) * 0.45)},0 ${f(L - 3)},${f(m - hw)} ${f(L - 1)},${f(m - hw)} Q${f(L)},${f(m - hw)} ${f(L)},${f(m)} Q${f(L)},${f(m + hw)} ${f(L - 1)},${f(m + hw)} C${f(L - 3)},${f(m + hw)} ${f(a + (L - a) * 0.45)},${f(D)} ${f(a)},${f(D)} H0 Z`;
    }
    case 'belicoso': {
      const a = L * 0.8, hw = D * 0.2;
      return `M0,0 H${f(a)} C${f(a + (L - a) * 0.5)},0 ${f(L - 2.5)},${f(m - hw)} ${f(L - 1)},${f(m - hw)} Q${f(L)},${f(m - hw)} ${f(L)},${f(m)} Q${f(L)},${f(m + hw)} ${f(L - 1)},${f(m + hw)} C${f(L - 2.5)},${f(m + hw)} ${f(a + (L - a) * 0.5)},${f(D)} ${f(a)},${f(D)} H0 Z`;
    }
    case 'perfecto': {
      const fw = D * 0.22, hw = D * 0.18, a = L * 0.26, b = L * 0.62;
      return `M0,${f(m - fw)} C${f(a * 0.5)},${f(m - fw)} ${f(a * 0.6)},0 ${f(a)},0 H${f(b)} C${f(b + (L - b) * 0.5)},0 ${f(L - 3)},${f(m - hw)} ${f(L - 1)},${f(m - hw)} Q${f(L)},${f(m - hw)} ${f(L)},${f(m)} Q${f(L)},${f(m + hw)} ${f(L - 1)},${f(m + hw)} C${f(L - 3)},${f(m + hw)} ${f(b + (L - b) * 0.5)},${f(D)} ${f(b)},${f(D)} H${f(a)} C${f(a * 0.6)},${f(D)} ${f(a * 0.5)},${f(m + fw)} 0,${f(m + fw)} Z`;
    }
    case 'salomon': {
      // Nipple foot, wide bulb, then a long taper to the head.
      const fw = D * 0.16, hw = D * 0.17, a = L * 0.2, t = D * 0.14;
      return `M0,${f(m - fw)} H${f(L * 0.04)} C${f(a * 0.5)},${f(m - fw)} ${f(a * 0.55)},0 ${f(a)},0 C${f(L * 0.42)},0 ${f(L * 0.55)},${f(t)} ${f(L * 0.72)},${f(t * 1.3)} C${f(L * 0.86)},${f(t * 1.7)} ${f(L - 3)},${f(m - hw)} ${f(L - 1)},${f(m - hw)} Q${f(L)},${f(m - hw)} ${f(L)},${f(m)} Q${f(L)},${f(m + hw)} ${f(L - 1)},${f(m + hw)} C${f(L - 3)},${f(m + hw)} ${f(L * 0.86)},${f(D - t * 1.7)} ${f(L * 0.72)},${f(D - t * 1.3)} C${f(L * 0.55)},${f(D - t)} ${f(L * 0.42)},${f(D)} ${f(a)},${f(D)} C${f(a * 0.55)},${f(D)} ${f(a * 0.5)},${f(m + fw)} ${f(L * 0.04)},${f(m + fw)} H0 Z`;
    }
    default: {
      // Parejo. A box press keeps the head squarer.
      const r = pressed ? D * 0.22 : D * 0.46;
      return `M0,0 H${f(L - r)} Q${f(L)},0 ${f(L)},${f(Math.min(m, r))} V${f(D - Math.min(m, r))} Q${f(L)},${f(D)} ${f(L - r)},${f(D)} H0 Z`;
    }
  }
}

/**
 * @param {object} c     cigar (needs length, ring, shape, shade, band, house.band)
 * @param {object} opts  span: millimetres the full drawing width represents (default: the cigar itself)
 */
export function cigarSVG(c, { span, cls = '' } = {}) {
  const id = `cg${++uid}`;
  const L = c.length;
  const D = diameterMm(c.ring);
  const pad = 3;
  const W = Math.max(span || 0, L) + pad * 2;
  const H = D + pad * 2 + 2;
  const [hi, mid, lo] = SHADE_COLORS[c.shade] || SHADE_COLORS.colorado;
  const band = c.band || c.house?.band || { a: '#C5A059', b: '#111', c: '#fff' };
  const d = outline(c.shape, L, D, c.pressed);

  // Band sits near the head, on the straight part of the body.
  const tapered = c.shape === 'piramide' || c.shape === 'perfecto' || c.shape === 'salomon';
  const bw = Math.min(Math.max(D * 0.85, 12), 17);
  const bandEnd = c.shape === 'salomon' ? L * 0.5 : tapered ? L * 0.62 : c.shape === 'belicoso' ? L * 0.76 : L - Math.max(D * 0.95, 14);
  const bx = bandEnd - bw;

  // Wrapper seam lines, spiralling from foot to head.
  let veins = '';
  for (let x = -D; x < L; x += 21) {
    veins += `<path d="M${x.toFixed(1)},0 C${(x + D * 0.5).toFixed(1)},${(D * 0.4).toFixed(1)} ${(x + D * 0.9).toFixed(1)},${(D * 0.7).toFixed(1)} ${(x + D * 1.5).toFixed(1)},${D.toFixed(1)}"/>`;
  }

  const pigtail = c.shape === 'pigtail'
    ? `<path d="M${L - 0.3},${D / 2} q2.2,-2.6 3.6,-0.4 q0.9,1.9 -1.4,1.5" fill="none" stroke="${mid}" stroke-width="1.5" stroke-linecap="round"/>`
    : '';

  return `<svg class="cigar-svg ${cls}" viewBox="${-pad} ${-pad - 1} ${W.toFixed(1)} ${H.toFixed(1)}" role="img" aria-label="${c.label || `${c.name}, ${c.length} millimetres by ${c.ring} ring gauge`}" preserveAspectRatio="xMinYMid meet">
  <defs>
    <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${mid}"/><stop offset=".28" stop-color="${hi}"/><stop offset=".62" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/>
    </linearGradient>
    <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".35" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".38"/>
    </linearGradient>
    <clipPath id="${id}c"><path d="${d}"/></clipPath>
  </defs>
  <ellipse cx="${L / 2}" cy="${D + 1.6}" rx="${L * 0.48}" ry="1.4" fill="#000" opacity=".55"/>
  ${pigtail}
  <path d="${d}" fill="url(#${id}w)"/>
  <g clip-path="url(#${id}c)">
    <g fill="none" stroke="${lo}" stroke-width=".35" opacity=".55">${veins}</g>
    <rect x="0" y="0" width="1.4" height="${D}" fill="#1a0f08" opacity=".7"/>
    <rect x="${bx.toFixed(1)}" y="-1" width="${bw.toFixed(1)}" height="${D + 2}" fill="${band.a}"/>
    <rect x="${bx.toFixed(1)}" y="-1" width="${(bw * 0.14).toFixed(1)}" height="${D + 2}" fill="${band.b}"/>
    <rect x="${(bx + bw * 0.86).toFixed(1)}" y="-1" width="${(bw * 0.14).toFixed(1)}" height="${D + 2}" fill="${band.b}"/>
    ${band.mark
      ? `<g transform="translate(${(bx + bw / 2).toFixed(1)} ${(D / 2).toFixed(1)}) scale(${(Math.min(bw * 0.62, D * 0.6) / 14).toFixed(3)})" fill="none" stroke="${band.c}" stroke-width="1.7" stroke-linecap="round"><path d="M-7,-5.5h14M0,-5.500v11.500M0,-5.500L-5.200,5.500M0,-5.500L5.200,5.500"/></g>`
      : `<ellipse cx="${(bx + bw / 2).toFixed(1)}" cy="${(D * 0.46).toFixed(1)}" rx="${(bw * 0.2).toFixed(1)}" ry="${(D * 0.2).toFixed(1)}" fill="${band.c}" stroke="${band.b}" stroke-width=".5"/>`}
    <rect x="${bx.toFixed(1)}" y="-1" width="${bw.toFixed(1)}" height="${D + 2}" fill="url(#${id}s)"/>
  </g>
</svg>`;
}
