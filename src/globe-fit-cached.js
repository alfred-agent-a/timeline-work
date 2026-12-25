/**
 * Day 126: fitStatesToLand (globe-fit.js), remembered between runs. The build and its twenty checks each load
 * every shape; fitting takes ten seconds, so the result is kept in node_modules/.cache and reused while the
 * shapes, the cells and the code are unchanged. Node only: browsers get the finished shapes.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fitStatesToLand } from './globe-fit.js';

export function fitStatesCached(spatialEntities, { ringOf, holesOf }) {
  const here = (p) => new URL(p, import.meta.url);
  const cells = fs.readFileSync(here('./data/land-cells.topo.json'), 'utf8');
  const hash = crypto.createHash('sha1').update(cells);
  for (const f of ['./globe-fit.js', './globe-morph.js', './globe-holes.js', './globe-region-rings.js']) hash.update(fs.readFileSync(here(f)));
  hash.update(JSON.stringify(spatialEntities.map((e) => [e.id, e.type, e.lastsTo, e.overlays])));
  const dir = here('../node_modules/.cache/globe-fit/');
  const file = new URL(`${hash.digest('hex')}.json`, dir);
  try {
    const { rings, entities } = JSON.parse(fs.readFileSync(file, 'utf8'));
    const open = (r) => (typeof r === 'string' ? r : { ...r, ...(r.ring != null ? { ring: rings[r.ring] } : {}), ...(r.holes ? { holes: r.holes.map((h) => (h.ring != null ? { ...h, ring: rings[h.ring] } : h)) } : {}) });
    spatialEntities.forEach((e, i) => {
      if (!entities[i]) return;
      e.overlays = entities[i].overlays.map((o) => ({ ...o, regions: o.regions.map(open) }));
      if (entities[i].fitted) Object.assign(e, { fitted: true, edgeGrace: entities[i].edgeGrace });
    });
    return;
  } catch {
    // Not remembered yet (or unreadable): work it out.
  }
  const before = spatialEntities.map((e) => e.overlays);
  fitStatesToLand(spatialEntities, JSON.parse(cells), { ringOf, holesOf });
  const rings = [];
  const index = new Map();
  const keep = (ring) => {
    const k = ring.join();
    if (!index.has(k)) index.set(k, rings.push(ring) - 1);
    return index.get(k);
  };
  const pack = (r) => (typeof r === 'string' ? r : { ...r, ...(r.ring ? { ring: keep(r.ring) } : {}), ...(r.holes ? { holes: r.holes.map((h) => (h?.ring ? { ...h, ring: keep(h.ring) } : h)) } : {}) });
  const entities = spatialEntities.map((e, i) => (e.overlays === before[i] ? null : { fitted: e.fitted, edgeGrace: e.edgeGrace, overlays: e.overlays.map((o) => ({ ...o, regions: o.regions.map(pack) })) }));
  try {
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const tmp = new URL(`${process.pid}.tmp`, dir);
    fs.writeFileSync(tmp, JSON.stringify({ rings, entities }));
    fs.renameSync(tmp, file);
  } catch {
    // No cache folder: the next run works it out again.
  }
}
