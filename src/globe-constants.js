/**
 * Day 51: the few globe constants the timeline bundle needs before the globe chunk loads
 * (URL parsing, labels). Everything else globe-related lives behind src/globe-app.js.
 */
export const GLOBE_LAYER_KEYS = ['polities', 'peoples'];

/**
 * Day 122: one rule for reading the map. A crisp edge is a state with borders; a soft glow is a
 * people living roughly there. "Presence" shapes (unnamed farming and herding communities) are
 * part of Peoples, all in one warm yellow; named peoples keep a colour of their own.
 */
export const COMMUNITY_GLOW = '#FFD76A';

/** Glows that say nothing on their own: the whole world after 1700, and a double of a named people. */
export const QUIET_GLOWS = new Set(['global-modern-presence', 'aboriginal-australia-presence']);

/** A people's colour, lifted where it would sink into the dark imagery (Amazigh, Bantu …). */
export function glowColor(type, hex) {
  if (type === 'presence') return COMMUNITY_GLOW;
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || ''));
  if (!m) return hex;
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16));
  const light = (0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2]) / 255;
  const want = 0.6;
  if (light >= want) return hex;
  // Strengthen first (keeps the hue), then mix in white for what is still missing.
  const top = Math.max(...rgb);
  const k = Math.min(want / Math.max(light, 0.01), 255 / Math.max(top, 1));
  const l2 = light * k;
  const w = l2 >= want ? 0 : (want - l2) / (1 - l2);
  return `#${rgb.map((v) => Math.round(v * k + (255 - v * k) * w).toString(16).padStart(2, '0')).join('')}`;
}

/** Schematic polities hand over to the nations layer from this year (Day 41). */
export const NATIONS_START = 1815;

export const NATION_ID_PREFIX = 'nation-';
