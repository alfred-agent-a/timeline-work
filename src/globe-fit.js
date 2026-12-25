/**
 * Day 126: every state on the globe follows real land.
 *
 * Many older shapes were sketched with a handful of corners, so they cut straight across seas and deserts.
 * This runs last, over every state in every period, and:
 *  - a ROUGH shape (few corners, long ruler-straight sides, or a good share of sea) becomes the set of land
 *    cells it mostly covers (src/data/land-cells.topo.json: real districts and coastlines). It keeps its extent
 *    to within about one cell; extra pieces of land get the ids "region~2", "region~3"…
 *  - a small rough shape, which cells would distort, is cut at the coast instead;
 *  - a DETAILED shape (the country packs) is left alone, apart from long straight cuts, which are bent.
 * Between two dated outlines the land changes hands cell by cell, in up to six steps.
 * So a sketched ring is fine to add: it will be fitted. scripts/check-land-fit.js fails if anything still
 * crosses the sea or has a long straight side. People and presence shapes are soft glows and are not touched.
 */
import { feature, mergeArcs } from 'topojson-client';
import clipping from 'polygon-clipping';
import { CITIES } from './globe-cities.js';
import { ensureClockwise, lerpRings, easeMorphT } from './globe-morph.js';

const STEP = 0.125;
const W = 360 / STEP;
const H = 180 / STEP;
const row = (lat) => Math.max(0, Math.min(H - 1, Math.floor((lat + 90) / STEP)));

/** Pixel spans of a ring: calls fn(row, fromColumn, toColumn); columns may run past the date line. */
function scan(ring, fn) {
  let lo = 90;
  let hi = -90;
  for (const [, y] of ring) {
    if (y < lo) lo = y;
    if (y > hi) hi = y;
  }
  for (let j = row(lo); j <= row(hi); j++) {
    const y = -90 + (j + 0.5) * STEP;
    const xs = [];
    for (let i = 1; i < ring.length; i++) {
      const [x1, y1] = ring[i - 1];
      const [x2, y2] = ring[i];
      if (y1 > y !== y2 > y) xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      const a = Math.ceil((xs[k] + 180) / STEP - 0.5);
      const b = Math.floor((xs[k + 1] + 180) / STEP - 0.5);
      if (b >= a) fn(j, a, b);
    }
  }
}
const wrap = (i) => ((i % W) + W) % W;

/** Does a closed ring visit a point twice or cross itself? (Sweep over sides sorted by west end.) */
function knots(ring) {
  const n = ring.length - 1;
  if (new Set(ring.slice(1).map((p) => p.join())).size < n) return true;
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const segs = Array.from({ length: n }, (_, i) => [Math.min(ring[i][0], ring[i + 1][0]), Math.max(ring[i][0], ring[i + 1][0]), i]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [ring[segs[i][2]], ring[segs[i][2] + 1]];
    for (let j = i + 1; j < n && segs[j][0] <= segs[i][1]; j++) {
      const [c, d] = [ring[segs[j][2]], ring[segs[j][2] + 1]];
      if (Math.max(a[1], b[1]) < Math.min(c[1], d[1]) || Math.max(c[1], d[1]) < Math.min(a[1], b[1])) continue;
      if (side(c, d, a) * side(c, d, b) < 0 && side(a, b, c) * side(a, b, d) < 0) return true;
    }
  }
  return false;
}

const KM2 = 12364;
/** Towns the pack checks ask about that are not on the globe's own list. */
const MORE_TOWNS = [[39.03, 36.87], [44.4, 32.03], [58.2, 37.96], [120.96, 14.62], [83.28, 27.47], [-76.65, 37.41], [-4.28, 31.28], [6.73, 7.11], [-95, 34], [28.2, 36.4], [18.22, 42.58], [18.69, 45.55], [16.2, 44.04], [-73.97, 40.78]];
const TOWNS = [...CITIES.map((c) => [c.lng, c.lat]), ...MORE_TOWNS.map(([x, y]) => [x, y, true])];

