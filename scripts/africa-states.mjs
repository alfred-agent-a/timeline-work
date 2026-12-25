/**
 * Day 125: African states missing from the globe before the colonial claims, and how long each lasted.
 * Read by scripts/build-africa-states.mjs, which turns modern districts into outlines.
 *
 * [id, name, [[from, units, name?] …, end], wiki page(s), note]
 *   A trailing `?` on the id: the first or last date was not found in a source we could check.
 *   units: Natural Earth admin-1 codes (MG-… by district name, since its codes repeat). "^N15" keeps the part north of
 *   about 15°, "^W-10" west of 10° W, "^C28,3,1,1" the area round 28° E 3° N, "^B16" the strip within 16 km of the sea, and so on. `end` is the first year without the state; where a
 *   colonial claim in the nations layer covers it earlier, the globe stops there.
 * Dates: Wikipedia's "List of kingdoms and empires in African history" and its older "List of kingdoms in
 * pre-colonial Africa", checked against each other and the pages named here (24 December 2026).
 */
const D = 'SD-DE SD-DN^S16.5 SD-DS SD-DW';
const FUNJ = 'SD-SI SD-GZ SD-NB SD-KH SD-NW SD-GD SD-NR';
const FUNJ_N = 'SD-NO^S19.9^E29.8';
const KORD = 'SD-KN^S15.8';
const JALLON = 'GN-LA GN-DL GN-PI GN-MM';
const BOBO = 'BF-HOU BF-KEN BF-TUI BF-BAL';
const KONG = 'CI-03 CI-08^N8.7 BF-COM BF-LER';
const NYORO = 'UG-403 UG-409 UG-407';
const TORO = 'UG-405 UG-406 UG-401';
const MARAVI = 'MW-LI MW-DO MW-DE MW-SA MW-NK MW-KS MW-MC MW-NI MW-NU';
const MARAVI_S = 'MW-BA MW-BL MW-CK MW-CR MW-MG MW-MH MW-MU MW-MW MW-NE MW-NS MW-PH MW-TH MW-ZO ZM-03 MZ-T^N-15.6';
const MARAVI_S2 = MARAVI_S.replace(' MZ-T^N-15.6', ''); // Tete is drawn as Portuguese from 1752
const BUTUA = 'ZW-MN ZW-MS ZW-BU ZW-MI BW-NE BW-FR';

const COAST_TZ = 'TZ-25^B16 TZ-19^B16 TZ-02^B16 TZ-12^B16 TZ-17^B16';
const COAST_KE = 'KE-300^B16^S-2.62';

