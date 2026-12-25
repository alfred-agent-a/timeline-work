#!/usr/bin/env node
/**
 * Day 126: the world's land as about 5,000 small cells → src/data/land-cells.topo.json.
 *   NE_ADMIN1=/path/ne_10m_admin_1_states_provinces.geojson node scripts/build-land-cells.mjs
 * Cells are Natural Earth 1:10m districts (public domain): tiny ones are joined to a neighbour in the
 * same country, big ones are cut along winding lines. src/globe-fit.js uses them to give every roughly
 * sketched state a real coastline and natural borders. Only run again to change the cells themselves.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import clipping from 'polygon-clipping';
import { topology } from 'topojson-server';
import { feature, mergeArcs, neighbors, quantize } from 'topojson-client';
import { presimplify, simplify, sphericalTriangleArea } from 'topojson-simplify';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.NE_ADMIN1 || path.join(ROOT, '.cache/natural-earth/ne_10m_admin_1_states_provinces.geojson');
const MIN = 5000; // km²: smaller mainland districts are joined to a neighbour
const MAX = 32000; // km²: bigger ones are cut in two, again and again
const ISLAND = 250; // km²: smaller islands are left out
const KM2 = 12364;
const ringKm2 = (r) => {
  let s = 0;
  for (let i = 1; i < r.length; i++) s += (r[i][0] - r[i - 1][0]) * (r[i][1] + r[i - 1][1]);
  const lat = r.reduce((a, p) => a + p[1], 0) / r.length;
  return (Math.abs(s) / 2) * KM2 * Math.cos((lat * Math.PI) / 180);
};
const km2 = (p) => ringKm2(p[0]) - p.slice(1).reduce((a, h) => a + ringKm2(h), 0);
const snap = (p) => p.map((r) => r.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]));

// 1. Every district as separate pieces of land.
const pieces = [];
for (const f of JSON.parse(fs.readFileSync(SRC, 'utf8')).features) {
  if (!f.geometry || f.properties.adm0_a3 === 'ATA') continue;
  for (const p of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) if (km2(p) >= 20) pieces.push({ c: f.properties.adm0_a3, p: snap(p) });
}
let topo = topology({ u: { type: 'FeatureCollection', features: pieces.map(({ c, p }) => ({ type: 'Feature', properties: { c }, geometry: { type: 'Polygon', coordinates: p } })) } });
topo = simplify(presimplify(topo, sphericalTriangleArea), 25 / (6371 * 6371));
const G = topo.objects.u.geometries;

// 2. Join small neighbours, smallest first.
const near = neighbors(G);
const group = G.map((_, i) => i);
const find = (i) => (group[i] === i ? i : (group[i] = find(group[i])));
const size = pieces.map(({ p }) => km2(p));
const members = G.map((_, i) => [i]);
let again = true;
while (again) {
  again = false;
  for (const i of G.map((_, k) => k).filter((k) => find(k) === k && size[k] < MIN).sort((a, b) => size[a] - size[b])) {
    if (find(i) !== i || size[i] >= MIN) continue;
    const around = [...new Set(members[i].flatMap((m) => near[m]).map(find))].filter((j) => j !== i && pieces[j].c === pieces[i].c && size[i] + size[j] < MAX);
    if (!around.length) continue;
    const j = around.sort((a, b) => size[a] - size[b])[0];
    group[i] = j;
    size[j] += size[i];
    members[j].push(...members[i]);
    again = true;
  }
}
const joined = G.map((_, i) => i).filter((i) => find(i) === i && size[i] >= ISLAND)
  .flatMap((i) => feature(topo, mergeArcs(topo, members[i].map((m) => G[m]))).geometry.coordinates);

// 3. Cut big ones across their long side with a winding line.
function split(p, depth = 0) {
  if (km2(p) < MAX || depth > 9) return [p];
  const xs = p[0].map((q) => q[0]);
  const ys = p[0].map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const cy = (y0 + y1) / 2;
  const cos = Math.cos((cy * Math.PI) / 180);
  const wide = (x1 - x0) * cos > y1 - y0;
  // Cut at the median vertex-free centre: halve the box, nudged so cuts of neighbours don't line up.
  const at = wide ? (x0 + x1) / 2 + 0.06 * (x1 - x0) * Math.sin(cy * 7) : cy + 0.06 * (y1 - y0) * Math.sin(x0 * 7);
  const amp = Math.min(0.45, 0.07 * (wide ? (y1 - y0) : (x1 - x0) * cos));
  const [lo, hi] = wide ? [y0 - 1, y1 + 1] : [x0 - 1, x1 + 1];
  const n = Math.ceil((hi - lo) / 0.2);
  const tilt = 0.22 * Math.sin(at * 3 + depth);
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const t = lo + ((hi - lo) * i) / n;
    const off = at + tilt * (t - (lo + hi) / 2) * (wide ? 1 : 0.5) + (amp * (Math.sin(t * 1.9 + at) + 0.6 * Math.sin(t * 4.3 + at * 2) + 0.35 * Math.sin(t * 9.1))) / (wide ? cos : 1);
    return wide ? [off, t] : [t, off];
  });
  const far = wide ? [[-400, line[n][1]], [-400, line[0][1]]] : [[line[n][0], -200], [line[0][0], -200]];
  const side = snap([[...line, ...far, line[0]]]);
  const [a, b] = [clipping.intersection(p, side), clipping.difference(p, side)];
  return [...a, ...b].filter((q) => km2(q) > 1).flatMap((q) => split(snap(q), depth + 1));
}
const cut = joined.flatMap((p) => split(snap(p)));
// A cut ends on a border its neighbour doesn't know about: give the neighbour that corner too, or the border isn't shared.
const G5 = 0.1;
const grid = new Map();
for (const p of cut) for (const r of p) for (const q of r) {
  const k = `${Math.floor(q[0] / G5)},${Math.floor(q[1] / G5)}`;
  if (!grid.has(k)) grid.set(k, new Map());
  grid.get(k).set(q.join(), q);
}
const node = (r) => r.flatMap((b, i) => {
  if (!i) return [b];
  const a = r[i - 1];
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const L2 = dx * dx + dy * dy;
  const on = [];
  if (L2 > 0) {
    for (let gx = Math.floor((Math.min(a[0], b[0]) - 3e-4) / G5); gx <= Math.floor((Math.max(a[0], b[0]) + 3e-4) / G5); gx++) {
      for (let gy = Math.floor((Math.min(a[1], b[1]) - 3e-4) / G5); gy <= Math.floor((Math.max(a[1], b[1]) + 3e-4) / G5); gy++) {
        for (const q of grid.get(`${gx},${gy}`)?.values() || []) {
          const t = ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L2;
          if (t <= 0 || t >= 1 || (q[0] === a[0] && q[1] === a[1]) || (q[0] === b[0] && q[1] === b[1])) continue;
          if (Math.hypot(a[0] + t * dx - q[0], a[1] + t * dy - q[1]) < 1.6e-4) on.push([t, q]);
        }
      }
    }
  }
  return [...on.sort((x, y) => x[0] - y[0]).map(([, q]) => q), b];
});
// Same winding everywhere (outer rings clockwise, holes the other way): merging cells later depends on it.
const signed = (r) => r.reduce((a, q, i) => (i ? a + (q[0] - r[i - 1][0]) * (q[1] + r[i - 1][1]) : 0), 0);
const cells = cut.map((p) => p.map(node).map((r, i) => (signed(r) > 0 === (i === 0) ? r : r.slice().reverse())));
// Slivers left by the cuts join their neighbour again.
let out = topology({ cells: { type: 'FeatureCollection', features: cells.map((p) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p } })) } });
const C = out.objects.cells.geometries;
const nb = neighbors(C);
const home = C.map((_, i) => i);
C.forEach((_, i) => {
  if (km2(cells[i]) < 1500 && nb[i].length) home[i] = nb[i].reduce((a, b) => (km2(cells[a]) > km2(cells[b]) ? a : b));
});
const root = (i) => (home[i] === i ? i : home[home[i]] === i ? Math.min(i, home[i]) : root(home[i]));
const by = new Map();
C.forEach((g, i) => by.set(root(i), [...(by.get(root(i)) || []), g]));
const merged = [...by.values()].flatMap((gs) => feature(out, mergeArcs(out, gs)).geometry.coordinates);
out = topology({ cells: { type: 'FeatureCollection', features: merged.map((p) => ({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p } })) } });
out = quantize(simplify(presimplify(out, sphericalTriangleArea), 45 / (6371 * 6371)), 2e5);
for (const g of out.objects.cells.geometries) delete g.properties;
const json = JSON.stringify(out);
fs.writeFileSync(path.join(ROOT, 'src/data/land-cells.topo.json'), json);
console.log(`build-land-cells: ${merged.length} cells, ${(json.length / 1024).toFixed(0)} KB`);