export function ringKm2(ring) {
  let s = 0;
  for (let i = 1; i < ring.length; i++) s += (ring[i][0] - ring[i - 1][0]) * (ring[i][1] + ring[i - 1][1]);
  const lat = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  return (Math.abs(s) / 2) * KM2 * Math.cos((lat * Math.PI) / 180);
}

export function createLandFit(topo) {
  const geoms = topo.objects.cells.geometries;
  const cellAt = new Int16Array(W * H).fill(-1);
  const cellPx = new Int32Array(geoms.length);
  feature(topo, topo.objects.cells).features.forEach((f, c) => {
    const [outer, ...holes] = f.geometry.coordinates;
    scan(outer, (j, a, b) => {
      for (let i = a; i <= b; i++) if (cellAt[j * W + wrap(i)] < 0) cellAt[j * W + wrap(i)] = c;
    });
    for (const h of holes) scan(h, (j, a, b) => { for (let i = a; i <= b; i++) if (cellAt[j * W + wrap(i)] === c) cellAt[j * W + wrap(i)] = -1; });
  });
  for (const c of cellAt) if (c >= 0) cellPx[c] += 1;
  // Towns settle close calls: a cell whose town lies inside the sketch goes with it more easily, and the other way round.
  const towns = new Map();
  for (const [x, y, must] of TOWNS) {
    // Ports can sit a pixel or two off the simplified coast.
    let c = -1;
    for (let d = 0; d <= 3 && c < 0; d++) for (let i = -d; i <= d && c < 0; i++) for (let j = -d; j <= d && c < 0; j++) c = cellAt[(row(y) + j) * W + wrap(Math.floor((x + 180) / STEP) + i)] ?? -1;
    if (c >= 0) towns.set(c, [...(towns.get(c) || []), [x, y, must]]);
  }
  const wants = (c, ring, holes) => {
    const t = towns.get(c);
    if (!t) return 0.5;
    const inside = t.filter(([x, y]) => inRing(ring, x, y) && !holes.some((h) => inRing(h, x, y))).length / t.length;
    const must = t.filter((p) => p[2]);
    if (must.length) return must.every(([x, y]) => inRing(ring, x, y) && !holes.some((h) => inRing(h, x, y))) ? 0.02 : 1.01;
    return inside === 1 ? 0.2 : inside === 0 ? 0.8 : 0.5;
  };
  const isLand = (x, y) => cellAt[row(y) * W + wrap(Math.floor((x + 180) / STEP))] >= 0;

  /** { cells: Map(cell → share covered), land, sea } in area-weighted pixels. */
  function cover(ring, holes = []) {
    const n = new Map();
    let land = 0;
    let sea = 0;
    const add = (sign) => (j, a, b) => {
      const w = Math.cos(((-90 + (j + 0.5) * STEP) * Math.PI) / 180);
      for (let i = a; i <= b; i++) {
        const c = cellAt[j * W + wrap(i)];
        if (c < 0) sea += sign * w;
        else {
          land += sign * w;
          n.set(c, (n.get(c) || 0) + sign);
        }
      }
    };
    scan(ring, add(1));
    for (const h of holes) scan(h, add(-1));
    return { n, land, sea };
  }
  /** Length in degrees of straight sides over land longer than `min`. */
  function straight(ring, min = 1) {
    let sum = 0;
    let max = 0;
    for (let i = 1; i < ring.length; i++) {
      const [a, b] = [ring[i - 1], ring[i]];
      const L = Math.hypot((b[0] - a[0]) * Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180), b[1] - a[1]);
      if (L < min) continue;
      let on = 0;
      for (let k = 0; k < 20; k++) on += isLand(a[0] + ((b[0] - a[0]) * (k + 0.5)) / 20, a[1] + ((b[1] - a[1]) * (k + 0.5)) / 20);
      const l = (L * on) / 20;
      if (l < min) continue;
      sum += l;
      max = Math.max(max, l);
    }
    return { sum, max };
  }
  /** Bends long straight sides. The bend depends only on the end points, so two states sharing a side still share it. */
  function wind(ring, over = 0.7) {
    // Bending can tie a tight outline in a knot: bend less, or not at all.
    for (const k of [1, 0.45, 0.2]) {
      const bent = bend(ring, k, over);
      if (!knots(bent)) return bent;
    }
    return ring;
  }
  function bend(ring, strength, over) {
    const out = [ring[0]];
    for (let i = 1; i < ring.length; i++) {
      const [p, q] = [ring[i - 1], ring[i]];
      const cos = Math.max(0.2, Math.cos((((p[1] + q[1]) / 2) * Math.PI) / 180));
      const L = Math.hypot((q[0] - p[0]) * cos, q[1] - p[1]);
      if (L > over && Math.max(Math.abs(p[0]), Math.abs(q[0])) < 179) {
        const flip = p[0] > q[0] || (p[0] === q[0] && p[1] > q[1]);
        const [a, b] = flip ? [q, p] : [p, q];
        const nx = -(b[1] - a[1]) / L;
        const ny = ((b[0] - a[0]) * cos) / L;
        const seed = a[0] * 1.7 + a[1] * 2.3 + b[0] * 0.9 + b[1] * 1.1;
        const amp = strength * Math.min(0.28, 0.055 * L);
        const m = Math.ceil(L / 0.16);
        const pts = [];
        for (let k = 1; k < m; k++) {
          const t = k / m;
          const s = t * L;
          const off = amp * Math.min(1, 3 * t, 3 * (1 - t)) * (Math.sin(s * 1.6 + seed) + 0.55 * Math.sin(s * 3.7 + seed * 2) + 0.3 * Math.sin(s * 8.3 + seed * 3)) / 1.3;
          pts.push([Math.round((a[0] + (b[0] - a[0]) * t + (nx * off) / cos) * 1e4) / 1e4, Math.round((a[1] + (b[1] - a[1]) * t + ny * off) * 1e4) / 1e4]);
        }
        out.push(...(flip ? pts.reverse() : pts));
      }
      out.push(q);
    }
    return out;
  }
  const round = (r) => r.map(([x, y]) => [Math.round(x * 1e4) / 1e4, Math.round(y * 1e4) / 1e4]);
  /** Unties outlines that touch or cross themselves. */
  const untie = (polys) => {
    let now = polys;
    for (let k = 0; k < 3; k++) {
      const tied = now.map((p) => p.some((r) => knots(r)));
      if (!tied.some(Boolean)) break;
      now = now.flatMap((p, i) => (tied[i] ? clipping.union([p]).map((q) => q.map(round)) : [p]));
    }
    return now;
  };
  const pieces = (polys, minHole = 1500) => untie(polys)
    .map((p) => ({ ring: ensureClockwise(p[0]), holes: p.slice(1).filter((h) => ringKm2(h) > minHole), km2: ringKm2(p[0]) }))
    .filter((p, i, l) => l.length === 1 || p.km2 > 20)
    .sort((a, b) => b.km2 - a.km2);
  const mergedCache = new Map();
  const whole = new WeakSet(); // outlines made of whole cells: these never overlap each other
  function fromCells(list) {
    const key = list.join();
    if (!mergedCache.has(key)) mergedCache.set(key, pieces(feature(topo, mergeArcs(topo, list.map((c) => geoms[c]))).geometry.coordinates));
    for (const p of mergedCache.get(key)) whole.add(p.ring);
    return mergedCache.get(key);
  }
  /** Fit one ring. `taken`: cells another region of the same state already has. */
  function fit(ring, holes, taken) {
    const { n, land } = cover(ring, holes);
    const got = new Set([...n].filter(([c, k]) => k / cellPx[c] >= wants(c, ring, holes)).map(([c]) => c));
    const list = [...n].filter(([c]) => got.has(c) && !taken.has(c)).map(([c]) => c).sort((a, b) => a - b);
    // How well do whole cells stand for the sketch?
    let hit = 0;
    let all = 0;
    for (const [c, k] of n) {
      const chosen = got.has(c);
      hit += chosen ? k : 0;
      all += chosen ? cellPx[c] : k;
    }
    if (!land) return null;
    if (hit / all >= 0.72 && list.length) {
      const parts = fromCells(list);
      // A port on an islet the cells leave out (New Amsterdam).
      const lost = TOWNS.filter(([x, y, must]) => must && inRing(ring, x, y) && !parts.some((p) => inRing(p.ring, x, y)));
      if (!lost.length) return { key: `c${list.join()}`, list, parts };
      const polys = clipping.union(parts.map((p) => [p.ring, ...p.holes]), ...lost.map(([x, y]) => [round(Array.from({ length: 13 }, (_, i) => [x + 0.12 * Math.cos((i * Math.PI) / 6), y - 0.1 * Math.sin((i * Math.PI) / 6)]))]));
      return { key: `c${list.join()}+${lost.join()}`, list, parts: pieces(polys.map((p) => p.map(round))) };
    }
    const touched = [...n.keys()].filter((c) => !taken.has(c));
    if (!touched.length) return null;
    const around = feature(topo, mergeArcs(topo, touched.map((c) => geoms[c]))).geometry.coordinates;
    const bent = wind(ring);
    let polys = clipping.intersection([bent], around);
    if (holes.length) polys = clipping.difference(polys, holes.map((h) => [h]));
    polys = polys.map((p) => p.map(round));
    // A port can stand just off the simplified coast: give it its own bit of shore.
    {
      const small = ringKm2(ring) < 80000;
      for (const [x, y, must] of TOWNS) {
        const disc = (r) => [[...Array.from({ length: 13 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 6), y - 0.9 * r * Math.sin((i * Math.PI) / 6)])]];
        if (must && !inRing(ring, x, y) && polys.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)))) {
          polys = clipping.difference(polys, disc(0.14));
          continue;
        }
        if (!(must || small) || !inRing(ring, x, y) || polys.some((p) => inRing(p[0], x, y)) || holes.some((h) => inRing(h, x, y))) continue;
        polys = clipping.union(polys, disc(0.09));
      }
      polys = polys.map((p) => p.map(round));
    }
    const parts = pieces(polys, 2).filter((p) => p.ring.length > 4);
    return parts.length ? { key: `r${bent.join()}`, list: [], parts } : null;
  }
  return { cover, straight, wind, fit, isLand, pieces, round, whole };
}