export const AFRICA_STATES = [
  // Nile and Horn
  ['sennar', 'Funj Sultanate of Sennar', [[1504, FUNJ], [1650, `${FUNJ} ${FUNJ_N} SD-KA`], [1755, `${FUNJ} ${FUNJ_N} SD-KA ${KORD}`], [1785, `${FUNJ} ${FUNJ_N} SD-KA`], 1821], ['Funj_Sultanate'], 'At its greatest it ran from the Third Cataract to the Ethiopian foothills and west into Kordofan, which it lost to Darfur about 1785. Muhammad Ali’s army took it in 1821.'],
  ['darfur', 'Sultanate of Darfur', [[1603, D], [1785, `${D} ${KORD}`], [1821, D], 1874], ['Sultanate_of_Darfur'], 'The Keira sultans took Kordofan about 1785 and lost it to Egypt in 1821; al-Zubayr conquered Darfur in 1874.'],
  ['darfur-restored', 'Sultanate of Darfur (Ali Dinar)', [[1898, D], 1916], ['Ali_Dinar', 'Sultanate_of_Darfur'], 'Ali Dinar restored the sultanate in 1898. It paid tribute to Anglo-Egyptian Sudan until British-led forces invaded and annexed it in 1916.'],
  ['shilluk', 'Shilluk Kingdom', [[1490, 'SS-NU^N9.3^W32.6'], 1861], ['Shilluk_Kingdom']],
  ['kaffa', 'Kingdom of Kaffa', [[1390, 'ET-SN^C36,7.1,1.1,0.75'], 1897], ['Kingdom_of_Kaffa']],
  ['gibe-states', 'Gibe states (Jimma, Limmu-Ennarea and neighbours)', [[1800, 'ET-OR^C36.6,8,1.1,0.8'], 1884], ['Gibe_region', 'Kingdom_of_Jimma']],
  ['welayta', 'Kingdom of Welayta', [[1400, 'ET-SN^C37.75,6.85,0.55,0.5'], 1896], ['Kingdom_of_Wolaita']],
  ['harar', 'Emirate of Harar', [[1647, 'ET-HA ET-DD ET-OR^E41.4^N8.6'], 1875], ['Emirate_of_Harar']],
  ['aussa', 'Aussa (Afar)', [[1577, 'ET-AF^S12.6', 'Imamate of Aussa'], [1734, 'ET-AF^S12.6', 'Sultanate of Aussa'], 1896], ['Sultanate_of_Aussa']],
  ['ajuran', 'Ajuran Sultanate', [[1400, 'SO-SH SO-SD SO-BN SO-BY SO-HI SO-BK SO-GE'], 1690], ['Ajuran_Sultanate']],
  ['geledi', 'Sultanate of the Geledi', [[1691, 'SO-SH SO-BN SO-BY SO-SD'], 1902], ['Sultanate_of_the_Geledi']],
  ['isaaq', 'Isaaq Sultanate', [[1750, '-99-X11~^W47'], 1884], ['Isaaq_Sultanate']],
  ['majeerteen', 'Majeerteen Sultanate', [[1750, 'SO-BR SO-NU'], 1889], ['Majeerteen_Sultanate'], 'Its founding is dated anywhere from the 1600s to the mid-18th century; drawn from the later date.'],

  // Senegambia and Guinea
  ['jolof-empire', 'Jolof Empire', [[1350, 'SN-LG SN-DB SN-KA SN-TH SN-DK SN-FK SN-KL SN-SL^W-15.2'], 1549], ['Jolof_Empire']],
  ['cayor', 'Kingdom of Cayor', [[1549, 'SN-TH SN-DK SN-LG^W-15.7'], 1879], ['Cayor']],
  ['baol', 'Kingdom of Baol', [[1555, 'SN-DB'], 1874], ['Baol']],
  ['jolof', 'Kingdom of Jolof', [[1549, 'SN-LG^E-15.7'], 1890], ['Kingdom_of_Jolof']],
  ['waalo', 'Kingdom of Waalo', [[1549, 'SN-SL^W-15.2'], 1855], ['Waalo']],
  ['sine-saloum', 'Sine and Saloum', [[1549, 'SN-FK SN-KL SN-KA'], 1887], ['Kingdom_of_Sine', 'Kingdom_of_Saloum']],
  ['futa-toro', 'Futa Toro', [[1513, 'SN-MT SN-SL^E-15.2 MR-05^S17 MR-04^S16.4', 'Great Fulo (Denianke)'], [1776, 'SN-MT SN-SL^E-15.2 MR-05^S17 MR-04^S16.4', 'Imamate of Futa Toro'], [1855, 'SN-MT MR-05^S17 MR-04^S16.4', 'Imamate of Futa Toro'], 1861], ['Imamate_of_Futa_Toro', 'Empire_of_Great_Fulo']],
  ['bundu', 'Bundu', [[1690, 'SN-TC^E-13.2'], 1858], ['Bundu_(state)'], 'Between the Falémé and the upper Gambia.'],
  ['kaabu', 'Kaabu', [[1537, 'GW-GA GW-BA GW-OI SN-KD SN-SE GM-U GM-M GN-KN SN-TC^W-13.8^S14'], 1867], ['Kaabu'], 'From today’s north-eastern Guinea-Bissau across the upper Gambia and Casamance; its capital Kansala fell to Futa Jallon’s allies in 1867.'],
  ['futa-jallon', 'Imamate of Futa Jallon', [[1725, JALLON], [1750, `${JALLON} GN-TE GN-KB GN-TO GN-LE GN-ML GN-GA GN-DB`], 1896], ['Imamate_of_Futa_Jallon']],

  // Western Sudan and the Voltas
  ['kaarta', 'Bambara kingdom of Kaarta', [[1650, 'ML-1^E-10.8^N13.4'], 1855], ['Kaarta']],
  ['khasso', 'Khasso', [[1681, 'ML-1^W-10.8^N13.8'], 1880], ['Khasso']],
  ['massina', 'Fulani of Massina', [[1592, 'ML-5^S15.6'], 1818], ['Massina_Empire']],
  ['mossi', 'Mossi kingdom of Ouagadougou', [[1200, 'BF-KAD BF-KOW BF-OUB BF-BAZ BF-ZOU BF-GAN BF-BLK BF-KOT BF-BAM BF-SMT BF-NAM'], 1896], ['Mossi_Kingdoms'], 'Founding dates come from tradition and vary by centuries.'],
  ['yatenga', 'Mossi kingdom of Yatenga', [[1350, 'BF-YAT BF-ZON BF-LOR BF-PAS'], 1895], ['Yatenga', 'Mossi_Kingdoms']],
  ['gurma', 'Gurma (Fada N’Gourma)', [[1204, 'BF-GOU BF-GNA BF-KMD BF-KMP BF-TAP'], 1895], ['Fada_N%27gourma']],
  ['kong-empire', 'Kong Empire', [[1710, `${KONG} ${BOBO}`], [1740, KONG], 1894], ['Kong_Empire'], 'A loose merchant empire of the Watara; its northern half went its own way as Gwiriko.'],
  ['samori', 'Wassoulou Empire (Samori Ture)', [[1878, 'GN-K GN-KE GN-MD GN-SI GN-KO GN-BE ML-3^S12.2^W-6.6'], [1894, 'CI-03 CI-10 CI-08^N8.7'], 1898], ['Samori_Ture', 'Samorian_state'], 'Samori declared himself faama in 1878, with his capital at Bissandugu. After the French took it he moved the state east into northern Ivory Coast; they captured him on 29 September 1898.'],
  ['gwiriko', 'Gwiriko', [[1740, BOBO], 1897], ['Gwiriko']],
  ['gyaman', 'Gyaman', [[1650, 'CI-08^S8.7'], 1888], ['Gyaman']],
  ['borgu?', 'Borgu kingdoms (Nikki and Bussa)', [[1500, 'BJ-BO BJ-AL'], 1898], ['Borgu']],
  ['allada', 'Kingdom of Allada', [[1440, 'BJ-AQ BJ-LI BJ-MO BJ-KO'], 1724], ['Ardra']],
  ['dahomey-early', 'Kingdom of Dahomey', [[1600, 'BJ-ZO'], 1727], ['Dahomey']],
  ['dendi', 'Dendi Kingdom', [[1592, 'NE-8 NE-6^S14 NE-3^W3.8'], 1901], ['Dendi_Kingdom']],
  ['agadez', 'Sultanate of Agadez (Aïr)', [[1449, 'NE-1^S20^W10.5'], 1900], ['Sultanate_of_Agadez']],
  ['damagaram', 'Sultanate of Damagaram (Zinder)', [[1731, 'NE-7^S14.8'], 1899], ['Sultanate_of_Damagaram']],

  // Central Africa
  ['azande', 'Azande kingdoms', [[1750, 'CF-HM CF-MB'], [1800, 'CF-HM CF-MB SS-EW CD-OR^C25.6,4.6,2.8,1.5^W26.9'], 1905], ['Azande_Kingdom'], 'Many related kingdoms of the Avongara clan, not one state.'],
  ['mangbetu', 'Mangbetu kingdom', [[1750, 'CD-OR^C28,2.9,1.4,0.85'], 1895], ['Mangbetu_people']],
  ['dar-al-kuti', 'Dar al-Kuti', [[1830, 'CF-BB CF-VK'], 1911], ['Dar_al_Kuti']],
  ['loango', 'Kingdom of Loango', [[1550, 'CG-5 CG-16 CG-9 GA-5'], 1883], ['Kingdom_of_Loango']],
  ['kakongo-ngoyo?', 'Kakongo and Ngoyo', [[1500, 'AO-CAB'], 1885], ['Kakongo', 'Kingdom_of_Ngoyo']],
  ['tio', 'Tio (Anziku) Kingdom', [[1400, 'CG-14 CG-12 CG-BZV GA-2^E13.8'], 1880], ['Anziku_Kingdom']],
  ['chokwe?', 'Chokwe chiefdoms', [[1850, 'AO-MOX^N-12.6^W21'], [1887, 'AO-MOX^N-12.6^W21 AO-LSU'], 1900], ['Chokwe_people'], 'Traders and hunters of eastern Angola who spread fast in the later 1800s and broke up the Lunda state. Many chiefs, not one kingdom.'],
  ['yeke', 'Yeke Kingdom', [[1856, 'CD-KA^C27.7,-10.7,1.5,1.2'], 1891], ['Yeke_Kingdom']],

  // Great Lakes
  ['bunyoro', 'Bunyoro', [[1500, `${NYORO} ${TORO} UG-107 UG-103 UG-123 UG-109`], [1790, `${NYORO} ${TORO}`], [1830, NYORO], 1899], ['Bunyoro'], 'It lost land to Buganda in the late 1700s and the province of Tooro broke away in the 1830s.'],
  ['tooro', 'Tooro', [[1830, TORO], 1876], ['Tooro_Kingdom']],
  ['nkore', 'Nkore (Ankole)', [[1450, 'UG-410 UG-402 UG-325'], 1901], ['Ankole']],
  ['busoga', 'Busoga chiefdoms', [[1600, 'UG-201 UG-203 UG-204 UG-205 UG-214 UG-220 UG-222 UG-226 UG-229 UG-230'], 1894], ['Busoga']],
  ['karagwe', 'Karagwe', [[1450, 'TZ-05^W31.4'], 1890], ['Karagwe']],
  ['buha', 'Buha kingdoms', [[1750, 'TZ-08'], 1890], ['Buha']],
  ['nyamwezi', 'Nyamwezi kingdoms', [[1800, 'TZ-24 TZ-22'], 1893], ['Nyamwezi_people']],
  ['hehe', 'Hehe kingdom', [[1860, 'TZ-04^C35.3,-8.1,1.3,0.9'], [1880, 'TZ-04^C35.3,-8,1.6,1.2'], 1898], ['Hehe_people', 'Chief_Mkwawa'], 'Munyigumba united it about 1860. His son Mkwawa beat a German column in 1891 and held out until his death in July 1898.'],
  ['shambaa', 'Shambaa Kingdom', [[1735, 'TZ-25^W38.8'], 1885], ['Shambaa_Kingdom']],

  // South-central and southern Africa
  ['maravi', 'Maravi', [[1480, `${MARAVI} ${MARAVI_S}`], [1752, `${MARAVI} ${MARAVI_S2}`], 1891], ['Maravi'], 'A group of kingdoms (Kalonga, Undi, Lundu), in decline from the 1700s.'],
  ['butua', 'Kingdom of Butua (Torwa)', [[1450, BUTUA], 1683], ['Kingdom_of_Butua']],
  ['rozvi', 'Rozvi Empire', [[1683, `${BUTUA} ZW-MV ZW-MW^S-17.2 ZW-MA`], [1834, 'ZW-MV ZW-MI'], 1866], ['Rozvi_Empire'], 'Changamire Dombo took Butua about 1683. Nguni invasions broke its power in the 1830s; the last ruler surrendered in 1866.'],
  ['ndebele', 'Ndebele Kingdom (Mthwakazi)', [[1840, 'ZW-MN ZW-MS ZW-BU'], 1894], ['Mthwakazi']],
  ['lozi', 'Lozi Kingdom (Barotse)', [[1600, 'ZM-01'], [1838, 'ZM-01 NA-CA', 'Kololo kingdom'], [1864, 'ZM-01 NA-CA', 'Lozi Kingdom (Barotseland)'], 1891], ['Barotseland']],
  ['tswana', 'Tswana kingdoms', [[1750, 'BW-SO BW-SE BW-GA BW-LO BW-JW BW-KW BW-KL'], [1780, 'BW-SO BW-SE BW-GA BW-LO BW-JW BW-KW BW-KL BW-CE BW-SP'], 1885], ['Tswana_people'], 'Several states: Ngwaketse, Kwena, Kgatla, Ngwato and others.'],
  ['xhosa?', 'Xhosa kingdoms', [[1500, 'ZA-EC^E26.6'], 1879], ['Xhosa_people']],
  ['ndwandwe', 'Ndwandwe and Mthethwa', [[1780, 'ZA-NL^N-28.9'], 1819], ['Ndwandwe', 'Mthethwa_Paramountcy']],
  ['pedi', 'Pedi (Marota) Kingdom', [[1790, 'ZA-LP^S-23.7^E29'], 1882], ['Pedi_people']],

  // Madagascar
  ['merina', 'Merina Kingdom', [[1540, 'MG-Analamanga'], [1797, 'MG-Analamanga MG-Itasy MG-Vakinankaratra MG-Bongolava'], [1824, 'MG-Analamanga MG-Itasy MG-Vakinankaratra MG-Bongolava MG-Betsiboka MG-Boeny MG-Sofia MG-Diana MG-Sava MG-Analanjirofo MG-Atsinanana MG-Alaotra-Mangoro MG-Amoron_i_Mania MG-Haute_Matsiatra MG-Vatovavy-Fitovinany', 'Kingdom of Madagascar (Merina)'], 1896], ['Merina_Kingdom'], 'Andrianampoinimerina (1787–1810) united the highlands. By 1824 his son Radama I held most of the island, but not the south or much of the west.'],
  ['menabe', 'Sakalava of Menabe', [[1650, 'MG-Menabe MG-Atsimo-Andrefana^N-23.3'], 1834], ['Menabe']],
  ['boina', 'Sakalava of Boina', [[1690, 'MG-Boeny MG-Sofia MG-Melaky MG-Betsiboka'], [1824, 'MG-Melaky'], 1840], ['Boina_Kingdom']],
  ['betsimisaraka', 'Betsimisaraka', [[1712, 'MG-Analanjirofo MG-Atsinanana'], 1817], ['Betsimisaraka_people']],

  // Swahili coast (the towns before 1815 are in globe-pack-kenya.js and globe-inland-africa.js)
  ['kilwa-late?', 'Kilwa', [[1699, 'TZ-12^C39.4,-8.95,0.35,0.4'], 1785], ['Kilwa_Sultanate', 'Timeline_of_Tanzanian_history'], 'A much smaller town than in its golden age, in Oman’s reach from 1698. It kept its own sultans, the last of them deported to Oman in 1843.'],
  ['zanzibar-coast', 'Omani coast of East Africa', [[1785, COAST_TZ], [1837, `${COAST_TZ} ${COAST_KE}`], [1856, `${COAST_TZ} ${COAST_KE}`, 'Mainland coast of Zanzibar'], [1888, COAST_TZ, 'Mainland coast of Zanzibar'], 1890], ['Sultanate_of_Zanzibar', 'Zanzibar', 'Timeline_of_Tanzanian_history'], 'Governed from Zanzibar: Kilwa and the south from about 1785, Mombasa from 1837. In practice towns and customs posts; the strip is the 10 miles (16 km) that Britain and Germany recognised in 1886. The Benadir towns of Somalia are not drawn.'],
  ['witu', 'Witu Sultanate', [[1858, 'KE-300^C40.55,-2.3,0.36,0.24'], 1890], ['Wituland'], 'Founded on the mainland by Ahmad Simba, a former ruler of Pate, and a refuge for people escaping slavery. Under German protection from 1885, British from 1890.'],
];

