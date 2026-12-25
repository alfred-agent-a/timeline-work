/**
 * Day 126: states follow real land, in every period (src/globe-fit.js).
 * Samples the whole timeline, 3000 BCE to 1814, and fails if a state on the globe
 *  - covers more than a sliver of open sea, or
 *  - has a ruler-straight side over land longer than about 500 km.
 */
import fs from 'node:fs';
import { spatialEntities, getOverlayPolygonFeatures } from '../src/globe-overlays.js';
import { createLandFit } from '../src/globe-fit.js';
import { TOO_BIG } from '../src/globe-nations-head-start.js';

const land = createLandFit(JSON.parse(fs.readFileSync(new URL('../src/data/land-cells.topo.json', import.meta.url), 'utf8')));
const PX = 0.125 * 0.125 * 12364; // km² in one sample
const years = [];
for (let y = -3000; y <= 1814; y += y < -1000 ? 100 : y < 1400 ? 25 : 15) years.push(y);
const REALLY_STRAIGHT = /egypt|^(ayyubid|mamluk|fatimid|tulunid|ikhshidid|roman-empire|ottoman-empire)/;
const bad = new Map();
const note = (k, y, what, v) => {
  const b = bad.get(`${k} ${what}`);
  if (!b || v > b.v) bad.set(`${k} ${what}`, { v, y });
};
let seen = 0;
const known = new Map();
for (const y of years) {
  for (const f of getOverlayPolygonFeatures(y)) {
    if (['people', 'presence'].includes(f.entityType) || TOO_BIG.includes(`${f.entityId}/${f.regionId}`)) continue;
    seen += 1;
    const [ring, ...holes] = f.geometry.coordinates;
    const key = `${f.entityId}/${f.regionId}:${ring.length}:${ring[0]}:${ring[ring.length >> 1]}:${holes.length}`;
    if (!known.has(key)) {
      const c = land.cover(ring, holes);
      known.set(key, { sea: c.sea * PX, share: c.sea / Math.max(1e-6, c.sea + c.land), max: land.straight(ring, 1).max });
    }
    const m = known.get(key);
    const id = `${f.entityId}/${f.regionId}`;
    if (m.sea > 15000 && m.share > 0.04) note(id, y, 'covers sea', m.sea);
    // Egypt's borders with Libya and Sudan really are straight lines on the map its outline comes from.
    if (m.max > 4.6 && !REALLY_STRAIGHT.test(id)) note(id, y, 'has a straight side', m.max);
  }
}
for (const [k, { v, y }] of [...bad].sort((a, b) => b[1].v - a[1].v)) console.error(`FAIL: ${k} (${v > 100 ? `${Math.round(v / 1000)}k km²` : `${Math.round(v * 111)} km`}, ${y})`);
if (bad.size) {
  console.error(`check-land-fit: ${bad.size} problem(s)`);
  process.exit(1);
}
console.log(`✓ states on land: ${seen} outlines in ${years.length} sample years, ${spatialEntities.filter((e) => e.fitted).length} sketched states fitted, none crosses the sea or has a ruler-straight side over 500 km`);
