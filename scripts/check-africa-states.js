/**
 * Day 125: inland Africa (scripts/africa-states.mjs → src/globe-africa-states.js).
 *  - outlines are closed and don't cross themselves, and every state's seat lies inside it;
 *  - each state is on from its first year to its last, across the 1815 hand-over, and off after;
 *  - no two of the hand-drawn states share more than a sliver of land in sample years.
 */
import { spatialEntities, getActiveOverlaysAtYear, getOverlayPolygonFeatures } from '../src/globe-overlays.js';
import { getActiveSchematicOverlaysAtYear } from '../src/globe-nations.js';
import { TOO_BIG } from '../src/globe-nations-head-start.js';
import { STATES, LASTED } from '../src/globe-africa-states.js';

let failed = 0;
const fail = (m) => {
  failed += 1;
  console.error(`FAIL: ${m}`);
};
const byId = new Map(spatialEntities.map((e) => [e.id, e]));
const inRing = (r, x, y) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = r[i];
    const [d, e] = r[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function crosses(ring) {
  const n = ring.length - 1;
  for (let i = 0; i < n; i++) {
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const [a, b, c, d] = [ring[i], ring[i + 1], ring[j], ring[j + 1]];
      if (side(c, d, a) * side(c, d, b) < 0 && side(a, b, c) * side(a, b, d) < 0) return true;
    }
  }
  return false;
}

/** Seat or main town of each state: [lng, lat] (approximate modern position). */
const SEATS = {
  sennar: [33.57, 13.55], 'darfur-restored': [25.35, 13.63], samori: [-9.0, 10.0], hehe: [35.57, -7.75], chokwe: [19.9, -11.8], darfur: [25.35, 13.63], shilluk: [32.11, 9.89], kaffa: [36.23, 7.27], 'gibe-states': [36.83, 7.68],
  welayta: [37.75, 6.86], harar: [42.13, 9.31], aussa: [41.44, 11.57], ajuran: [44.77, 1.73], geledi: [45.12, 2.14], majeerteen: [50.7, 11.9],
  isaaq: [44.07, 9.56], baol: [-16.4, 14.8], jolof: [-15.12, 15.39], waalo: [-15.8, 16.3], 'sine-saloum': [-16.02, 14.17], 'futa-toro': [-13.3, 15.6],
  kaabu: [-14.7, 12.5], 'futa-jallon': [-11.83, 10.63], kaarta: [-9.59, 15.2], khasso: [-11.36, 14.35], massina: [-4.92, 14.46],
  mossi: [-1.53, 12.37], yatenga: [-2.42, 13.58], gurma: [0.35, 12.06], 'kong-empire': [-4.61, 9.15], gwiriko: [-4.29, 11.18],
  gyaman: [-2.8, 8.04], borgu: [3.21, 9.94], allada: [2.15, 6.66], 'dahomey-early': [1.99, 7.18], dendi: [3.45, 11.95], agadez: [7.99, 16.97],
  damagaram: [8.99, 13.81], azande: [22.82, 4.78], mangbetu: [27.88, 3.65], 'dar-al-kuti': [20.65, 8.41], loango: [11.86, -4.5],
  tio: [15.9, -3.4], yeke: [26.97, -10.4], bunyoro: [31.35, 1.43], tooro: [30.27, 0.66], nkore: [30.66, -0.61], busoga: [33.47, 0.61],
  karagwe: [31.2, -1.9], buha: [30.1, -4.57], nyamwezi: [32.8, -5.02], shambaa: [38.29, -4.79], maravi: [34.33, -14.38], butua: [28.38, -20.16],
  rozvi: [29.33, -19.93], ndebele: [28.58, -20.15], lozi: [23.0, -15.2], tswana: [25.33, -24.98], xhosa: [28.5, -32.3], ndwandwe: [31.65, -27.9],
  pedi: [30.1, -24.7], merina: [47.53, -18.91], menabe: [44.67, -20.38], boina: [46.6, -16.1], betsimisaraka: [49.45, -17.68],
  'kilwa-late': [39.4, -8.93], 'zanzibar-coast': [38.92, -6.43], witu: [40.44, -2.39],
};
for (const id of Object.keys(SEATS)) if (!byId.has(id)) fail(`no state ${id}`);