/**
 * Older hand-drawn shapes that ran over these states: [entity, region, from, to, states (or +districts) cut out of it].
 * The Mossi and Gurma were raided by Songhai but not ruled by it; Kaffa, Welayta and Harar were outside
 * Ethiopia for most of this time; Kaabu and Jolof broke away from Mali.
 */
export const AFRICA_TRIMS = [
  ['mali-empire', 'mali', 1440, 1610, ['jolof-empire', 'cayor', 'baol', 'jolof', 'waalo', 'sine-saloum']],
  ['mali-empire', 'mali', 1537, 1610, ['kaabu']],
  ['songhai-empire', 'songhai', 1460, 1600, ['mossi', 'yatenga', 'gurma']],
  ['ethiopian-empire', 'ethiopia', 1535, 1814, ['+ET-SN^W38.3^S7.4', '+ET-SN^W36.9', '+ET-HA', '+ET-DD', '+ET-OR^E41.4^N8.6']],
  ['buganda', 'buganda', 1390, 1814, ['bunyoro', 'busoga', 'nkore']],
];
/** The Portuguese "coast" was one block from Senegal to Ivory Coast; they held trading posts round Cacheu and Bissau. */
export const PORTUGUESE_POSTS = 'GW-CA GW-BM GW-BS GW-BL';

