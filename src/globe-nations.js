/**
 * Day 38 — nations layer for the globe (1914–2025 on Day 38, 1815–2025 since Day 41).
 *
 * Arthur: "the past 100 years or so should be filled up with nations since we now live in a
 * world full of nations". From 1815 (the Congress of Vienna) the hand-drawn schematic empires
 * hand off to real state polygons that change at real dates (German and Italian unification,
 * the Scramble for Africa, WWI breakups, decolonisation, 1991). Geometry: Natural Earth (public
 * domain) regrouped by year — see src/globe-nations-table.js + src/globe-nations-table-1815.js
 * (the date tables) and scripts/build-nations.mjs (the build). Before 1914 land outside any
 * state (e.g. inland Africa before the 1880s) is left to the peoples / presence layers.
 *
 * The table is bundled (cheap, synchronous: lookups, active checks, the sidebar list);
 * the polygons (~130 KB gzipped TopoJSON) are fetched lazily when the globe first mounts.
 */
import { feature } from 'topojson-client';
import {
  NATION_ENTITIES,
  NATION_ENTITIES_BY_ID,
  NATION_OWNERS,
  NATIONS_START,
  NATIONS_END,
  NATIONS_FULL_COVERAGE_START,
  nationColorGroup,
} from './globe-nations-table.js';
import { NATION_COLORS } from './data/nations-colors.js';
import { confidenceForNationPeriod } from './globe-confidence.js';
import { getOverlayPolygonFeatures, getActiveOverlaysAtYear, spatialEntities } from './globe-overlays.js';
import { HEAD_START, HEAD_START_FROM, SUCCESSOR, TOO_BIG } from './globe-nations-head-start.js';

export { NATIONS_START, NATIONS_END, NATIONS_FULL_COVERAGE_START, NATION_ENTITIES };

import { NATION_ID_PREFIX } from './globe-constants.js';

export { NATION_ID_PREFIX };

/** Day 38: schematic polities (empires) are replaced by the nations layer from this year (1815 since Day 41). */
export const NATIONS_HANDOFF_YEAR = NATIONS_START;

export const NATIONS_SOURCES = [
  { title: 'Natural Earth — admin-0 / admin-1 boundaries (public domain)', url: 'https://www.naturalearthdata.com/' },
  { title: 'Natural Earth terms of use', url: 'https://www.naturalearthdata.com/about/terms-of-use/' },
];

const KIND_OPACITY = { state: 0.56, dominion: 0.46, vassal: 0.44, colony: 0.4, disputed: 0.42 };

export function isNationEntityId(id) {
  return typeof id === 'string' && id.startsWith(NATION_ID_PREFIX);
}

function tableIdFrom(entityId) {
  return isNationEntityId(entityId) ? entityId.slice(NATION_ID_PREFIX.length) : null;
}

function periodEnd(per) {
  return per.to == null ? NATIONS_END + 1 : per.to;
}

// Day 124: states drawn before the nations table begins (src/globe-nations-head-start.js).
const headStart = new Map(
  HEAD_START.map(([id, names, { to = NATIONS_START, hides = [] } = {}]) => [
    id,
    {
      hides,
      periods: names.map(([from, name, extra = {}], i) => ({
        from,
        to: names[i + 1]?.[0] ?? to,
        name,
        ...extra,
        since: names[0][0],
        headStart: true,
        confidence: { level: 'approximate', reason: `The state is right for this date. The outline is ${extra.note ? 'a later one' : 'the one it had in the 1800s'}, so details may differ.${extra.note ? ` ${extra.note}` : ''}` },
      })),
    },
  ]),
);
function headStartPeriod(id, y) {
  return headStart.get(id)?.periods.find((p) => y >= p.from && y < p.to) || null;
}
/** "entity/region" and "entity/*" keys of hand-drawn shapes replaced at `y`. */
function hiddenByHeadStart(y) {
  const out = new Set(TOO_BIG);
  for (const [id, row] of headStart) if (row.hides.length && headStartPeriod(id, y)) for (const k of row.hides) out.add(k);
  return out;
}

