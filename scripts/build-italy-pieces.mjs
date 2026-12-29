/**
 * Prints IT_PIECES for src/globe-pack-italy.js: Italy's provinces (Natural Earth, public domain) joined into pieces
 * that share their borders exactly.   node scripts/build-italy-pieces.mjs
 * Needs Natural Earth's districts in .cache/natural-earth (see the top of build-nations.mjs).
 */
import { readFileSync } from 'node:fs';
import { topology } from 'topojson-server';
import { merge } from 'topojson-client';
import { presimplify, simplify } from 'topojson-simplify';

const PIECES = {
  NOR: ['Aoste', 'Verbano-Cusio-Ossola', 'Cuneo', 'Turin', 'Asti', 'Vercelli', 'Novara', 'Alessandria', 'Biella', 'Varese', 'Como', 'Sondrio', 'Bergamo', 'Brescia', 'Cremona', 'Mantova', 'Milano', 'Lecco', 'Monza e Brianza', 'Lodi', 'Pavia', 'Trento', 'Piacenza', 'Parma', 'Reggio Emilia', 'Modena'],
  BOZ: ['Bozen'],
  VNT: ['Belluno', 'Padova', 'Vicenza', 'Verona', 'Treviso', 'Udine', 'Gorizia', 'Trieste', 'Pordenone'],
  VEN: ['Venezia'],
  LIG: ['Imperia', 'La Spezia', 'Genova', 'Savona'],
  TUS: ['Grosseto', 'Livorno', 'Pisa', 'Lucca', 'Massa-Carrara', 'Siena', 'Arezzo', 'Firenze', 'Pistoia', 'Prato'],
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
const all = JSON.parse(readFileSync(new URL('../.cache/natural-earth/ne_10m_admin_1_states_provinces.geojson', import.meta.url), 'utf8'))
  .features.filter((f) => f.geometry && ['ITA', 'SMR', 'VAT'].includes(f.properties.adm0_a3));
const unused = new Set(all.map((f) => f.properties.name));
const topo = simplify(presimplify(topology({ d: { type: 'FeatureCollection', features: all } }, 1e6)), 1e-5);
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