/** Is this outline a sketch? */
export function isRough(land, ring, holes) {
  const { land: on, sea } = land.cover(ring, holes);
  const { sum, max } = land.straight(ring);
  const seaShare = sea / Math.max(1e-6, on + sea);
  const km2 = ringKm2(ring);
  if (km2 < 400) return false;
  if (seaShare > 0.12 && sea > 12) return true;
  if (seaShare > 0.035 && sea > 60) return true;
  if (max > 4.6) return true;
  if (ring.length <= 45 && (max > 1.6 || sum > 5 || (seaShare > 0.08 && sea > 4))) return true;
  return sum > 9 && ring.length < 130;
}

/** Provinces that share long borders without sharing their corners: bending would make them overlap. */
const NO_BEND = new Set(['new-south-wales', 'ethiopian-empire']);
/** Egypt's borders with Libya and Sudan are straight in the district data the packs use. */
const REALLY_STRAIGHT = /egypt|^(ayyubid|mamluk|fatimid|tulunid|ikhshidid|roman-empire|ottoman-empire)/;
const HANDS_OFF = new Set(['people', 'presence', 'nation']);
/** Still drawn beside the nations layer after 1815. */
const lives = (e) => Boolean(e.lastsTo) || e.type === 'indigenous';
const base = (id) => id.replace(/~\d+$/, '');
export const fittedBaseId = base;

