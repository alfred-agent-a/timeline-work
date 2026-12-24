/**
 * Shared geometry for the flow checks (check-routes.js, check-migrations.js): is a point on land
 * (against the simplified nations TopoJSON), and the globe's own lat/lng interpolation.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { feature } from 'topojson-client';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const topo = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/nations.topo.json'), 'utf8'));
const polys = [];
for (const g of topo.objects.shapes.geometries) {
  const geom = feature(topo, g).geometry;
  for (const rings of geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates) {
    let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
    for (const [x, y] of rings[0]) {
      a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
    }
    polys.push({ bbox: [a, b, c, d], rings });
  }
}
const TOL = 0.25; // degrees (~25 km)
function segDist(px, py, ax, ay, bx, by, k) {
  const ux = (bx - ax) * k, uy = by - ay, vx = (px - ax) * k, vy = py - ay;
  const L = ux * ux + uy * uy;
  const t = L ? Math.max(0, Math.min(1, (vx * ux + vy * uy) / L)) : 0;
  return Math.hypot(vx - t * ux, vy - t * uy);
}
/**
 * Point → 'in' (on land), 'coast' (within TOL of it) or null, over a list of { bbox, rings }.
 * The nations data repeats the same outline in every period it is used, so exact repeats are dropped
 * and edges are filed by place: by 1° of latitude for the inside test (only edges that cross the
 * point's latitude count) and by 1° cell for the distance-to-coast test. Without that, the
 * country-pack check spends most of its time re-walking the same coastlines.
 */
function landTester(list) {
  const seen = new Set();
  const seenEdge = new Set();
  const outlines = []; // { bbox, bands: Map(1° of latitude → edges) }
  const byCell = new Map(); // 1° cell → outlines whose bbox reaches it
  const coast = new Map(); // 1° cell → edges that come within TOL of it
  const put = (m, k, v) => (m.has(k) ? m.get(k).push(v) : m.set(k, [v]));
  for (const p of list) {
    const key = JSON.stringify(p.rings);
    if (seen.has(key)) continue;
    seen.add(key);
    const [a, b, c, d] = p.bbox;
    const o = { bbox: p.bbox, bands: new Map() };
    outlines.push(o);
    for (let i = Math.floor(a); i <= Math.floor(c); i++) for (let j = Math.floor(b); j <= Math.floor(d); j++) put(byCell, i * 1000 + j, o);
    for (const r of p.rings) for (let i = 0, n = r.length, j = n - 1; i < n; j = i++) {
      const edge = [r[i][0], r[i][1], r[j][0], r[j][1]];
      const lo = Math.min(edge[1], edge[3]), hi = Math.max(edge[1], edge[3]);
      for (let y = Math.floor(lo); y <= Math.floor(hi); y++) put(o.bands, y, edge);
      if (i === 0) continue; // rings are closed: the j → 0 edge has no length
      const id = edge[0] < edge[2] || (edge[0] === edge[2] && edge[1] < edge[3]) ? edge.join() : [edge[2], edge[3], edge[0], edge[1]].join();
      if (seenEdge.has(id)) continue; // shared borders
      seenEdge.add(id);
      const far = Math.min(89.99, Math.max(Math.abs(lo), Math.abs(hi)) + TOL);
      const pad = TOL / Math.max(0.2, Math.cos((far * Math.PI) / 180));
      const x0 = Math.floor(Math.min(edge[0], edge[2]) - pad), x1 = Math.floor(Math.max(edge[0], edge[2]) + pad);
      for (let x = x0; x <= x1; x++) for (let y = Math.floor(lo - TOL); y <= Math.floor(hi + TOL); y++) put(coast, x * 1000 + y, edge);
    }
  }
  return (lat, lng) => {
    const band = Math.floor(lat);
    const cell = Math.floor(lng) * 1000 + band;
    for (const { bbox: [a, b, c, d], bands } of byCell.get(cell) || []) {
      if (lng < a || lng > c || lat < b || lat > d) continue;
      let inside = false;
      for (const [x, y, u, v] of bands.get(band) || []) if (y > lat !== v > lat && lng < ((u - x) * (lat - y)) / (v - y) + x) inside = !inside;
      if (inside) return 'in';
    }
    const k = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (const [x, y, u, v] of coast.get(cell) || []) if (segDist(lng, lat, u, v, x, y, k) < TOL) return 'coast';
    return null;
  };
}
export const landAt = landTester(polys);
/** The same linear lat/lng interpolation the globe uses (shortest way across the antimeridian). */
export function samplePath(points, stepDeg = 0.25) {
  const out = [];
  for (let i = 1; i < points.length; i++) {
    const [lat0, lng0raw] = points[i - 1];
    const [lat1, lng1] = points[i];
    let lng0 = lng0raw;
    while (Math.abs(lng0 - lng1) > 180) lng0 += lng0 < lng1 ? 360 : -360;
    const n = Math.max(1, Math.ceil(Math.hypot(lat1 - lat0, lng1 - lng0) / stepDeg));
    for (let s = i === 1 ? 0 : 1; s <= n; s++) {
      const t = s / n;
      let lng = lng0 + (lng1 - lng0) * t;
      lng = ((((lng + 180) % 360) + 360) % 360) - 180;
      out.push([lat0 + (lat1 - lat0) * t, lng]);
    }
  }
  return out;
}
export const kmBetween = ([a, b], [c, d]) => {
  const r = Math.PI / 180;
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
export const PORT_KM = 70;

/**
 * Land / sea check for one path. Land paths: every waypoint on land (or within ~25 km of the
 * coast). Sea paths: the line as drawn never crosses land, except the first / last PORT_KM and
 * legs marked `via`. Returns { error, samples }.
 */
export function checkPathTerrain(kind, p) {
  if (kind === 'land') {
    for (const pt of p.points) if (!landAt(pt[0], pt[1])) return { error: `waypoint ${pt} is not on land`, samples: 0 };
    return { error: null, samples: 0 };
  }
  if (p.via) return { error: null, samples: 0 };
  const first = p.points[0];
  const last = p.points[p.points.length - 1];
  let samples = 0;
  for (const s of samplePath(p.points)) {
    samples++;
    if (kmBetween(s, first) < PORT_KM || kmBetween(s, last) < PORT_KM) continue;
    if (landAt(s[0], s[1]) === 'in') return { error: `crosses land near ${s[0].toFixed(2)}, ${s[1].toFixed(2)}`, samples };
  }
  return { error: null, samples };
}

/**
 * Day 71: the same test against the close-zoom land (src/data/nations-fine.topo.json), for islands
 * too small for the simplified shapes (Jolo, Tawi-Tawi). Loaded on first use.
 */
let fineTest = null;
export function landAtFine(lat, lng) {
  if (!fineTest) {
    const finePolys = [];
    const fine = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/nations-fine.topo.json'), 'utf8'));
    for (const g of fine.objects.shapes.geometries) {
      const geom = feature(fine, g).geometry;
      if (!geom) continue;
      for (const rings of geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates) {
        let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
        for (const [x, y] of rings[0]) {
          a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y);
        }
        finePolys.push({ bbox: [a, b, c, d], rings });
      }
    }
    fineTest = landTester(finePolys);
  }
  return fineTest(lat, lng);
}
