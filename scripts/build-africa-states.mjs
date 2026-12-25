#!/usr/bin/env node
/**
 * Day 125: scripts/africa-states.mjs → src/globe-africa-states.js (outlines + dates).
 *   NE_ADMIN1=/path/ne_10m_admin_1_states_provinces.geojson node scripts/build-africa-states.mjs
 * The file is Natural Earth's 1:10m admin-1 (public domain; URL in build-nations.mjs). Run again only
 * after editing africa-states.mjs.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { topology } from 'topojson-server';
import { feature } from 'topojson-client';
import { presimplify, simplify, sphericalTriangleArea } from 'topojson-simplify';
import { NATION_PALETTE } from '../src/globe-nations-table.js';
import clipping from 'polygon-clipping';
import { AFRICA_STATES, AFRICA_LASTED, AFRICA_TRIMS, PORTUGUESE_POSTS } from './africa-states.mjs';
// The pack before this one is applied, so trims always start from the untrimmed shapes.
process.env.NO_AFRICA_TRIMS = '1';
const { spatialEntities } = await import('../src/globe-overlays-source.js');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.NE_ADMIN1 || path.join(ROOT, '.cache/natural-earth/ne_10m_admin_1_states_provinces.geojson');
const all = JSON.parse(fs.readFileSync(SRC, 'utf8')).features;
const units = new Map();
for (const f of all) {
  const p = f.properties;
  const id = p.adm0_a3 === 'MDG' ? `MG-${p.name.replace(/[' ]/g, '_')}` : p.iso_3166_2;
  if (!id || !f.geometry) continue;
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  units.set(id, [...(units.get(id) || []), ...polys]);
}
// A state's limit inside a district is drawn as a gently winding line, not a ruler line, because nobody knows it exactly.
const wind = (t, v) => 0.13 * Math.sin(t * 2.9 + v * 1.7) + 0.09 * Math.sin(t * 6.1 + v * 3.1);
const range = (a, b, step) => Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + i * step);
/** N/S/E/W<degrees>: everything on that side of a line; C<lng>,<lat>,<rx>,<ry>: a rounded area round a town. */
function cutter(c) {
  const k = c[0];
  if (k === 'C') {
    const [x, y, rx, ry] = c.slice(1).split(',').map(Number);
    const ring = range(0, 71, 1).map((i) => {
      const a = (i / 72) * 2 * Math.PI;
      const r = 1 + 0.07 * Math.sin(3 * a + x) + 0.05 * Math.sin(5 * a + y);
      return [x + rx * r * Math.cos(a), y + ry * r * Math.sin(a)];
    });
    return [[...ring, ring[0]]];
  }
  const v = Number(c.slice(1));
  const line = k === 'N' || k === 'S' ? range(-20, 60, 0.1).map((x) => [x, v + wind(x, v)]) : range(-40, 40, 0.1).map((y) => [v + wind(y, v), y]);
  const [a, b] = [line[0], line[line.length - 1]];
  const far = { N: [[b[0], 60], [a[0], 60]], S: [[b[0], -60], [a[0], -60]], E: [[80, b[1]], [80, a[1]]], W: [[-40, b[1]], [-40, a[1]]] }[k];
  return [[...line, ...far, a]];
}
/** B<km>: the strip of a district within that distance of the sea. Coast points are the ones no other district shares. */
const uses = new Map();
for (const f of all) {
  if (!f.geometry) continue;
  const seen = new Set((f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flatMap((p) => p[0]).map(([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`));
  for (const k of seen) uses.set(k, (uses.get(k) || 0) + 1);
}
function nearSea(polys, km) {
  const r = km / 111.2;
  const discs = [];
  for (const [ring] of polys) {
    let last = null;
    for (const [x, y] of ring) {
      if (uses.get(`${x.toFixed(4)},${y.toFixed(4)}`) > 1 || (last && Math.hypot(x - last[0], y - last[1]) < r / 4)) continue;
      last = [x, y];
      const c = range(0, 15, 1).map((i) => [x + r * Math.cos((i / 8) * Math.PI), y + r * Math.sin((i / 8) * Math.PI)]);
      discs.push([[...c, c[0]]]);
    }
  }
  return clipping.union(...discs);
}
function geometryOf(expr) {
  const [id, ...cuts] = expr.split('^');
  let polys = units.get(id);
  if (!polys) throw new Error(`no district ${id}`);
  polys = polys.map((p) => [p[0]]);
  for (const c of cuts) polys = clipping.intersection(polys, c[0] === 'B' ? nearSea(units.get(id).map((p) => [p[0]]), Number(c.slice(1))) : cutter(c));
  if (!polys.length) throw new Error(`${expr} is empty`);
  return { type: 'MultiPolygon', coordinates: polys };
}
const lists = [...new Set([...AFRICA_STATES.flatMap(([, , steps]) => steps.filter(Array.isArray).map(([, u]) => u)), PORTUGUESE_POSTS, ...AFRICA_TRIMS.flatMap((t) => t[4].filter((c) => c[0] === '+').map((c) => c.slice(1)))])];
const snap = (polys) => polys.map((p) => [p[0].map(([x, y]) => [Math.round(x * 1e5) / 1e5, Math.round(y * 1e5) / 1e5])]);
const joined = lists.map((l) => ({ type: 'Feature', properties: { l }, geometry: { type: 'MultiPolygon', coordinates: clipping.union(...l.split(' ').map((e) => snap(geometryOf(e).coordinates))).map((p) => [p[0]]) } }));
// One topology for all outlines, so neighbours that share a border keep sharing it once simplified.
let topo = topology({ u: { type: 'FeatureCollection', features: joined } }, 1e5);
topo = simplify(presimplify(topo, sphericalTriangleArea), 60 / (6371 * 6371));
const geom = new Map(topo.objects.u.geometries.map((g) => [g.properties.l, g]));
const area = (r) => Math.abs(r.slice(0, -1).reduce((s, [x, y], i) => s + x * r[i + 1][1] - r[i + 1][0] * y, 0) / 2);
const outline = (list) => {
  const merged = feature(topo, geom.get(list)).geometry;
  // The union unties rings that touch or cross themselves after rounding.
  const rings = merged.coordinates.flatMap((p) => clipping.union([p[0].map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000])]).map((q) => q[0]))
    .filter((r) => r.length > 3).sort((a, b) => area(b) - area(a));
  return rings
    .filter((r, i) => i === 0 || area(r) > Math.max(0.08, area(rings[0]) * 0.03))
    .map((r) => r.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]));
};
const shapes = {};
const rows = AFRICA_STATES.map(([key0, name, steps, wiki, note = '']) => {
  const id = key0.replace('?', '');
  const end = steps[steps.length - 1];
  return {
    id, name, note, wiki, end, ...(key0.endsWith('?') ? { unsure: true } : {}),
    steps: steps.slice(0, -1).map(([from, list, as]) => {
      const key = Object.keys(shapes).find((k) => shapes[k].list === list) || `s${Object.keys(shapes).length}`;
      shapes[key] ||= { list, rings: outline(list) };
      return [from, key, ...(as ? [as] : [])];
    }),
  };
});
const trims = {};
for (const [id, region, from, to, cut] of AFRICA_TRIMS) {
  for (const o of spatialEntities.find((e) => e.id === id).overlays) {
    if (o.year < from || o.year > to) continue;
    const key = `${id}/${region}@${o.year}`;
    const ring = trims[key] || o.regions.find((r) => r.id === region)?.ring;
    const off = rows.filter((r) => cut.includes(r.id) && r.steps[0][0] <= o.year && o.year < r.end)
      .flatMap((r) => shapes[r.steps.filter(([y]) => y <= o.year).pop()[1]].rings.map((x) => [x]))
      .concat(cut.filter((c) => c[0] === '+').map((c) => [outline(c.slice(1))[0]]));
    if (!ring || !off.length) continue;
    const left = clipping.difference([ring], off).map((p) => p[0]).sort((a, b) => area(b) - area(a))[0];
    // Round, then clean once more: rounding can make a sliver cross itself.
    const rounded = left.map(([x, y]) => [Math.round(x * 1000) / 1000, Math.round(y * 1000) / 1000]);
    trims[key] = clipping.union([rounded]).map((p) => p[0]).sort((a, b) => area(b) - area(a))[0].map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
  }
}
// Colours from the nations palette, so neighbours differ and nothing changes character in 1815.
const box = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
const near = (a, b) => a[0] < b[2] + 1 && b[0] < a[2] + 1 && a[1] < b[3] + 1 && b[1] < a[3] + 1;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
const placed = spatialEntities
  .filter((e) => !rows.some((r) => r.id === e.id) && !['people', 'presence'].includes(e.type) && /^#/.test(e.color))
  .flatMap((e) => e.overlays.flatMap((o) => o.regions.filter((r) => r.ring).map((r) => ({ color: e.color, box: box(r.ring), from: o.year - 60, to: Math.max(o.year + 60, e.lastsTo || 0) }))))
  .filter((p) => p.box[0] < 52 && p.box[2] > -18 && p.box[1] < 24 && p.box[3] > -35 && p.box[2] - p.box[0] < 30);
for (const r of rows) {
  const b = box(shapes[r.steps[0][1]].rings[0]);
  const around = placed.filter((p) => near(p.box, b) && p.from < r.end && p.to > r.steps[0][0]).map((p) => p.color);
  const used = (c) => placed.filter((p) => p.own && p.color === c).length;
  const score = (c) => Math.min(120, ...around.map((a) => apart(a, c))) - used(c);
  r.color = [...NATION_PALETTE].sort((x, y) => score(y) - score(x))[0];
  placed.push({ color: r.color, box: b, from: r.steps[0][0], to: r.end, own: true });
}
const js = `/** Made by scripts/build-africa-states.mjs from scripts/africa-states.mjs. Do not edit by hand. */
export const SHAPES = {
${Object.entries(shapes).map(([k, s]) => `  ${k}: ${JSON.stringify(s.rings)},`).join('\n')}
};
export const STATES = ${JSON.stringify(rows, null, 1)};
export const TRIMS = ${JSON.stringify(trims)};
export const POSTS = ${JSON.stringify(outline(PORTUGUESE_POSTS)[0])};
export const LASTED = ${JSON.stringify(AFRICA_LASTED)};
`;
fs.writeFileSync(path.join(ROOT, 'src/globe-africa-states.js'), js);
console.log(`build-africa-states: ${rows.length} states, ${Object.keys(shapes).length} outlines, ${(js.length / 1024).toFixed(0)} KB`);