export function fitStatesToLand(spatialEntities, topo, { ringOf, holesOf }) {
  const land = createLandFit(topo);
  const stats = { fitted: 0, bent: 0, regions: new Set() };
  const sketches = []; // [entity id, year, regions as sketched], for clearNeighbours
  for (const e of spatialEntities) {
    if (HANDS_OFF.has(e.type)) continue;
    const frames = e.overlays.filter((o) => o.year <= 1815 || lives(e)).sort((a, b) => a.year - b.year);
    if (!frames.length) continue;
    const read = (o) => new Map(o.regions.map((r) => {
      const ring = ringOf(r);
      const meta = typeof r === 'string' ? { id: r, name: r } : r;
      return [meta.id, ring && { meta, ring: ensureClockwise(ring), holes: (holesOf(r, ring) || []).map((h) => h.ring) }];
    }).filter(([, v]) => v));
    const sketched = frames.map(read);
    frames.forEach((o, i) => sketches.push([e.id, o.year, sketched[i]]));
    const rough = new Set();
    for (const m of sketched) for (const [id, v] of m) if (!rough.has(id) && isRough(land, v.ring, v.holes)) rough.add(id);
    let bent = false;
    const bend = (o) => NO_BEND.has(e.id) ? o : ({ ...o, regions: o.regions.map((r) => {
      if (typeof r === 'string' || !r.ring || rough.has(r.id) || land.straight(r.ring, 3).max < 3) return r;
      stats.bent += 1;
      bent = true;
      return { ...r, ring: land.wind(r.ring, 3) };
    }) });
    if (!rough.size) {
      const next = e.overlays.map(bend);
      if (bent) {
        e.overlays = next;
      }
      continue;
    }
    for (const id of rough) stats.regions.add(`${e.id}/${id}`);
    e.fitted = true;
    // Whole outlines fade in place, so keep the fade short: the state wasn't there twenty years early.
    e.edgeGrace = Math.min(Number(e.edgeGrace) || 20, 4);
    // A few district borders are long parallels or cuts (60° N in Canada): bend those too, but not Egypt's real ones.
    const soften = (r) => (REALLY_STRAIGHT.test(e.id) || land.straight(r, 4.4).max < 4.4 ? r : land.wind(r, 4));
    /** The state at one moment: original outlines in, fitted regions out. */
    const settle = (m, o) => {
      if (!m.size) return { o, key: `none${o.year}` }; // an intentional gap
      const taken = new Set();
      const cutBefore = [];
      const cellsBefore = [];
      const regions = [];
      const keys = [];
      for (const [id, v] of [...m].sort((a, b) => rough.has(a[0]) - rough.has(b[0]))) {
        if (!rough.has(id)) {
          const ring = land.straight(v.ring, 3).max >= 3 ? land.wind(v.ring, 3) : v.ring;
          regions.push({ ...v.meta, ring });
          cutBefore.push(ring);
          keys.push(`${id}:${ring.length}:${ring[0]}:${ring[ring.length >> 1]}`);
          continue;
        }
        let f = land.fit(v.ring, v.holes, taken);
        if (!f) {
          // A foothold too small for the grid (Goa): keep the sketch.
          if (ringKm2(v.ring) < 20000) {
            regions.push({ ...v.meta, ring: v.ring });
            keys.push(`${id}:sketch`);
          }
          continue;
        }
        // Two regions of one state never overlap.
        const met = f.list.length ? cutBefore : [...cutBefore, ...cellsBefore];
        if (met.some((p) => f.parts.some((q) => meet(boxOf(p), boxOf(q.ring))))) {
          const parts = land.pieces(clipping.difference(f.parts.map((p) => [p.ring, ...p.holes]), met.map((p) => [p])).map((p) => p.map(land.round)));
          if (!parts.length) continue;
          f = { ...f, parts };
        }
        (f.list.length ? cellsBefore : cutBefore).push(...f.parts.map((p) => p.ring));
        for (const c of f.list) taken.add(c);
        stats.fitted += 1;
        keys.push(`${id}:${f.key}`);
        const min = Math.max(120, Math.min(600, f.parts[0].km2 * 0.004));
        f.parts.filter((p, i) => i === 0 || p.km2 > min).slice(0, 40).forEach((p, i) => {
          const { ring: _r, holes: _h, ...meta } = v.meta;
          regions.push({ ...meta, id: i ? `${id}~${i + 1}` : id, ring: soften(p.ring), ...(p.holes.length ? { holes: p.holes.map((ring, k) => ({ id: `gap-${k + 1}`, name: 'Gap', ring })) } : {}) });
        });
      }
      // Too small for the cells (a town on an islet): keep the sketch rather than nothing.
      if (!regions.length && m.size) {
        const [id, v] = [...m][0];
        regions.push({ ...v.meta, ring: v.ring });
        keys.push(`${id}:sketch`);
      }
      return { o: { ...o, regions }, key: keys.join('|') };
    };
    const out = [];
    const put = (year, s) => {
      const last = out[out.length - 1];
      if (last && last.year >= year) return;
      out.push({ ...s.o, year });
    };
    let prev = null;
    frames.forEach((o, k) => {
      const now = settle(sketched[k], o);
      if (prev) {
        const [a, b] = [frames[k - 1].year, o.year];
        const gap = b - a;
        if (now.key !== prev.key && gap > 1) {
          const [A, B] = [sketched[k - 1], sketched[k]];
          const steps = Math.min(6, Math.floor(gap / 8));
          let cur = prev;
          for (let s = 1; s <= steps; s++) {
            const y = Math.round(a + (gap * s) / (steps + 1));
            const t = easeMorphT((y - a) / gap);
            const mid = new Map();
            for (const id of new Set([...A.keys(), ...B.keys()])) {
              const [p, q] = [A.get(id), B.get(id)];
              // A region on one side only comes or goes half way.
              if (p && q) {
                const same = p.ring.length === q.ring.length && p.ring.every((v, i) => v[0] === q.ring[i][0] && v[1] === q.ring[i][1]);
                mid.set(id, { ...p, ring: same ? p.ring : ensureClockwise(lerpRings(p.ring, q.ring, t)), holes: t < 0.5 ? p.holes : q.holes });
              } else if (p ? t < 0.5 : t >= 0.5) mid.set(id, p || q);
            }
            if (!mid.size) continue;
            const next = settle(mid, frames[k - 1]);
            sketches.push([e.id, y, mid]);
            if (next.key === cur.key) continue;
            put(y - 1, cur);
            put(y, next);
            cur = next;
          }
          put(b - 1, cur);
        }
      }
      put(o.year, now);
      prev = now;
    });
    const later = e.overlays.filter((o) => !frames.includes(o));
    // The outline is real geography now, so the globe lets it keep its colour nearly to the edge ('simplified', not 'schematic').
    e.overlays = [...out.map((o) => (o.approximation === 'schematic' || !o.approximation ? { ...o, approximation: 'simplified' } : o)), ...later].sort((a, b) => a.year - b.year);
  }
  clearNeighbours(spatialEntities, sketches, land);
  // Each change takes one year: hold an outline until the year before the next one.
  for (const e of spatialEntities) {
    if (!e.fitted) continue;
    const look = (o) => o.regions.map((r) => (typeof r === 'string' ? r : `${r.id}:${r.ring?.length}:${r.ring?.[0]}:${r.ring?.[(r.ring?.length || 0) >> 1]}:${r.holes?.length || 0}`)).join();
    e.overlays = e.overlays.flatMap((o, i, l) => {
      const next = l[i + 1];
      return next && next.year - o.year > 1 && look(next) !== look(o) ? [o, { ...o, year: next.year - 1 }] : [o];
    });
  }
  return stats;
}

