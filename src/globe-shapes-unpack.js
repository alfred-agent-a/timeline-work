/** Reads the files scripts/build-data.mjs bakes (also used by scripts/check-globe-baked.js). */

/** core.json → entities whose keyframes have only a year until their period loads. */
export const entitiesFromCore = (core) => core.entities.map(({ years, ...entity }) => ({
  ...entity,
  overlays: years.map((year) => ({ year, approximation: 'schematic', regions: [] })),
}));

/** Rings are stored as whole-number steps of 1/1000° from one point to the next. */
function unpackRing(steps) {
  const ring = [];
  let x = 0;
  let y = 0;
  for (let i = 0; i < steps.length; i += 2) {
    x += steps[i];
    y += steps[i + 1];
    ring.push([x / 1000, y / 1000]);
  }
  return ring;
}

/** Fill in the keyframes a period file carries. */
export function applyShapes(spatialEntities, { rings: packed, keyframes }) {
  const rings = packed.map(unpackRing);
  for (const [entityIndex, frames] of keyframes) {
    const { overlays } = spatialEntities[entityIndex];
    for (const [overlayIndex, label, approximation, regions, confidence] of frames) {
      const overlay = overlays[overlayIndex];
      if (overlay.loaded) continue; // a neighbouring period brought it already
      overlay.loaded = true;
      overlay.label = label;
      overlay.approximation = approximation;
      if (confidence) overlay.confidence = confidence;
      overlay.regions = regions.map(([id, name, ring, holes]) => ({
        id,
        name,
        ring: rings[ring],
        ...(holes ? { holes: holes.map((h) => (typeof h === 'string' ? h : { ...h, ring: rings[h.ring] })) } : {}),
      }));
    }
  }
}