let rings = 0;
for (const s of STATES) {
  const e = byId.get(s.id);
  for (const o of e.overlays) {
    for (const r of o.regions) {
      rings += 1;
      if (r.ring[0].join() !== r.ring[r.ring.length - 1].join()) fail(`${s.id} ${o.year} ${r.id} is not closed`);
      if (crosses(r.ring)) fail(`${s.id} ${o.year} ${r.id} crosses itself`);
    }
  }
  const seat = SEATS[s.id];
  const drawn = e.overlays[0].regions.some((r) => seat && inRing(r.ring, ...seat));
  if (seat && !drawn) fail(`${s.id}: its seat is outside the outline`);
  if (!s.wiki.length) fail(`${s.id} has no source page`);
}
const on = (y) => new Set((y < 1815 ? getActiveOverlaysAtYear(y) : getActiveSchematicOverlaysAtYear(y)).map((a) => a.entity.id));
for (const s of STATES) {
  if (!on(s.steps[0][0]).has(s.id) || !on(s.end - 1).has(s.id)) fail(`${s.id} should be on in ${s.steps[0][0]} and ${s.end - 1}`);
  if (on(s.end + 1).has(s.id) || on(s.steps[0][0] - 2).has(s.id)) fail(`${s.id} should be off outside ${s.steps[0][0]}–${s.end}`);
}
for (const [id, end] of Object.entries(LASTED)) if (!on(1820).has(id) || !on(end - 1).has(id) || on(end + 1).has(id)) fail(`${id} should last to ${end}`);

const ours = new Set([...STATES.map((s) => s.id), ...Object.keys(LASTED)]);
for (const y of [1450, 1500, 1560, 1600, 1650, 1700, 1750, 1790, 1813, 1840, 1870, 1885]) {
  const shapes = getOverlayPolygonFeatures(y).filter((f) => f.entityType !== 'people' && f.entityType !== 'presence' && (y < 1815 || ours.has(f.entityId)) && !TOO_BIG.includes(`${f.entityId}/${f.regionId}`));
  const flat = shapes.map((f) => {
    const ring = f.geometry.coordinates[0];
    return { id: f.entityId, ring, w: Math.min(...ring.map((p) => p[0])), e: Math.max(...ring.map((p) => p[0])), s: Math.min(...ring.map((p) => p[1])), n: Math.max(...ring.map((p) => p[1])) };
  }).filter((f) => f.e > -18 && f.w < 52 && f.n > -35 && f.s < 22);
  const total = {};
  const shared = {};
  for (let la = -34.9; la < 22; la += 0.3) {
    for (let lo = -17.9; lo < 51.5; lo += 0.3) {
      const hit = [...new Set(flat.filter((f) => lo > f.w && lo < f.e && la > f.s && la < f.n && inRing(f.ring, lo, la)).map((f) => f.id))];
      for (const a of hit) {
        total[a] = (total[a] || 0) + 1;
        for (const b of hit) if (a !== b && ours.has(a)) shared[`${a} / ${b}`] = (shared[`${a} / ${b}`] || 0) + 1;
      }
    }
  }
  for (const [k, n] of Object.entries(shared)) if (n > 3 && n / total[k.split(' / ')[0]] > 0.3) fail(`${y}: ${k} share ${Math.round((100 * n) / total[k.split(' / ')[0]])}% of the first one's land`);
}
if (failed) {
  console.error(`check-africa-states: ${failed} problem(s)`);
  process.exit(1);
}
console.log(`✓ African states: ${STATES.length} added, ${Object.keys(LASTED).length} older ones kept past 1815, ${rings} clean outlines, ${Object.keys(SEATS).length} seats inside`);
