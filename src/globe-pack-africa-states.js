/**
 * Day 125: inland Africa. About sixty African states that were missing from the globe, and real end
 * dates for the ones that used to vanish when the nations layer starts in 1815 (most lasted until the
 * colonial conquests of the 1880s–1900s).
 *
 * Edit scripts/africa-states.mjs (who, when, which districts, sources), then run
 * scripts/build-africa-states.mjs, which writes src/globe-africa-states.js. `lastsTo` is the first year
 * without the state; globe-nations.js keeps drawing it beside the nations until then.
 * Outlines follow modern districts, so they show where a state was, not a surveyed border.
 */
import { SHAPES, STATES, LASTED, TRIMS, POSTS } from './globe-africa-states.js';
import { ensureClockwise } from './globe-morph.js';

const LISTS = [
  { title: 'Wikipedia: List of kingdoms and empires in African history', url: 'https://en.wikipedia.org/wiki/List_of_kingdoms_and_empires_in_African_history' },
  { title: 'Natural Earth: admin-1 districts (public domain), used for the outline', url: 'https://www.naturalearthdata.com/' },
];
const page = (p) => ({ title: `Wikipedia: ${decodeURIComponent(p).replace(/_/g, ' ')}`, url: `https://en.wikipedia.org/wiki/${p}` });

export function africaStateEntities() {
  return STATES.map((s) => {
    const years = new Map();
    s.steps.forEach(([from, key], k) => {
      const until = (s.steps[k + 1]?.[0] ?? s.end) - 1;
      const regions = SHAPES[key].map((ring, r) => ({ id: r ? `part-${r + 1}` : 'core', name: s.name, ring: ensureClockwise(ring) }));
      const mid = Math.round((from + until) / 2);
      // At least three keyframes, and a one-year step wherever the outline changes.
      for (const y of k === 0 ? [from, mid, until] : [from, until]) years.set(y, { year: y, label: s.steps[k][2] || s.name, approximation: 'simplified', regions });
    });
    const named = s.steps.filter((x) => x[2]).map(([from, , name]) => [from, name]);
    return {
      id: s.id,
      name: s.name,
      ...(named.length ? { nameAt: named } : {}),
      type: 'state',
      color: s.color,
      edgeGrace: 1,
      ...(s.end > 1815 ? { lastsTo: s.end } : {}),
      confidence: { level: s.unsure ? 'conjectural' : 'approximate', reason: `${s.unsure ? 'Its first or last date is a round guess, not yet checked against a source.' : 'The dates are from the sources listed; early ones often rest on oral tradition.'} The outline follows modern districts and is only a guide to where the state was.` },
      description: `${s.name}, ${s.steps[0][0]}–${s.end}.${s.note ? ` ${s.note}` : ''}`,
      sources: [...s.wiki.map(page), ...LISTS],
      timelineItemIds: [],
      overlays: [...years.values()].sort((a, b) => a.year - b.year),
    };
  });
}

/** Older African states keep their last outline until they really ended. */
export function extendAfricanStates(spatialEntities) {
  for (const [id, end] of Object.entries(LASTED)) {
    const e = spatialEntities.find((x) => x.id === id);
    if (!e) throw new Error(`africa-states: no entity ${id}`);
    const last = e.overlays.reduce((a, b) => (b.year > a.year ? b : a));
    e.overlays.push({ ...last, year: end - 1 });
    e.lastsTo = end;
    e.edgeGrace = 1;
  }
}

/** Older shapes cut back where these states were, and the Portuguese coast reduced to its trading posts. */
export function applyAfricaTrims(spatialEntities) {
  const set = (id, region, year, change) => {
    const e = spatialEntities.find((x) => x.id === id);
    e.overlays = e.overlays.map((o) => (year == null || o.year === year ? { ...o, regions: o.regions.map((r) => (r.id === region ? { ...r, ...change } : r)) } : o));
  };
  for (const [key, ring] of Object.entries(TRIMS)) {
    const [, id, region, year] = key.match(/^(.+)\/(.+)@(\d+)$/);
    set(id, region, Number(year), { ring: ensureClockwise(ring) });
  }
  set('portuguese-empire', 'west-africa-coast', null, { name: 'Cacheu and Bissau (trading posts)', ring: ensureClockwise(POSTS) });
}
