/**
 * Day 124: states that existed long before 1815 but were missing from the globe until the nations
 * layer began, so the map seemed to go from empty to full in one year. Each now appears from about
 * when it took that form, drawn with its own outline from the nations layer.
 *
 * [nation id, [[from, name, { kind, owner, note, shapeYear }] …], { to, hides }]
 *   - `from` is a real date or a round one after it was well established; the last name runs to 1815
 *     (or `to`), when the nations table takes over.
 *   - `shapeYear` picks the outline (1815 unless given).
 *   - `hides` lists hand-drawn shapes ("entity/region" or "entity/*") this one replaces meanwhile.
 * Hand-drawn shapes that stay are drawn on top, so Napoleon's conquests still cover these.
 *
 * Day 125: dates checked against Wikipedia's pages and lists (24 December 2026) for Bavaria, Hanover, Saxony,
 * Holland, Tuscany, Parma, Lucca, Naples, Sardinia, Algiers, Oman, the Saudi state, Kuwait, Bahrain, Siam,
 * Timor, Mauritius, the Cape, Spanish South America, Brazil, the Guianas, Rupert's Land, Trinidad and the
 * Bahamas; and on 25 December 2026 for Switzerland, Württemberg, Baden, Hesse, the Papal States, Yemen, Bhutan,
 * Sikkim, Cambodia, Rwanda, Hawaii, the Thuringian duchies and Saxony (1547, 1572), Mecklenburg, Modena, Spain and
 * Portugal (1640), Australia (1788), Puerto Rico (1508) and Zanzibar under Oman (1698). Nothing is left unchecked.
 * Johor is not here: it is hand-drawn from 1528 in globe-southeast-asia.js and joins the nations layer in 1815.
 */
const col = (owner, extra = {}) => ({ kind: 'colony', owner, ...extra });
const vas = (owner, extra = {}) => ({ kind: 'vassal', owner, ...extra });

export const HEAD_START_FROM = 1501;