/** The table period active for a nation at `year`, or null. */
export function getNationPeriodAtYear(entityOrId, year) {
  const ent = typeof entityOrId === 'string' ? NATION_ENTITIES_BY_ID.get(tableIdFrom(entityOrId) ?? entityOrId) : entityOrId;
  if (!ent) return null;
  const y = Math.round(Number(year));
  if (y < NATIONS_START) return headStartPeriod(ent.id, y);
  return ent.periods.find((p) => y >= p.from && y < periodEnd(p)) || null;
}

export function isNationActiveAtYear(entityId, year) {
  return Boolean(getNationPeriodAtYear(entityId, year));
}

/** Nearest year (to `year`) at which the nation exists — for sidebar / deep-link jumps. */
export function nearestNationYear(entityId, year) {
  const ent = NATION_ENTITIES_BY_ID.get(tableIdFrom(entityId) ?? entityId);
  if (!ent) return null;
  const y = Math.round(Number(year));
  let best = null;
  for (const p of ent.periods) {
    const lo = p.from;
    const hi = periodEnd(p) - 1;
    const c = Math.min(hi, Math.max(lo, y));
    if (best == null || Math.abs(c - y) < Math.abs(best - y)) best = c;
  }
  return best;
}

export function nationColorFor(ent, per) {
  return NATION_COLORS[nationColorGroup(ent, per)] || '#9AA3AD';
}

// The same state keeps one colour across 1815.
for (const e of spatialEntities) {
  const next = NATION_ENTITIES_BY_ID.get(SUCCESSOR[e.id]);
  if (next) e.color = NATION_COLORS[nationColorGroup(next, {})] || e.color;
}

export function nationKindLabel(per) {
  const kind = per?.kind || 'state';
  if (kind === 'colony') {
    const adj = NATION_OWNERS[per.owner] || '';
    return `${adj} colony / protectorate`.trim();
  }
  if (kind === 'dominion') return 'British dominion';
  if (kind === 'vassal') {
    const adj = NATION_OWNERS[per.owner] || '';
    return `Autonomous state under ${adj} suzerainty`.replace(/\s+/g, ' ');
  }
  if (kind === 'disputed') return 'Disputed / occupied';
  return per?.headStart ? 'State' : 'Nation';
}

function formatSpan(from, to) {
  // The layer starts in 1815, so a period "from 1815" usually began earlier.
  if (from <= NATIONS_START) return to == null ? `Throughout ${NATIONS_START}–today` : `Until ${to}`;
  return to == null ? `From ${from}` : `${from}–${to}`;
}

function describeNation(ent) {
  // Day 41: consecutive periods with the same name and status (e.g. the Russian Empire's
  // stepwise conquests) read as one line, with their notes in order.
  const runs = [];
  for (const p of ent.periods) {
    const label = p.name || ent.name;
    const last = runs[runs.length - 1];
    if (last && last.to === p.from && last.label === label && (last.p.kind || 'state') === (p.kind || 'state') && last.p.owner === p.owner) {
      last.to = p.to;
      if (p.note) last.notes.push(p.note);
    } else {
      runs.push({ p, label, from: p.from, to: p.to, notes: p.note ? [p.note] : [] });
    }
  }
  const lines = runs.map(({ p, label, from, to, notes }) => {
    // "Gold Coast (British)" already says who ruled it; otherwise add the status.
    const kind = p.kind && p.kind !== 'state' && !label.includes('(') ? ` (${nationKindLabel(p)})` : '';
    const note = notes.length ? ` — ${notes.map((n) => n.replace(/\.+$/, '')).join('; ')}` : '';
    return `${formatSpan(from, to)}: ${label}${kind}${note}.`;
  });
  const early = headStart.get(ent.id)?.periods || [];
  lines.unshift(...early.map((p, i) => `${early[i + 1] || p.to < NATIONS_START ? `${p.from}–${p.to}` : `From ${p.from}`}: ${p.name}.`));
  return (
    `${lines.join(' ')} ` +
    'Borders are Natural Earth (public domain) lines regrouped by year; before 1945 many shifts are approximated at province level, and 19th-century borders follow today’s provinces.'
  );
}

