/**
 * Prints IT_PIECES for src/globe-pack-italy.js: Italy's provinces (Natural Earth, public domain) joined into pieces
 * that share their borders exactly.   node scripts/build-italy-pieces.mjs
 * Needs Natural Earth's districts in .cache/natural-earth (see the top of build-nations.mjs).
 */
import { readFileSync } from 'node:fs';
import clipping from 'polygon-clipping';
import { topology } from 'topojson-server';
import { merge } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';

const PIECES = {
  // The north-west and centre: Savoy, Milan and their neighbours
  AOS: ['Aoste'],
  TOR: ['Turin'],
  CUN: ['Cuneo'],
  BIE: ['Biella'],
  VCL: ['Vercelli'],
  AST: ['Asti'],
  NVR: ['Verbano-Cusio-Ossola', 'Novara'],
  ALE: ['Alessandria'],
  MIL: ['Varese', 'Milano', 'Lecco', 'Monza e Brianza'],
  COM: ['Como', 'Sondrio', 'Lodi'],
  PAV: ['Pavia'],
  BGO: ['Bergamo'],
  BRE: ['Brescia'],
  CRE: ['Cremona'],
  MAN: ['Mantova'],
  PIA: ['Piacenza', 'Parma'],
  MOD: ['Reggio Emilia', 'Modena'],
  TRN: ['Trento'],
  BOZ: ['Bozen'],
  // The Veneto and Friuli, in the order Venice took them
  TVI: ['Treviso'],
  PDV: ['Padova', 'Vicenza', 'Verona'],
  FRI: ['Belluno', 'Udine', 'Pordenone'],
  GOR: ['Gorizia', 'Trieste'],
  VEN: ['Venezia'],
  LIG: ['Imperia', 'La Spezia', 'Genova', 'Savona'],
  // Tuscany, in the order Florence took it
  FIR: ['Firenze', 'Prato'],
  PST: ['Pistoia'],
  ARZ: ['Arezzo'],
  PIS: ['Pisa'],
  LVO: ['Livorno'],
  LUQ: ['Lucca', 'Massa-Carrara'],
  SNA: ['Siena', 'Grosseto'],
  RAV: ['Rimini', 'Ferrara', 'Ravenna', 'Forlì-Cesena', 'Bologna', 'Serravalle', 'Domagnano', 'Faetano', 'Montegiardino', 'Fiorentino', 'Chiesanuova', 'San Marino', 'Acquaviva', 'Borgo Maggiore'],
  ROV: ['Rovigo'],
  ANC: ['Pesaro e Urbino', 'Ancona'],
  SPO: ['Terni', 'Perugia', 'Rieti'],
  MAC: ['Macerata', 'Fermo', 'Ascoli Piceno'],
  ABR: ["L'Aquila", 'Teramo', 'Pescara', 'Chieti'],
  LAZ: ['Latina', 'Roma', 'Viterbo', 'Frosinone', 'Vatican'],
  NAP: ['Napoli'],
  BEN: ['Caserta', 'Benevento', 'Avellino', 'Campobasso', 'Isernia', 'Salerno'],
  FOG: ['Foggia'],
  LUC: ['Matera', 'Potenza'],
  BAR: ['Bari', 'Barletta-Andria Trani'],
  TAR: ['Taranto', 'Brindisi'],
  LEC: ['Lecce'],
  COS: ['Cosenza'],
  CAL: ['Crotene', 'Catanzaro', 'Reggio Calabria', 'Vibo Valentia'],
  SIW: ['Trapani', 'Palermo', 'Agrigento', 'Caltanissetta', 'Enna'],
  SIS: ['Ragusa', 'Siracusa'],
  SIE: ['Messina', 'Catania'],
  SAR: ['Carbonia-Iglesias', 'Sassari', 'Nuoro', 'Olbia-Tempio', 'Oristrano', 'Medio Campidano', 'Cagliari', 'Ogliastra'],
};
const world = JSON.parse(readFileSync(new URL('../.cache/natural-earth/ne_10m_admin_1_states_provinces.geojson', import.meta.url), 'utf8')).features;
const all = world.filter((f) => f.geometry && ['ITA', 'SMR', 'VAT'].includes(f.properties.adm0_a3));
const unused = new Set(all.map((f) => f.properties.name));
const join = (features) => simplify(presimplify(topology({ d: { type: 'FeatureCollection', features } }, 1e6)), 1e-5);
const topo = join(all);
const area = (r) => Math.abs(r.slice(1).reduce((a, [x, y], i) => a + (x - r[i][0]) * (y + r[i][1]), 0) / 2);
const round = (r) => r.map((p) => p.map((v) => Math.round(v * 1000) / 1000)).filter((p, i, a) => !i || p.join() !== a[i - 1].join());
for (const [key, names] of Object.entries(PIECES)) {
  for (const n of names) if (!unused.delete(n)) throw new Error(`${n}: not a district, or used twice`);
  const polys = merge(topo, topo.objects.d.geometries.filter((g) => names.includes(g.properties.name))).coordinates;
  // Islands under about 100 km² are left out.
  const rings = polys.map((p) => round(p[0])).filter((r) => area(r) > 0.011).sort((a, b) => area(b) - area(a));
  console.log(`  ${key}: ${JSON.stringify(rings)},`);
}
if (unused.size) throw new Error(`not used: ${[...unused]}`);

// The county of Nice (see NICE in globe-pack-italy.js): today's Alpes-Maritimes east of the Var and north of the Esteron,
// the border of 1760. Natural Earth has neither river, so the line between them is drawn by hand.
const withNice = join([...all, world.find((f) => f.properties.iso_3166_2 === 'FR-06')]);
const nice = merge(withNice, withNice.objects.d.geometries.slice(-1)).coordinates;
const west = [[6.3, 43.4], [7.195, 43.4], [7.205, 43.65], [7.19, 43.7], [7.185, 43.76], [7.192, 43.825], [7.15, 43.845], [7.08, 43.866], [7, 43.872], [6.93, 43.876], [6.885, 43.889], [6.8, 43.91], [6.3, 43.91], [6.3, 43.4]];
const [ring] = clipping.difference(nice, [west]).map((q) => round(q[0])).sort((a, b) => area(b) - area(a));
console.log(`NICE: ${JSON.stringify(ring)}`);