export const HEAD_START = [
  // German lands, Switzerland and the Habsburgs
  ['switzerland', [[1501, 'Swiss Confederacy', { note: 'Independent in practice since 1499, formally in 1648.' }], [1798, 'Helvetic Republic (French client)'], [1803, 'Swiss Confederation (Act of Mediation)']]],
  ['bavaria', [[1506, 'Duchy of Bavaria'], [1623, 'Electorate of Bavaria'], [1806, 'Kingdom of Bavaria']]],
  ['wurttemberg-baden', [[1501, 'Württemberg and Baden'], [1806, 'Kingdom of Württemberg and Grand Duchy of Baden']]],
  ['saxony', [[1501, 'Duchy of Saxony (Albertine)', { note: 'The electors were the Ernestine cousins, in Wittenberg and Thuringia, until 1547.' }], [1547, 'Electorate of Saxony'], [1806, 'Kingdom of Saxony']]],
  ['hanover', [[1501, 'Brunswick-Lüneburg lands'], [1692, 'Electorate of Hanover'], [1807, 'Hanover (under Napoleon)', col('france')], [1814, 'Kingdom of Hanover']]],
  ['hessian-states', [[1501, 'Landgraviate of Hesse'], [1567, 'Hessian lands (divided from 1567)']]],
  ['thuringian-states', [
    [1501, 'Electorate of Saxony (Ernestine lands)', { note: 'The Wettin lands were divided in 1485; this branch lost the electorate and Wittenberg in 1547.' }],
    [1547, 'Ernestine Duchy of Saxony'],
    [1572, 'Thuringian duchies (Saxe-Weimar and others)', { note: 'Divided at Erfurt in 1572, then divided and joined again many times.' }],
  ]],
  ['mecklenburg', [
    [1501, 'Duchy of Mecklenburg'],
    [1621, 'Mecklenburg (Schwerin and Güstrow)'],
    [1628, 'Mecklenburg (under Wallenstein)'],
    [1631, 'Mecklenburg (Schwerin and Güstrow)'],
    [1701, 'Mecklenburg (Schwerin and Strelitz)'],
  ]],
  ['hanseatic-cities', [[1501, 'Hamburg and Bremen']]],
  ['austria', [[1501, 'Habsburg Austria', { shapeYear: 1925 }]], { to: 1699 }],
  ['austria-hungary', [
    [1699, 'Habsburg Monarchy', { shapeYear: 1867, note: 'Hungary was won from the Ottomans in 1699; Galicia was added in 1772 and Dalmatia in 1797.' }],
    [1804, 'Austrian Empire', { shapeYear: 1867 }],
  ]],
  // Russia, Britain and Sweden just before 1815
  ['russia', [[1796, 'Russian Empire', { note: 'After the last partition of Poland (1795). Finland followed in 1809 and Bessarabia in 1812.' }]], { hides: ['russian-empire/*', 'grand-duchy-of-moscow/*'] }],
  ['uk', [[1801, 'United Kingdom of Great Britain and Ireland']], { hides: ['kingdom-of-england/*'] }],
  ['sweden', [[1810, 'Kingdom of Sweden']], { hides: ['kingdom-of-sweden/*'] }],
  // Low Countries and Iberia
  ['netherlands', [[1648, 'Dutch Republic', { shapeYear: 1840 }], [1795, 'Batavian Republic', { shapeYear: 1840 }], [1806, 'Kingdom of Holland', { shapeYear: 1840 }], [1810, 'Netherlands (annexed by France)', col('france', { shapeYear: 1840 })]], { hides: ['dutch-republic/low-countries'] }],
  ['belgium', [[1648, 'Spanish Netherlands', col('spain', { shapeYear: 1840 })], [1714, 'Austrian Netherlands', col('austria-hungary', { shapeYear: 1840 })], [1795, 'Belgium (annexed by France)', col('france', { shapeYear: 1840 })]]],
  ['spain', [[1640, 'Spain']], { hides: ['spanish-empire/iberia'] }],
  ['portugal', [[1640, 'Portugal', { note: 'John IV was acclaimed king on 1 December 1640, ending sixty years under Spanish kings; Spain accepted it in 1668.' }]], { hides: ['portuguese-empire/iberia'] }],
  // Nordic
  ['denmark', [[1523, 'Denmark']]],
  ['norway', [[1523, 'Norway (under the Danish crown)', col('denmark')]]],
  ['iceland', [[1523, 'Iceland (Danish)', col('denmark')]]],
  // Italy
  ['two-sicilies', [[1504, 'Naples and Sicily (Spanish)', col('spain')], [1714, 'Naples and Sicily (Habsburg)', col('austria-hungary')], [1735, 'Kingdoms of Naples and Sicily']]],
  ['papal-states', [[1501, 'Papal States']], { to: 1797 }], // 1797–1814, with what Napoleon took: globe-pack-italy.js
  ['tuscany', [[1555, 'Duchy of Florence (with Siena)'], [1569, 'Grand Duchy of Tuscany'], [1801, 'Kingdom of Etruria (Tuscany)'], [1807, 'Tuscany (annexed by France)', col('france')], [1814, 'Grand Duchy of Tuscany']]],
  ['modena', [
    [1501, 'Duchy of Modena'],
    [1796, 'Modena (Cispadane Republic, French client)'],
    [1797, 'Modena (Cisalpine Republic, French client)'],
    [1802, 'Modena (Italian Republic under Napoleon)'],
    [1805, 'Modena (Napoleon’s Kingdom of Italy)'],
    [1814, 'Duchy of Modena'],
  ]],
  ['parma', [[1545, 'Duchy of Parma'], [1802, 'Parma (under France)', col('france')], [1814, 'Duchy of Parma']]],
  ['lucca', [[1501, 'Republic of Lucca'], [1805, 'Lucca (under Napoleon)', col('france')]]],
  // Savoy and Sardinia, Milan, Genoa, Mantua, Siena and Trent are in globe-pack-italy.js until 1815.
  // Ottoman world and Arabia
  ['ottoman-empire', [[1792, 'Ottoman Empire']], { hides: ['ottoman-empire/*'] }],
  ['egypt', [[1792, 'Egypt (Ottoman)', vas('ottoman-empire')]], { to: 1805 }],
  ['algeria', [[1516, 'Regency of Algiers', vas('ottoman-empire')]]],
  ['tunisia', [[1757, 'Beylik of Tunis', vas('ottoman-empire')]]],
  ['saudi-arabia', [[1773, 'Emirate of Diriyah (First Saudi State)', { shapeYear: 1880, note: 'Riyadh fell to it in 1773.' }], [1803, 'Emirate of Diriyah (First Saudi State)', { note: 'It also held the Hejaz for some years after 1803.' }]]],
  ['oman', [[1624, 'Oman (Yaruba Imamate)'], [1749, 'Oman (Al Busaid)']]],
  ['zanzibar', [[1698, 'Zanzibar (under Oman)']]],
  ['yemen', [[1636, 'Zaydi Imamate of Yemen']]],
  ['kuwait', [[1752, 'Sheikhdom of Kuwait']]],
  ['bahrain', [[1783, 'Bahrain (Al Khalifa)']]],
  // Asia
  ['china', [[1760, 'Qing China', { note: 'After the conquest of Xinjiang (1755–59); Tibet had been a protectorate since 1720.' }]], { hides: ['qing-china/*'] }],
  ['thailand', [[1782, 'Siam']], { hides: ['rattanakosin/*', 'lan-na/*'] }],
  ['cambodia', [[1501, 'Kingdom of Cambodia']]],
  ['bhutan', [[1634, 'Bhutan', { note: 'United by Ngawang Namgyal, who secured it at Simtokha in 1634.' }]]],
  ['sikkim', [[1642, 'Kingdom of Sikkim']]],
  ['british-raj', [[1805, 'Company rule in India (British)', col('uk')]], { hides: ['british-empire/india-north', 'british-empire/india-deccan', 'british-empire/india-south'] }],
  ['maratha', [[1805, 'Maratha Confederacy']], { hides: ['maratha-empire/*'] }],
  ['east-timor', [[1702, 'Portuguese Timor', col('portugal')]]],
  // Africa
  ['mozambique', [[1752, 'Portuguese Mozambique', col('portugal', { note: 'In practice forts and estates on the coast and along the Zambezi.' })]]],
  ['dahomey', [[1727, 'Kingdom of Dahomey']]],
  ['segou', [[1712, 'Bambara Empire of Ségou']]],
  ['burundi', [[1680, 'Kingdom of Burundi']]],
  ['rwanda', [[1650, 'Kingdom of Rwanda', { note: 'Founded about 1650 as a small kingdom; the outline shows its later size, reached in the 1800s.' }]]],
  ['uganda', [[1810, 'Kingdom of Buganda']]],
  ['eswatini', [[1745, 'Kingdom of Swaziland']]],
  ['south-africa', [[1780, 'Dutch Cape Colony', col('netherlands')], [1795, 'Cape Colony (British)', col('uk')], [1803, 'Cape Colony (Batavian Republic)', col('netherlands')], [1806, 'Cape Colony (British)', col('uk')]], { hides: ['british-empire/south-africa'] }],
  ['mauritius', [[1715, 'Isle de France (French)', col('france')], [1810, 'Mauritius (British)', col('uk')]]],
  // The Americas
  ['brazil', [[1750, 'Portuguese Brazil', col('portugal', { note: 'The Treaty of Madrid (1750) drew borders close to today’s; the interior was mostly Indigenous land.' })]], { hides: ['colonial-americas/brazil-coast', 'portuguese-empire/brazil-coast'] }],
  ['venezuela', [[1777, 'Venezuela (Spanish)', col('spain')]]],
  ['colombia', [[1739, 'New Granada (Spanish)', col('spain')]]],
  ['ecuador', [[1739, 'Quito (Spanish, New Granada)', col('spain')]]],
  ['peru', [[1739, 'Viceroyalty of Peru (Spanish)', col('spain')]], { hides: ['spanish-empire/andes', 'colonial-americas/andes-coast'] }],
  ['bolivia', [[1739, 'Upper Peru (Spanish, under Lima)', col('spain')], [1776, 'Upper Peru (Spanish, Río de la Plata)', col('spain')]]],
  ['chile', [[1776, 'Chile (Spanish, under Peru)', col('spain')], [1789, 'Captaincy General of Chile (Spanish)', col('spain')]]],
  ['argentina', [[1776, 'Río de la Plata (Spanish)', col('spain')], [1810, 'United Provinces of the Río de la Plata']], { hides: ['spanish-empire/southern-cone'] }],
  ['paraguay', [[1776, 'Paraguay (Spanish)', col('spain')], [1811, 'Paraguay']]],
  ['uruguay', [[1776, 'Banda Oriental (Spanish)', col('spain')], [1811, 'Banda Oriental (Artigas)']]],
  ['central-america', [[1777, 'Captaincy General of Guatemala (Spanish)', col('spain')]], { hides: ['spanish-guatemala/*'] }],
  ['mexico', [[1777, 'New Spain (Spanish)', col('spain')]], { hides: ['spanish-new-spain/*', 'spanish-borderlands/*'] }],
  ['puerto-rico', [[1508, 'Puerto Rico (Spanish)', col('spain')]]],
  ['guyana', [[1750, 'Dutch Guiana (Essequibo, Demerara and Berbice)', col('netherlands')], [1781, 'Guiana (British-occupied)', col('uk')], [1782, 'Guiana (French-occupied)', col('france')], [1784, 'Dutch Guiana (Essequibo, Demerara and Berbice)', col('netherlands')], [1796, 'Guiana (British-occupied)', col('uk')], [1802, 'Dutch Guiana (Essequibo, Demerara and Berbice)', col('netherlands')], [1803, 'British Guiana', col('uk')]]],
  ['suriname', [[1667, 'Surinam (Dutch)', col('netherlands')]], { hides: ['colonial-americas/dutch-guiana'] }],
  ['french-guiana', [[1750, 'French Guiana', col('france')], [1809, 'French Guiana (Portuguese-occupied)', col('portugal')]]],
  ['ruperts-land', [[1763, 'Rupert’s Land (Hudson’s Bay Company)', col('uk', { note: 'Claimed by royal charter in 1670; in practice a few trading posts on Indigenous land.' })]], { hides: ['hudsons-bay-company/*'] }],
  ['trinidad', [[1530, 'Trinidad (Spanish)', col('spain')], [1797, 'Trinidad and Tobago (British)', col('uk')]]],
  ['bahamas', [[1648, 'Bahamas (English, later British)', col('uk')]]],
  // Pacific
  ['australia', [[1788, 'New South Wales (British claim)', col('uk', { note: 'The claim of 1788 covered the eastern part of the continent; proclaimed at Sydney on 7 February 1788. Actual settlement was Sydney and its surroundings.' })]]],
  ['hawaii', [[1795, 'Kingdom of Hawaii']]],
];