/**
 * A detail-panel-ready entity for a nation (same shape the globe code uses for polities).
 * @param {string} entityId e.g. `nation-france`
 * @param {number} [year] picks the period name / colour for that year
 */
export function getNationEntityById(entityId, year) {
  const ent = NATION_ENTITIES_BY_ID.get(tableIdFrom(entityId) ?? '');
  if (!ent) return null;
  const per = (year != null && getNationPeriodAtYear(ent, year)) || ent.periods[ent.periods.length - 1];
  const first = ent.periods[0];
  const last = ent.periods[ent.periods.length - 1];
  return {
    id: NATION_ID_PREFIX + ent.id,
    tableId: ent.id,
    name: per.name || ent.name,
    baseName: ent.name,
    type: 'nation',
    nationKind: per.kind || 'state',
    kindLabel: nationKindLabel(per),
    period: per,
    color: nationColorFor(ent, per),
    description: describeNation(ent),
    sources: NATIONS_SOURCES,
    timelineItemIds: ent.timelineItemIds || [],
    firstYear: first.from,
    lastYear: last.to == null ? NATIONS_END : last.to - 1,
    keyYears: ent.periods.map((p) => p.from),
  };
}

/** Nations active at `year`, as `{ entity, period }` sorted by display name. */
export function getActiveNationsAtYear(year) {
  const y = Math.round(Number(year));
  if (!(y >= HEAD_START_FROM && y <= NATIONS_END)) return [];
  const out = [];
  for (const ent of NATION_ENTITIES) {
    const per = getNationPeriodAtYear(ent, y);
    if (per) out.push({ entity: getNationEntityById(NATION_ID_PREFIX + ent.id, y), period: per });
  }
  out.sort((a, b) => a.entity.name.localeCompare(b.entity.name));
  return out;
}

/** Schematic polities stop at the handoff year so empires never double-paint over nations. */
export function isSupersededByNations(entity, year) {
  if (!entity || entity.type === 'people' || entity.type === 'presence' || entity.type === 'nation' || entity.type === 'indigenous') return false;
  const y = Math.round(Number(year));
  // Day 125: African states that outlived 1815 stay until they really ended (globe-pack-africa-states.js).
  return y >= NATIONS_HANDOFF_YEAR && !(y < entity.lastsTo);
}
const LASTS_TO = new Map(spatialEntities.filter((e) => e.lastsTo).map((e) => [e.id, e.lastsTo]));

/** Day 124: the country packs stop at 1813 and nations start in 1815; 1814 (once blank) keeps 1813's shapes. */
const handDrawnYear = (y) => (y === NATIONS_HANDOFF_YEAR - 1 ? y - 1 : y);

/** getActiveOverlaysAtYear minus the polities the nations layer replaces. */
export function getActiveSchematicOverlaysAtYear(year) {
  return getActiveOverlaysAtYear(handDrawnYear(Math.round(Number(year)))).filter(({ entity }) => !isSupersededByNations(entity, year));
}

// ---------------------------------------------------------------------------
// Polygons (lazy TopoJSON)
// ---------------------------------------------------------------------------
let topo = null;
let loadPromise = null;
/** @type {Map<number, object>} shape index → MultiPolygon geometry (shared, so Globe.gl reuses meshes) */
const shapeGeometry = new Map();
/** @type {Map<string, object>} feature cache keyed by entity::shape::year-period */
const featureCache = new Map();
const loadedListeners = new Set();

export function isNationsLoaded() {
  return Boolean(topo);
}

export function onNationsLoaded(cb) {
  if (typeof cb !== 'function') return () => {};
  if (topo) {
    cb();
    return () => {};
  }
  loadedListeners.add(cb);
  return () => loadedListeners.delete(cb);
}

/** Inject a topology directly (validation scripts / tests). */
export function setNationsTopology(t) {
  topo = t;
  shapeGeometry.clear();
  featureCache.clear();
  shapeBoxes = null;
}

