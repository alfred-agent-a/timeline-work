/**
 * The baked globe shapes (src/generated/globe/, what browsers get) draw the same map as their
 * source (src/globe-overlays-source.js): same shapes, opacities and names in sample years, with
 * outlines within about 100 m in keyframe years. Each year is drawn from its own period file
 * alone, which also proves that a period carries every keyframe it needs.
 */
import fs from 'node:fs';
import { spatialEntities, getOverlayPolygonFeatures, setOverlayLayerFilter } from '../src/globe-overlays.js';
import { entitiesFromCore, applyShapes } from '../src/globe-shapes-unpack.js';

setOverlayLayerFilter('both');
const read = (name) => JSON.parse(fs.readFileSync(new URL(`../src/generated/globe/${name}`, import.meta.url), 'utf8'));
const core = read('core.json');
const TOL = 0.0011; // a shape as drawn in a keyframe: only the rounding
const TOL_MORPH = 0.02; // between keyframes (or fading) rounding can also shift how points pair up: up to 2 km
let failed = 0;
let compared = 0;
const fail = (m) => {
  failed += 1;
  if (failed <= 20) console.error(`FAIL: ${m}`);
};
if (core.entities.length !== spatialEntities.length) fail(`${core.entities.length} baked entities, ${spatialEntities.length} in the source`);

core.periods.forEach(([from, to], i) => {
  const baked = entitiesFromCore(core);
  applyShapes(baked, read(`shapes-${i}.json`));
  const years = new Set([from, from + 1, to - 2, to - 1]);
  const step = Math.max(7, Math.round((to - from) / 12));
  for (let y = from; y < to; y += step) years.add(y);
  for (const y of years) {
    const want = getOverlayPolygonFeatures(y, spatialEntities);
    const got = getOverlayPolygonFeatures(y, baked);
    if (want.length !== got.length) {
      fail(`${y}: ${got.length} shapes baked, ${want.length} in the source`);
      continue;
    }
    want.forEach((a, k) => {
      const b = got[k];
      compared += 1;
      if (a.__id !== b.__id || a.name !== b.name || a.regionName !== b.regionName || a.confidence !== b.confidence || a.approximation !== b.approximation || Math.abs(a.opacity - b.opacity) > 1e-9) return fail(`${y}: ${a.__id} differs from ${b.__id}`);
      const [p, q] = [a.geometry.coordinates, b.geometry.coordinates];
      if (p.length !== q.length || p.some((r, n) => r.length !== q[n].length)) return fail(`${y}: ${a.__id} has a different outline`);
      const off = p.flatMap((r, n) => r.map(([x, z], m) => Math.max(Math.abs(x - q[n][m][0]), Math.abs(z - q[n][m][1])))).reduce((m, v) => Math.max(m, v), 0);
      const still = a.morphT === 0 || a.morphT === 1;
      if (off > (still ? TOL : TOL_MORPH)) return fail(`${y}: ${a.__id} is ${off.toFixed(4)}° off`);
      return null;
    });
  }
});
if (failed) {
  console.error(`check-globe-baked: ${failed} problem(s)`);
  process.exit(1);
}
console.log(`✓ baked globe: ${core.entities.length} entities in ${core.periods.length} periods, ${compared} shapes match their source`);