/** Never drawn from HEAD_START_FROM on: a block over Senegal and Mali, where France held Saint-Louis and Gorée. */
export const TOO_BIG = ['french-colonial/west-africa-coast'];

/** Hand-drawn state → the nation it became: both get the nation's colour, so 1815 doesn't recolour the map. */
export const SUCCESSOR = {
  'united-states': 'usa', 'russian-empire': 'russia', 'grand-duchy-of-moscow': 'russia', 'qing-china': 'china',
  'kingdom-of-france': 'france', 'kingdom-of-sweden': 'sweden', 'kingdom-of-england': 'uk', 'british-empire': 'uk',
  'kingdom-of-prussia': 'prussia', 'prussia-konigsberg': 'prussia', 'ottoman-empire': 'ottoman-empire',
  'spanish-empire': 'spain', 'portuguese-empire': 'portugal', 'dutch-republic': 'netherlands',
  'konbaung-dynasty': 'myanmar', 'nguyen-dynasty': 'vietnam', rattanakosin: 'thailand', joseon: 'korea', tokugawa: 'japan',
  'durrani-empire': 'afghanistan', 'qajar-dynasty': 'iran', 'kokand-khanate': 'kokand', 'bukhara-khanate': 'bukhara',
  'khiva-khanate': 'khiva', 'kazakh-khanate-early': 'kazakh-khanate', 'sikh-empire': 'sikh-empire', 'gorkha-kingdom': 'nepal',
  'maratha-empire': 'maratha', 'khanate-of-kalat': 'kalat', 'talpur-sindh': 'sindh', 'alaouite-sultanate': 'morocco',
  'muhammad-ali-egypt': 'egypt', 'sokoto-caliphate': 'sokoto', 'ethiopian-empire': 'ethiopia', 'asante-empire': 'ashanti',
  'aceh-sultanate': 'aceh', 'johor-sultanate': 'johor', 'zanzibar-coast': 'zanzibar',
  'brunswick-luneburg': 'hanover', 'lordship-of-mecklenburg': 'mecklenburg', 'margraviate-of-meissen': 'saxony', 'landgraviate-of-thuringia': 'thuringian-states',
  'landgraviate-of-hesse': 'hessian-states', 'swabia-wurttemberg': 'wurttemberg-baden', 'duchy-of-bavaria': 'bavaria', 'brandenburg-prussia': 'prussia',
  'haiti-1804': 'haiti',
  'kingdom-of-naples-early': 'two-sicilies', 'papal-states-early': 'papal-states', 'papal-states-napoleon': 'papal-states', 'papal-parma': 'papal-states',
  'republic-of-florence': 'tuscany', 'duchy-of-savoy': 'italy', 'south-tyrol': 'austria', 'austrian-venetia': 'austria-hungary', 'french-piedmont': 'france',
};