const inRing = (r, x, y) => {
  let c = false;
  for (let i = 1; i < r.length; i++) {
    const [x1, y1] = r[i - 1];
    const [x2, y2] = r[i];
    if (y1 > y !== y2 > y && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1)) c = !c;
  }
  return c;
};
/** The globe draws a long side as a great circle, not a straight line on the map: add the points in between. */
const spheres = new WeakMap();
function onSphere(ring) {
  if (spheres.has(ring)) return spheres.get(ring);
  const R = Math.PI / 180;
  const vec = ([x, y]) => [Math.cos(y * R) * Math.cos(x * R), Math.cos(y * R) * Math.sin(x * R), Math.sin(y * R)];
  const out = ring.flatMap((b, i) => {
    const a = ring[i - 1];
    if (!i || Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) < 0.5 || Math.max(Math.abs(a[0]), Math.abs(b[0])) > 179) return [b];
    const [u, v] = [vec(a), vec(b)];
    const w = Math.acos(Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]));
    const n = Math.ceil(w / R / 0.25);
    return Array.from({ length: n }, (_, k) => {
      if (k === n - 1) return b;
      const t = (k + 1) / n;
      const [p, q] = [Math.sin((1 - t) * w) / Math.sin(w), Math.sin(t * w) / Math.sin(w)];
      const [x, y, z] = [0, 1, 2].map((j) => p * u[j] + q * v[j]);
      return [Math.round((Math.atan2(y, x) / R) * 1e4) / 1e4, Math.round((Math.asin(z) / R) * 1e4) / 1e4];
    });
  });
  spheres.set(ring, out);
  return out;
}
const boxOf = (r) => r.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [999, 999, -999, -999]);
const meet = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/**
 * A sketch that carefully left room for a neighbour (Morocco round Portuguese Ceuta) must still do so once fitted:
 * wherever a fitted state now covers land of another state that its sketch didn't cover, that land is cut out.
 */