/**
 * States already on the globe whose shapes used to stop at 1815, though they lasted longer: id → the
 * first year without them. All checked against sources on 24–25 December 2026. Where the end was not one event:
 *   - Yaka: the Congo Free State claimed it in 1885 but fought it in 1892–93, when the Kiamfu was killed.
 *   - Duala: the treaty of 12 July 1884. Fante: the confederation of 1868 broke up in 1873.
 *   - Ife: sacked in 1882 and at war until 1893; its kings carried on under British rule.
 *   - Mamprugu and Gonja: British treaties from 1892–94, administration from 1898.
 *   - Wanga: no clear end. Britain ruled through its king Mumia; it stops here with the Uganda protectorate (1894).
 *   - Oyo: to the end of Old Oyo; the lists run its successor on to 1898.
 *   - Pate: its ruler left for Witu in 1858 and the state was gone by 1870. Siyu fell to Zanzibar in 1863.
 *   - Lamu: under Omani, then Zanzibari governors from about 1813, until the British company came in 1888.
 *   - Mombasa: Zanzibar took it from the Mazrui in 1837.
 */
export const AFRICA_LASTED = {
  'luba-kingdom': 1885, 'lunda-empire': 1887, 'kuba-kingdom': 1884, 'yaka-kingdom': 1894, 'bailundo-kingdom': 1904, 'viye-kingdom': 1890,
  bagirmi: 1897, wadai: 1912, mandara: 1902, 'bamum-kingdom': 1884, 'nso-kingdom': 1906, duala: 1884,
  'benin-kingdom': 1897, 'oyo-empire': 1835, 'igala-kingdom': 1900, 'aro-confederacy': 1902, 'nri-kingdom': 1911, 'ife-kingdom': 1893,
  kwararafa: 1840, dagbon: 1896, mamprugu: 1898, gonja: 1898, 'fante-states': 1873, 'wanga-kingdom': 1894,
  'pate-sultanate': 1870, siyu: 1863, lamu: 1888, 'mazrui-mombasa': 1837,
};
