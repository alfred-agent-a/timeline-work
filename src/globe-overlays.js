/**
 * Historical overlay spatial entities (Phase 4 / PR C + Day 14–18).
 * Day 18: activation clamped to linked timeline lifespan + overlay keyframe span.
 * Day 19: early Bronze Age fill (Mesopotamia, early Egypt, Shang, Phoenicia, Olmec, Kush).
 * Day 20: living borders — morph rings between overlay keyframes + soft lifespan dissolve.
 * Day 21: denser non-rectangular keyframes for hero empires + softer lifespan edge fades.
 * Day 22: colony fragment/split — distant possessions as separate region ids (no ocean-spanning morph).
 * Day 23: denser overlay coverage — rise→peak→decline keyframes for thin / peak-only empires.
 * Day 24: densify remaining 2-keyframe notables to ≥3 overlays.
 * Day 25: fill remaining timeline civilisations on the globe (27 polity overlays; people/presence later).
 * Day 26: overlap z-fight fix lives in globe-view (per-entity altitude); morph/opacity unchanged.
 * Day 34: stable feature `__id` (entity::region) so Globe.gl reuses meshes while scrubbing.
 * Day 27–28: people packs (human-atlas layer 2) — cultural/ethnolinguistic overlays via globe-people.js (20 entities).
 * Day 29: human presence layer (human-atlas layer 3) — inhabited-footprint overlays via globe-presence.js (~10 entities).
 * Day 32: ocean gaps — optional region `holes` (inland seas / lakes) rendered as GeoJSON Polygon inner rings.
 * Day 64: lidar-mapped presence shapes + certainty notes from the surveys (globe-lidar-shapes.js).
 *
 * Spatial entities + schematic region rings for Globe polygons.
 * Rings are intentionally rough — not GIS-accurate ancient borders.
 */

import { civilisations } from './civilisations.js';
import { warsItems } from './wars.js';
import { morphEntityAtYear } from './globe-morph.js';
import { resolveRegionHoles, SEA_HOLE_RINGS } from './globe-holes.js';
import { confidenceForEntity } from './globe-confidence.js';
import { REGION_RINGS, bboxToRing, resolveRegionRing } from './globe-region-rings.js';
// Browsers: src/globe-entities-baked.js. Node scripts: src/globe-overlays-source.js.
import { spatialEntities, globeShapesReady, loadGlobeShapes, globeDetailsReady, loadGlobeDetails } from '#globe-entities';

export { spatialEntities, globeShapesReady, loadGlobeShapes, globeDetailsReady, loadGlobeDetails };
export { REGION_RINGS, bboxToRing, resolveRegionRing };
export { resolveRegionHoles, SEA_HOLE_RINGS };

/** @typedef {'empire' | 'civilization' | 'state' | 'people' | 'presence' | 'indigenous' | 'other'} SpatialEntityType */
/** @typedef {'rough' | 'simplified' | 'schematic'} ApproximationLevel */

/**
 * @typedef {Object} RegionRef
 * @property {string} id
 * @property {string} [name]
 * @property {[number, number, number, number]} [bbox] west,south,east,north degrees
 * @property {[number, number][]} [ring] closed schematic polygon [lng,lat] (preferred for morph deform)
 * @property {(string|{ id?: string, name?: string, ring: [number, number][] })[]} [holes]
 *   Day 32: inner rings (ocean gaps) — SEA_HOLE_RINGS ids or inline rings; must sit inside the outer ring.
 */

/**
 * @typedef {Object} OverlaySnapshot
 * @property {number} year
 * @property {string} [label]
 * @property {ApproximationLevel} approximation
 * @property {(string|RegionRef)[]} regions
 */

/**
 * @typedef {Object} SpatialEntity
 * @property {string} id
 * @property {string} name
 * @property {string} color
 * @property {SpatialEntityType} type
 * @property {string} description
 * @property {number[]} [keyYears]
 * @property {OverlaySnapshot[]} overlays
 * @property {string[]} [timelineItemIds]
 * @property {{ title: string, url: string }[]} [sources]
 */

/**
 * Day 56 — the name an entity went by in `year` (e.g. "Archaic Greece" before 480 BCE, "Athens and
 * the Delian League" from 478). Entities without `nameAt` always use `name`.
 * @param {{ name: string, nameAt?: [number, string][] }} entity
 * @param {number} year
 */
export function entityNameAt(entity, year) {
  if (!entity) return '';
  const list = entity.nameAt;
  if (!Array.isArray(list) || !list.length || !Number.isFinite(Number(year))) return entity.name;
  let name = entity.name;
  for (const [from, n] of list) if (Number(year) >= from) name = n;
  return name;
}