function clearNeighbours(spatialEntities, sketches, land) {
  const boxes = new Map();
  const box = (r) => boxes.get(r) || boxes.set(r, boxOf(r)).get(r);
  const points = new Map();
  /** About 40 points inside a ring. */
  const sample = (r) => {
    if (points.has(r)) return points.get(r);
    const b = box(r);
    const n = 9;
    const out = [];
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const p = [b[0] + ((b[2] - b[0]) * (i + 0.5)) / n, b[1] + ((b[3] - b[1]) * (j + 0.5)) / n];
      if (inRing(r, ...p)) out.push(p);
    }
    points.set(r, out);
    return out;
  };
  const share = (r, polys) => {
    const pts = sample(r);
    const near = polys.filter((p) => meet(box(p[0]), box(r)));
    if (!near.length || !pts.length) return 0;
    return pts.filter(([x, y]) => near.some((p) => inRing(p[0], x, y) && !p.slice(1).some((h) => inRing(h, x, y)))).length / pts.length;
  };
  const drawn = new Map();
  for (const [id, year, m] of sketches) {
    if (!drawn.has(id)) drawn.set(id, []);
    drawn.get(id).push([year, [...m.values()].map((v) => [v.ring, ...v.holes])]);
  }
  for (const l of drawn.values()) l.sort((a, b) => a[0] - b[0]);
  const atCache = new Map();
  const at = (id, year) => {
    const k = `${id}@${year}`;
    if (!atCache.has(k)) atCache.set(k, (drawn.get(id) || []).filter(([y]) => y <= year).pop()?.[1] || []);
    return atCache.get(k);
  };
  const states = spatialEntities.filter((e) => !HANDS_OFF.has(e.type) && e.overlays.length);
  const holesOfRegion = (r) => (r.holes || []).filter((h) => h?.ring).map((h) => h.ring);
  const memo = new Map();
  /** Every outline of a state with the years it is on the globe. */
  const spans = (g) => {
    const fs = g.overlays;
    return fs.map((f, k) => ({ from: f.year, to: k + 1 < fs.length ? fs[k + 1].year - 1 : f.year, year: f.year, rings: f.regions.filter((r) => r.ring).map((r) => r.ring) }));
  };
  const all = new Map(states.map((g) => [g, spans(g)]));
  for (const e of states) {
    if (!e.fitted) continue;
    const out = [];
    for (const { from, to, year } of all.get(e)) {
      const o = e.overlays.find((f) => f.year === year);
      const mine = o.regions.filter((r) => r.ring);
      if (!mine.length || (year > 1815 && !lives(e))) {
        out.push(o);
        continue;
      }
      const before = at(e.id, year);
      const cut = [];
      for (const g of states) {
        if (g === e) continue;
        for (const s of all.get(g)) {
          if (s.to < from || s.from > to) continue;
          for (const ring of s.rings) {
            const seen = cut.find((c) => c.ring === ring);
            if (seen) {
              seen.from = Math.min(seen.from, s.from);
              seen.to = Math.max(seen.to, s.to);
              continue;
            }
            if (!mine.some((q) => meet(box(q.ring), box(ring)))) continue;
            if (share(ring, before) >= 0.35) continue; // the sketch covered it too: a conquest, or an old overlap
            const theirs = at(g.id, Math.max(year, s.from));
            if (before.some((p) => share(p[0], theirs) >= 0.25)) continue; // their sketch covered us
            const inside = share(ring, mine.map((q) => [q.ring, ...holesOfRegion(q)]));
            if (!inside && ring.length > 120 && !ring.some(([x, y]) => mine.some((q) => { const b = box(q.ring); return x > b[0] && x < b[2] && y > b[1] && y < b[3] && inRing(q.ring, x, y); })) && !mine.some((q) => q.ring.some(([x, y]) => { const b = box(ring); return x > b[0] && x < b[2] && y > b[1] && y < b[3] && inRing(ring, x, y); }))) continue;
            if (land.whole.has(ring) && mine.every((q) => land.whole.has(q.ring)) && inside < 0.03) continue;
            // A town-sized neighbour that is there most of the time is cut out throughout; others only while they are there.
            const [y0, y1] = [year, Math.max(year, (e.overlays.find((f) => f.year > year)?.year ?? year + 1) - 1)];
            const most = Math.min(s.to, y1) - Math.max(s.from, y0) >= (y1 - y0) * 0.5;
            cut.push({ ring, from: s.from, to: s.to, small: most && ringKm2(ring) < 12000 });
          }
        }
      }
      // A big neighbour that comes or goes meanwhile gets its own step.
      const last = e.overlays.find((f) => f.year > year);
      const starts = new Set([year]);
      if (last) for (const c of cut) if (!c.small) for (const y of [c.from, c.to + 1]) if (y > year && y < last.year) starts.add(y);
      const steps = [...starts].sort((a, b) => a - b);
      steps.forEach((start, i) => {
        const end = i + 1 < steps.length ? steps[i + 1] - 1 : to;
        const begin = i ? start : from;
        const now = cut.filter((c) => c.small || (c.from <= end && c.to >= begin)).map((c) => c.ring);
        const regions = now.length ? mine.flatMap((r) => {
          const near = now.filter((c) => meet(box(c), box(r.ring)));
          if (!near.length) return [r];
          let parts = memo.get(r.ring)?.find((m) => m.near.length === near.length && near.every((c, n) => c === m.near[n]))?.parts;
          if (!parts) {
            parts = land.pieces(clipping.difference([onSphere(r.ring), ...holesOfRegion(r)], near.map((c) => [onSphere(c)])).map((p) => p.map(land.round)), 2);
            memo.set(r.ring, [...(memo.get(r.ring) || []), { near, parts }]);
          }
          return parts.filter((p, n) => n === 0 || p.km2 > 150).map((p, n) => {
            const { holes: _h, ...meta } = r;
            return { ...meta, id: n ? `${r.id.replace(/~\d+$/, '')}~${r.id.match(/~(\d+)$/)?.[1] || ''}0${n}` : r.id, ring: p.ring, ...(p.holes.length ? { holes: p.holes.map((ring, k) => ({ id: `gap-${k + 1}`, name: 'Gap', ring })) } : {}) };
          });
        }) : mine;
        const next = { ...o, year: start, regions: regions.length ? regions : mine };
        // Steps are one year wide: hold the last shape until then.
        const held = out[out.length - 1];
        if (i && held && start - 1 > held.year) out.push({ ...held, year: start - 1 });
        out.push(next);
      });
      // The next dated outline was built with a hold just before it; keep that hold's shape the same as ours.
    }
    // Steps that turned out to change nothing are dropped again; the dated outlines stay.
    const same = (a, b) => a.regions.length === b.regions.length && a.regions.every((r, k) => r.id === b.regions[k].id && r.ring === b.regions[k].ring);
    const dated = new Set(e.overlays.map((o) => o.year));
    e.overlays = out.filter((o, i) => !i || i === out.length - 1 || dated.has(o.year) || !(same(o, out[i - 1]) && same(o, out[i + 1])));
    all.set(e, spans(e));
  }
}
