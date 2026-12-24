/**
 * Every schematic globe shape, as baked by scripts/build-data.mjs from globe-overlays-source.js.
 *
 *   core.json     who exists and when: id, name, colour, type, keyframe years (loaded with the globe)
 *   shapes-N.json the keyframes needed to draw the years of one period: labels, regions, rings
 *   details.json  descriptions and sources for the detail panel
 *
 * `spatialEntities` has the same form as the source. A keyframe is just `{ year }` until a period
 * that needs it has loaded, so ask globeShapesReady(year) before drawing.
 */
import core from './generated/globe/core.json';
import { entitiesFromCore, applyShapes } from './globe-shapes-unpack.js';

const shapeFiles = import.meta.glob('./generated/globe/shapes-*.json', { import: 'default' });

export const spatialEntities = entitiesFromCore(core);

const periods = core.periods.map(([from, to], index) => ({ index, from, to, ready: false, promise: null }));
const periodAt = (year) => {
  const y = Math.round(Number(year));
  return periods.find((p) => y < p.to) || periods[periods.length - 1];
};

function loadPeriod(p) {
  p.promise ||= shapeFiles[`./generated/globe/shapes-${p.index}.json`]().then(
    (data) => {
      applyShapes(spatialEntities, data);
      p.ready = true;
    },
    (err) => {
      p.promise = null; // offline or a dropped request: the next call tries again
      throw err;
    },
  );
  return p.promise;
}

/** Can every shape of `year` be drawn now? */
export const globeShapesReady = (year) => periodAt(year).ready;

/** Load the shapes of `year`, then quietly the periods either side so scrubbing stays smooth. */
export function loadGlobeShapes(year) {
  const p = periodAt(year);
  const wanted = loadPeriod(p);
  wanted
    .then(() => {
      for (const q of [periods[p.index + 1], periods[p.index - 1]]) if (q) loadPeriod(q).catch(() => {});
    })
    .catch(() => {});
  return wanted;
}

let detailsReady = false;
let detailsPromise = null;
export const globeDetailsReady = () => detailsReady;
/** Descriptions and sources, for the detail panel. */
export function loadGlobeDetails() {
  detailsPromise ||= import('./generated/globe/details.json').then(
    (m) => {
      (m.default || m).forEach(([description, sources], i) => Object.assign(spatialEntities[i], { description, sources }));
      detailsReady = true;
    },
    (err) => {
      detailsPromise = null;
      throw err;
    },
  );
  return detailsPromise;
}