/** @type {Map<string, SpatialEntity>} */
const spatialEntityById = new Map(spatialEntities.map((e) => [e.id, e]));

/**
 * Lookup a spatial entity by id (polity / people / presence).
 * @param {string} id
 * @returns {SpatialEntity|null}
 */
export function getSpatialEntityById(id) {
  if (!id) return null;
  return spatialEntityById.get(String(id)) || null;
}


/** @typedef {'polities' | 'peoples' | 'presence' | 'both'} OverlayLayerFilter */

/** Active globe layer filter (sidebar + polygons). */
let overlayLayerFilter = /** @type {OverlayLayerFilter} */ ('both');

export function getOverlayLayerFilter() {
  return overlayLayerFilter;
}

/**
 * @param {OverlayLayerFilter|string} layer
 * @returns {OverlayLayerFilter}
 */
export function setOverlayLayerFilter(layer) {
  const v = String(layer || 'both');
  overlayLayerFilter =
    v === 'polities' || v === 'peoples' || v === 'presence' || v === 'both' ? v : 'both';
  return overlayLayerFilter;
}

/**
 * @param {OverlayLayerFilter} [layer]
 * @returns {SpatialEntity[]}
 */
export function entitiesForLayer(layer = overlayLayerFilter) {
  if (layer === 'peoples') return spatialEntities.filter((e) => e.type === 'people');
  if (layer === 'presence') return spatialEntities.filter((e) => e.type === 'presence');
  if (layer === 'polities') {
    return spatialEntities.filter((e) => e.type !== 'people' && e.type !== 'presence');
  }
  return spatialEntities;
}

export function isPeopleEntity(entity) {
  return entity?.type === 'people';
}

export function isPresenceEntity(entity) {
  return entity?.type === 'presence';
}


/**
 * Build Globe.gl polygon features for entities active at `year`.
 * Day 20: morph region rings between bracketing overlay keyframes; soft dissolve at lifespan edges.
 * @returns {object[]} GeoJSON-like features with color/opacity props for Globe.gl accessors
 */
export function getOverlayPolygonFeatures(year, entities = entitiesForLayer()) {
  const y = Math.round(Number(year));
  if (!Number.isFinite(y)) return [];

  const active = getActiveOverlaysAtYear(y, entities);
  const features = [];
  const usedIds = new Set();

  for (const { entity, overlay: nearestOverlay } of active) {
    const lifespan = getEntityLifespan(entity);
    const morphed = morphEntityAtYear(
      entity,
      y,
      resolveRegionRing,
      lifespan,
      entityEdgeGrace(entity),
      resolveRegionHoles,
    );
    if (!morphed.length) continue;

    const people = isPeopleEntity(entity);
    const presence = isPresenceEntity(entity);
    // Day 44: how sure we are of this shape at this year (documented / approximate / conjectural).
    const conf = confidenceForEntity(entity, y, nearestOverlay);
    for (const part of morphed) {
      // People / presence read slightly softer so polity borders stay primary when both layers show.
      // Presence is a touch more translucent than people (inhabited footprint wash).
      let opacity = part.opacity;
      if (presence) {
        // Day 36: softer wash so a near-full modern presence layer never drowns polities / peoples;
        // the continent-scale inhabited-world layer is softest of all.
        const k = entity.id === 'global-modern-presence' ? 0.7 : 0.62;
        opacity = Math.max(0.05, Math.min(0.3, (part.opacity ?? 0.43) * k));
      } else if (people) {
        opacity = Math.max(0.08, Math.min(0.42, (part.opacity ?? 0.43) * 0.82));
      }
      // Day 34: stable Globe.gl object id (entity::region) so meshes are reused while scrubbing
      // instead of being torn down and rebuilt with a random id every year step.
      let stableId = `${entity.id}::${part.regionId || 'r'}`;
      for (let n = 2; usedIds.has(stableId); n++) stableId = `${entity.id}::${part.regionId || 'r'}#${n}`;
      usedIds.add(stableId);
      features.push({
        __id: stableId,
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          // Day 32: exterior (planar-CW) + optional holes (planar-CCW) — Globe.gl / d3-geo convention.
          coordinates: [part.ring, ...(part.holes || []).map((h) => h.ring)],
        },
        holeIds: (part.holes || []).map((h) => h.id),
        entityId: entity.id,
        name: entityNameAt(entity, y),
        regionId: part.regionId,
        regionName: part.regionName,
        color: entity.color,
        opacity,
        entityType: entity.type,
        approximation: part.approximation || nearestOverlay?.approximation || 'rough',
        confidence: conf.level,
        confidenceReason: conf.reason,
        overlayYear: y,
        morphT: part.morphT,
        properties: {
          entityId: entity.id,
          name: entityNameAt(entity, y),
          regionId: part.regionId,
          regionName: part.regionName,
          color: entity.color,
          opacity,
          entityType: entity.type,
          approximation: part.approximation || nearestOverlay?.approximation || 'rough',
          confidence: conf.level,
          morphT: part.morphT,
        },
      });
    }
  }

  return features;
}