export function loadNationsTopology() {
  if (topo) return Promise.resolve(topo);
  if (loadPromise) return loadPromise;
  const url = new URL('./data/nations.topo.json', import.meta.url);
  loadPromise = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`nations topology HTTP ${r.status}`);
      return r.json();
    })
    .then((t) => {
      setNationsTopology(t);
      for (const cb of loadedListeners) {
        try {
          cb();
        } catch (err) {
          console.warn('nations loaded listener failed', err);
        }
      }
      loadedListeners.clear();
      return t;
    })
    .catch((err) => {
      loadPromise = null;
      console.warn('Failed to load nations layer:', err);
      throw err;
    });
  return loadPromise;
}

function geometryForShape(s) {
  let g = shapeGeometry.get(s);
  if (!g && topo) {
    g = feature(topo, topo.objects.shapes.geometries[s]).geometry;
    shapeGeometry.set(s, g);
  }
  return g;
}

// ---------------------------------------------------------------------------
// Day 40: close-zoom borders. A second, finer TopoJSON (same table and shape indices,
// simplified 2 km² instead of 40 km², islands down to 100 km²) is fetched the first time the
// camera comes close; the globe swaps it in only for shapes near the centre of the view, so
// phones never mesh the whole fine world at once.
// ---------------------------------------------------------------------------
let fineTopo = null;
let finePromise = null;
const fineGeometry = new Map();
let shapeBoxes = null;

export function isNationsFineLoaded() {
  return Boolean(fineTopo);
}

export function loadNationsFineTopology() {
  if (fineTopo) return Promise.resolve(fineTopo);
  if (finePromise) return finePromise;
  const url = new URL('./data/nations-fine.topo.json', import.meta.url);
  finePromise = fetch(url)
    .then((r) => {
      if (!r.ok) throw new Error(`fine nations topology HTTP ${r.status}`);
      return r.json();
    })
    .then((t) => {
      // Guard: only usable if it was built from the same table (same shape indices).
      if (!topo || t.objects?.shapes?.geometries?.length !== topo.objects.shapes.geometries.length) {
        throw new Error('fine nations topology does not match the coarse one');
      }
      fineTopo = t;
      fineGeometry.clear();
      return t;
    })
    .catch((err) => {
      finePromise = null;
      console.warn('Fine borders unavailable (keeping the coarse ones):', err);
      throw err;
    });
  return finePromise;
}

function fineGeometryForShape(s) {
  let g = fineGeometry.get(s);
  if (!g && fineTopo) {
    g = feature(fineTopo, fineTopo.objects.shapes.geometries[s]).geometry;
    if (!g || !g.coordinates?.length) return null;
    fineGeometry.set(s, g);
  }
  return g || null;
}

/** Per-part lng/lat boxes of each coarse shape (lng unwrapped across the antimeridian). */
function getShapeBoxes() {
  if (shapeBoxes || !topo) return shapeBoxes;
  shapeBoxes = topo.objects.shapes.geometries.map((_, s) => {
    const g = geometryForShape(s);
    const boxes = [];
    for (const poly of g?.coordinates || []) {
      const ring = poly[0] || [];
      let lo = Infinity;
      let hi = -Infinity;
      let la = Infinity;
      let lb = -Infinity;
      for (const [x, y] of ring) {
        if (x < lo) lo = x;
        if (x > hi) hi = x;
        if (y < la) la = y;
        if (y > lb) lb = y;
      }
      if (hi - lo > 180) {
        lo = Infinity;
        hi = -Infinity;
        for (const [x] of ring) {
          const u = x < 0 ? x + 360 : x;
          if (u < lo) lo = u;
          if (u > hi) hi = u;
        }
      }
      if (Number.isFinite(lo)) boxes.push([lo, la, hi, lb]);
    }
    return boxes;
  });
  return shapeBoxes;
}

function angularDistDeg(lat1, lng1, lat2, lng2) {
  const r = Math.PI / 180;
  const a =
    Math.sin(((lat2 - lat1) * r) / 2) ** 2 +
    Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return (2 * Math.asin(Math.min(1, Math.sqrt(a)))) / r;
}

