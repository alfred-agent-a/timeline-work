/**
 * What does the globe draw for one modern country, year by year? Shows gaps and places drawn twice.
 *   node scripts/country-gaps.mjs ITA 900 1100 1300 1450 1650 1810
 * Needs Natural Earth's districts in .cache/natural-earth (see the top of build-nations.mjs).
 */
import { readFileSync } from 'node:fs';
import { setNationsTopology, getGlobePolygonFeatures } from '../src/globe-nations.js';

const [country, ...years] = process.argv.slice(2);
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
setNationsTopology(read('../src/data/nations-fine.topo.json'));
const districts = read('../.cache/natural-earth/ne_10m_admin_1_states_provinces.geojson').features.filter((f) => f.geometry && f.properties.adm0_a3 === country);
if (!districts.length || !years.length) throw new Error('usage: country-gaps.mjs <three-letter country code> <years…>');

const inRing = (r, x, y) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[i];
    const [d, e] = r[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const polysOf = (g) => (g.type === 'Polygon' ? [g.coordinates] : g.coordinates);
const inside = (g, x, y) => polysOf(g).some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)));
const all = districts.flatMap((f) => polysOf(f.geometry).flatMap((p) => p[0]));
const [x0, x1] = [0, 0].map((_, i) => all.reduce((m, p) => (i ? Math.max(m, p[0]) : Math.min(m, p[0])), i ? -999 : 999));
const [y0, y1] = [0, 0].map((_, i) => all.reduce((m, p) => (i ? Math.max(m, p[1]) : Math.min(m, p[1])), i ? -999 : 999));
const step = Math.sqrt((x1 - x0) * (y1 - y0)) / 35;
const pts = [];
for (let x = x0 + step / 2; x < x1; x += step) {
  for (let y = y0 + step / 2; y < y1; y += step) {
    const d = districts.find((f) => inside(f.geometry, x, y));
    if (d) pts.push([x, y, d.properties.name]);
  }
}
const list = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${k} ${Math.round((100 * n) / pts.length)}%`).join(', ');
for (const year of years.map(Number)) {
  const shapes = getGlobePolygonFeatures(year).filter((f) => !['people', 'presence', 'indigenous'].includes(f.entityType));
  const [empty, twice, once] = [{}, {}, {}];
  for (const [x, y, d] of pts) {
    const ids = [...new Set(shapes.filter((f) => inside(f.geometry, x, y)).map((f) => f.entityId))].sort();
    const [box, key] = !ids.length ? [empty, d] : ids.length > 1 ? [twice, ids.join(' + ')] : [once, ids[0]];
    box[key] = (box[key] || 0) + 1;
  }
  const share = (o) => Math.round((100 * Object.values(o).reduce((a, n) => a + n, 0)) / pts.length);
  console.log(`\n${year}  empty ${share(empty)}%  drawn twice ${share(twice)}%\n  drawn: ${list(once)}\n  empty: ${list(empty)}\n  twice: ${list(twice)}`);
}
process.exit(0);
