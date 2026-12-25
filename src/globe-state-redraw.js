/**
 * Day 123: states before 1815, two repairs (called after every country pack).
 *
 * 1. The Mongol Empire held no part of Central Asia until 1222, so nobody owned Merv or Samarkand in
 *    1221. Now: the former Qara Khitai lands in 1218, Transoxiana in 1220, Khwarazm and Khorasan in 1221.
 * 2. Large states first drawn with a handful of corners (SMOOTH below) get a smooth outline: a curve
 *    through the same points, so their extent and the cities inside them don't change. The country
 *    packs' shapes are left alone: they share exact borders with their neighbours.
 */
const QARA_KHITAI = [[74.5, 46.5], [80, 48], [84, 48], [87, 47.2], [87.2, 44.5], [87.5, 42], [84, 39.8], [80, 37.6], [76.5, 37.6], [74, 39.6], [71.8, 41.4], [71, 42.8], [72, 44.4], [74.5, 46.5]];
const TRANSOXIANA = [[62, 41.2], [64, 44], [67.8, 45.6], [71.6, 44.4], [70.6, 42.8], [71.4, 41.4], [71.5, 39], [68.5, 37.2], [65.5, 37.6], [63.2, 39.2], [62, 41.2]];
const KHWARAZM_KHORASAN = [[54.2, 41.8], [55.2, 44.4], [56.8, 47], [59, 48.2], [62.5, 48], [65, 46.9], [67.8, 45.6], [71.6, 44.4], [70.6, 42.8], [71.4, 41.4], [73.6, 39.6], [74, 37.6], [71, 36], [68.5, 34.4], [64.5, 34], [60.8, 34.2], [57, 35.4], [54.5, 37], [53.9, 39.5], [54.2, 41.8]];

function fixMongols(entity, ringOf) {
  const at = (y) => entity.overlays.filter((o) => o.year <= y).pop();
  const put = (year, label, change) => {
    const base = at(year);
    const regions = change(base.regions.filter((r) => r.id !== 'central-asia' && r.id !== 'zhetysu'));
    entity.overlays = [...entity.overlays.filter((o) => o.year !== year), { ...base, year, label: label || base.label, regions }].sort((a, b) => a.year - b.year);
  };
  const zhetysu = { id: 'zhetysu', name: 'Former Qara Khitai lands', ring: QARA_KHITAI };
  const west = { id: 'central-asia', name: 'Transoxiana, Khwarazm and Khorasan', ring: KHWARAZM_KHORASAN, holes: ['aral-sea'] };
  put(1217, 'Genghis Khan’s Mongolia', (r) => r);
  put(1218, 'Jebe takes the Qara Khitai lands (1218)', (r) => [...r, zhetysu]);
  put(1219, 'Genghis Khan invades the Khwarazmian Empire (1219)', (r) => [...r, zhetysu]);
  put(1220, 'Bukhara and Samarkand fall (1220)', (r) => [...r, zhetysu, { id: 'central-asia', name: 'Transoxiana', ring: TRANSOXIANA }]);
  put(1221, 'Merv, Nishapur and Urgench fall (1221)', (r) => [...r, zhetysu, west]);
  for (const y of entity.overlays.map((o) => o.year).filter((v) => v > 1221 && v < 1240)) put(y, null, (r) => [...r, zhetysu, west]);
}

/** Closed curve through every point of a closed ring (centripetal-ish Catmull–Rom, eased tangents). */
export function smoothRing(ring, steps = 4) {
  const p = ring.slice(0, -1);
  const n = p.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    const len = Math.hypot(c[0] - b[0], c[1] - b[1]);
    // Tangents no longer than the side they bend, so a short side next to a long one doesn't loop.
    const tan = (u, v) => {
      const k = Math.min(0.5, (0.75 * len) / Math.max(1e-6, Math.hypot(v[0] - u[0], v[1] - u[1])));
      return [(v[0] - u[0]) * k, (v[1] - u[1]) * k];
    };
    const m1 = tan(a, c);
    const m2 = tan(b, d);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push([0, 1].map((k) => Math.round(((2 * t3 - 3 * t2 + 1) * b[k] + (t3 - 2 * t2 + t) * m1[k] + (3 * t2 - 2 * t3) * c[k] + (t3 - t2) * m2[k]) * 1000) / 1000));
    }
  }
  out.push([...out[0]]);
  return out;
}

const SMOOTH = new Set([
  'mali-empire', 'songhai-empire', 'ghana-empire-ov', 'kush', 'maya', 'mississippian',
  'shang-china', 'zhou-china', 'qin-china', 'han-china', 'tang-china', 'tibetan-empire',
  'maurya-empire', 'gupta-empire', 'kushan-empire', 'mughal-empire',
  'parthian-empire', 'umayyad-caliphate', 'abbasid-caliphate', 'byzantine-empire',
  'gokturk-khaganate', 'uyghur-khaganate', 'khazar-khaganate',
  'visigothic-kingdom', 'pagan-kingdom', 'north-west-company',
  'apache', 'mapuche', 'comanche', 'lakota', 'navajo', 'cherokee', 'muscogee', 'choctaw', 'chickasaw', 'seminole',
]);
const MAX_CORNERS = 14; // rings with more points were traced, not sketched

export function applyStateRedraw(entities, ringOf) {
  fixMongols(entities.find((e) => e.id === 'mongol-empire'), ringOf);
  for (const entity of entities) {
    if (!SMOOTH.has(entity.id)) continue;
    entity.overlays = (entity.overlays || []).map((o) => {
      if (!(o.year < 1815)) return o;
      return {
        ...o,
        regions: (o.regions || []).map((r) => {
          const ring = ringOf(r);
          return ring && ring.length >= 6 && ring.length <= MAX_CORNERS ? { ...r, ring: smoothRing(ring) } : r;
        }),
      };
    });
  }
}