function boxNearCap(box, lat, lng, radiusDeg) {
  const [lo, la, hi, lb] = box;
  const cy = Math.max(la, Math.min(lb, lat));
  let best = Infinity;
  for (const L of [lng, lng + 360, lng - 360]) {
    const cx = Math.max(lo, Math.min(hi, L));
    best = Math.min(best, angularDistDeg(lat, L, cy, cx));
  }
  return best <= radiusDeg;
}

/**
 * Shape indices active at `year` with any part within `radiusDeg` of (lat, lng).
 * @returns {Set<number>}
 */
export function nationShapesNear(year, lat, lng, radiusDeg) {
  const out = new Set();
  const boxes = getShapeBoxes();
  if (!boxes) return out;
  const y = Math.round(Number(year));
  if (y < HEAD_START_FROM) return out;
  for (const [, shape] of shapesAt(y)) {
    if (out.has(shape)) continue;
    if ((boxes[shape] || []).some((b) => boxNearCap(b, lat, lng, radiusDeg))) out.add(shape);
  }
  return out;
}

/** [table id, shape index] pairs drawn at `y` (before 1815: the head-start list). */
function shapesAt(y) {
  if (y >= NATIONS_START) return topo.versions.filter(([, from, to]) => y >= from && y < to).map(([id, , , shape]) => [id, shape]);
  const out = [];
  for (const [id, row] of headStart) {
    const per = headStartPeriod(id, y);
    if (!per) continue;
    const at = per.shapeYear || NATIONS_START;
    for (const [vid, from, to, shape] of topo.versions) if (vid === id && at >= from && at < to) out.push([id, shape]);
  }
  return out;
}

/** Globe.gl polygon features for the nations active at `year` (empty until loaded). */
export function getNationPolygonFeatures(year, fineShapes = null) {
  const y = Math.round(Number(year));
  if (!topo || !(y >= HEAD_START_FROM && y <= NATIONS_END)) return [];
  const out = [];
  for (const [tableId, shape] of shapesAt(y)) {
    const ent = NATION_ENTITIES_BY_ID.get(tableId);
    if (!ent) continue;
    const per = getNationPeriodAtYear(ent, y);
    if (!per) continue;
    const fine = Boolean(fineShapes && fineTopo && fineShapes.has(shape) && fineGeometryForShape(shape));
    // Day 44: confidence can change at 1914 within one period (African claim era), so it is in the key.
    const conf = confidenceForNationPeriod(per, y, tableId);
    const key = `${tableId}::${shape}::${per.from}${fine ? '::fine' : ''}::${conf.level}${per.headStart ? `::hs${headStartOpacity(tableId, per, y)}` : ''}`;
    let f = featureCache.get(key);
    if (!f) {
      const geometry = fine ? fineGeometryForShape(shape) : geometryForShape(shape);
      if (!geometry || !geometry.coordinates.length) continue;
      const kind = per.kind || 'state';
      const color = nationColorFor(ent, per);
      const opacity = (KIND_OPACITY[kind] ?? KIND_OPACITY.state) * (per.headStart ? headStartOpacity(tableId, per, y) : 1);
      const name = per.name || ent.name;
      const entityId = NATION_ID_PREFIX + tableId;
      f = {
        // Same shape → same Globe.gl object id, so renames (e.g. Persia → Iran) reuse meshes.
        __id: `${entityId}::s${shape}${fine ? '::fine' : ''}`,
        type: 'Feature',
        geometry,
        entityId,
        name,
        regionId: `s${shape}`,
        regionName: name,
        color,
        opacity,
        entityType: 'nation',
        nationKind: kind,
        approximation: 'simplified',
        confidence: conf.level,
        confidenceReason: conf.reason,
        detail: fine ? 'fine' : 'coarse',
        // Day 42: [lng, lat, areaKm2, clearKm] from the build (scripts/build-nations.mjs).
        labelAnchor: topo.labels?.[shape] || null,
        properties: { entityId, name, regionId: `s${shape}`, color, opacity, entityType: 'nation', nationKind: kind, confidence: conf.level },
      };
      featureCache.set(key, f);
    }
    out.push(f);
  }
  return out;
}