/** Soft edge (years) past first/last overlay keyframe. Day 21: 20y for gentler appear/disappear. */
export const OVERLAY_EDGE_GRACE = 20;

/**
 * @deprecated Day 18 — was ±80 sticky activation; now an alias of OVERLAY_EDGE_GRACE.
 * Do not use as a “keep empire on” radius past death.
 */
export const OVERLAY_ACTIVE_WINDOW = OVERLAY_EDGE_GRACE;

/** @type {Map<string, { id: string, start?: number, end?: number }>} */
const timelineItemById = new Map();
for (const item of civilisations) timelineItemById.set(item.id, item);
for (const item of warsItems) timelineItemById.set(item.id, item);

/**
 * Inclusive [start, end] years when an entity may appear on the globe.
 * Intersection of:
 *   1) linked timeline item lifespan (union of timelineItemIds start/end), when any resolve
 *   2) [firstOverlay − grace, lastOverlay + grace]
 * So empires dissolve near their last keyframe / civ end — not ±80 years later.
 *
 * @param {SpatialEntity} entity
 * @returns {{ start: number, end: number }}
 */
/**
 * Day 56 — fade length (years) at an entity's first/last keyframe. Fast-changing ancient states
 * (Philip's Macedon → Alexander's empire) set a short `edgeGrace` so successors don't double up.
 */
export function entityEdgeGrace(entity) {
  const g = Number(entity?.edgeGrace);
  return Number.isFinite(g) && g >= 1 && g <= OVERLAY_EDGE_GRACE ? g : OVERLAY_EDGE_GRACE;
}

export function getEntityLifespan(entity) {
  let start = -Infinity;
  let end = Infinity;

  const overlayYears = (entity?.overlays || [])
    .map((o) => Number(o?.year))
    .filter((y) => Number.isFinite(y));
  if (overlayYears.length) {
    const g = entityEdgeGrace(entity);
    start = Math.min(...overlayYears) - g;
    end = Math.max(...overlayYears) + g;
  }

  const ids = entity?.timelineItemIds || [];
  let tStart = Infinity;
  let tEnd = -Infinity;
  let linked = false;
  for (const id of ids) {
    const item = timelineItemById.get(id);
    if (!item) continue;
    linked = true;
    if (Number.isFinite(item.start)) tStart = Math.min(tStart, item.start);
    if (Number.isFinite(item.end)) tEnd = Math.max(tEnd, item.end);
  }
  if (linked && Number.isFinite(tStart) && Number.isFinite(tEnd)) {
    start = Math.max(start, tStart);
    end = Math.min(end, tEnd);
  }

  return { start, end };
}

/**
 * Format a CE/BCE year for display.
 * @param {number} year
 */
export function formatOverlayYear(year) {
  const y = Math.round(Number(year));
  if (!Number.isFinite(y)) return '';
  if (y < 0) return `${Math.abs(y).toLocaleString()} BCE`;
  if (y === 0) return '1 BCE / 1 CE';
  return `${y.toLocaleString()} CE`;
}

/**
 * Entities whose lifespan includes `year` (timeline ∩ overlay keyframe span ± grace).
 * Nearest overlay supplies sidebar label; polygon geometry morphs in getOverlayPolygonFeatures (Day 20).
 * @param {number} year
 * @param {SpatialEntity[]} [entities]
 * @returns {{ entity: SpatialEntity, overlay: OverlaySnapshot|null, distance: number }[]}
 */
export function getActiveOverlaysAtYear(year, entities = entitiesForLayer()) {
  const y = Math.round(Number(year));
  if (!Number.isFinite(y)) return [];

  const results = [];
  for (const entity of entities) {
    const { start, end } = getEntityLifespan(entity);
    if (y < start || y > end) continue;

    let bestOverlay = null;
    let bestDist = Infinity;
    for (const overlay of entity.overlays || []) {
      const d = Math.abs(overlay.year - y);
      if (d < bestDist) {
        bestDist = d;
        bestOverlay = overlay;
      }
    }

    results.push({ entity, overlay: bestOverlay, distance: bestDist });
  }

  results.sort((a, b) => a.distance - b.distance || a.entity.name.localeCompare(b.entity.name));
  return results;
}