/** A newly drawn state deepens over its first 30 years, unless it takes over from a hand-drawn shape. */
function headStartOpacity(id, per, y) {
  if (headStart.get(id).hides.length) return 0.9;
  return Math.round((0.35 + 0.55 * Math.min(1, (y - per.since) / 30)) * 20) / 20;
}

/**
 * Everything the globe draws at `year`: schematic presence / peoples / pre-1815 polities,
 * plus nations from 1815, plus Day 60 indigenous nations (which persist past the handoff).
 * `hidePolities` (Day 40 layer toggle) drops nations and keeps peoples / presence / indigenous
 * undimmed. Other polities are dropped from the handoff year on (no double-painting of, say,
 * the British Empire over independent nations).
 */
export function getGlobePolygonFeatures(year, { hidePolities = false, fineShapes = null } = {}) {
  const y = Math.round(Number(year));
  const schematic = getOverlayPolygonFeatures(handDrawnYear(y));
  // Until the TopoJSON arrives, keep the schematic empires so the globe is never empty.
  if (!topo || y < HEAD_START_FROM) return schematic;
  if (y < NATIONS_HANDOFF_YEAR) {
    const hidden = hiddenByHeadStart(y);
    const drawn = hidden.size ? schematic.filter((f) => !hidden.has(`${f.entityId}/*`) && !hidden.has(`${f.entityId}/${String(f.regionId).replace(/~\d+$/, '')}`)) : schematic;
    if (hidePolities) return drawn;
    // Hand-drawn states firm up over the 1700s, so they meet the nations layer at a similar strength.
    const firm = 1 + 0.3 * Math.max(0, Math.min(1, (y - 1700) / 100));
    for (const f of drawn) if (f.entityType !== 'people' && f.entityType !== 'presence') f.opacity = Math.min(0.56, f.opacity * firm);
    return [...getNationPolygonFeatures(y, fineShapes), ...drawn];
  }
  const kept = [];
  const lasting = [];
  const indigenous = [];
  for (const f of schematic) {
    // Day 60: Indigenous nations keep full colour after 1815 (removals, reservations, Mapuche).
    if (f.entityType === 'indigenous') {
      indigenous.push(f);
      continue;
    }
    if (f.entityType !== 'people' && f.entityType !== 'presence') {
      if (y < LASTS_TO.get(f.entityId)) {
        f.opacity = Math.min(0.56, f.opacity * 1.3); // the strength it had in 1814
        lasting.push(f);
      }
      continue;
    }
    // Day 40: with Polities / Nations switched off, peoples and presence come back to full
    // strength and their own band, so they can be tapped on land again.
    kept.push(hidePolities ? f : dimmedForNationsEra(f, y));
  }
  if (hidePolities) return [...kept, ...indigenous];
  // Indigenous on top of nations so Removal / reservation shapes stay visible over US/Chile fills.
  return [...kept, ...getNationPolygonFeatures(y, fineShapes), ...lasting, ...indigenous];
}

/**
 * In the nations era the land is already filled, so the schematic presence wash and peoples
 * hatch step back (fainter fill, softer edge) and the borders read first. Same geometry object,
 * so Globe.gl keeps its meshes.
 */
const NATIONS_ERA_DIM = { presence: 0.35, people: 0.5 };
// Day 41: before 1914 the nations layer leaves stateless land empty, where peoples / presence
// are the only thing drawn, so they step back less.
const NATIONS_ERA_DIM_PARTIAL = { presence: 0.6, people: 0.8 };
const dimCache = new WeakMap();
const dimCachePartial = new WeakMap();
function dimmedForNationsEra(f, year) {
  const partial = year < NATIONS_FULL_COVERAGE_START;
  const cache = partial ? dimCachePartial : dimCache;
  let d = cache.get(f);
  if (!d) {
    const k = (partial ? NATIONS_ERA_DIM_PARTIAL : NATIONS_ERA_DIM)[f.entityType] ?? 1;
    const opacity = (Number(f.opacity ?? f.properties?.opacity) || 0.4) * k;
    d = { ...f, opacity, nationsEraDim: true, properties: { ...(f.properties || {}), opacity } };
    cache.set(f, d);
  }
  return d;
}
