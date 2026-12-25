/**
 * Day 123: peoples and communities redrawn. The first versions were boxes of six or seven corners;
 * these follow coasts, rivers, mountains and steppe, and fix a few dates.
 *
 * They are still estimates. Each is drawn as a soft glow that stops at the coast and fades over the
 * outer 3 degrees or so, so a ring goes a little past the land it means, and may cross water.
 *
 * REDRAW[entity][region] = rows of [first year, last year, name, ring]. A row replaces (or adds) that
 * region in every keyframe between those years; `null` instead of rows removes the region, where one
 * better shape now covers it. KEYFRAMES adds the years where something new begins.
 */
const END = 3000;
const START = -9000;

const KEYFRAMES = {
  // Pairs: the year before nothing has changed, so a new region doesn't fade in centuries early.
  celts: [[-280, null], [-278, 'Celts from Iberia to the Danube; Galatians cross into Anatolia']],
  'germanic-peoples': [[870, null], [901, 'Norse settlers in Iceland (from c. 870)']],
  'turkic-peoples': [[1070, null], [1100, 'Seljuk Turks settle in Anatolia (after 1071)']],
  'polynesian-peoples': [[1024, null], [1050, 'Voyagers reach the Society Islands (c. 1025–1120)'], [1190, null], [1249, null], [1300, 'Aotearoa / New Zealand settled (c. 1250–1300)']],
  'arab-peoples': [[632, null]],
  'finno-ugric': [[894, null]],
  'indo-aryan': [[-600, null]],
  'pacific-islands-presence': [[1190, null], [1249, null]],
};

/** Regions that start later than first drawn: region → first year. */
const NOT_BEFORE = {
  'polynesian-peoples': { 'poly-society': 1050, 'poly-hawaii': 1200, 'poly-rapa-nui': 1200, 'poly-aotearoa': 1300 },
  'turkic-peoples': { 'turkic-anatolia': 1100 },
  'pacific-islands-presence': { 'pac-hawaii': 1200 },
};

const CELT_ISLES = [[-11.5, 51], [-11, 55.5], [-8, 59.5], [-1, 59.5], [0.5, 55.5], [3, 53], [2.5, 50.2], [-5, 48.7]];
const BRITTANY = [[-6.5, 47.5], [-6.5, 49.5], [-3, 49.7], [-0.5, 48.7], [-0.8, 46.8], [-3, 46.2]];
const AUSTRALIA = [[112, -20], [120, -15], [130, -9], [143, -8.5], [148, -14], [156, -25], [155, -37], [149, -45], [143, -45], [138, -39], [133, -35], [125, -36], [112, -36.5]];
const JAPAN = [[128.5, 30.5], [129, 34.5], [132.5, 36], [136.5, 38], [139, 42], [140.5, 46.5], [146.5, 44.5], [143.5, 40], [141.8, 35], [136, 32.5], [131.5, 30.5]];

const REDRAW = {
  celts: {
    'celt-core': [
      [START, -400, 'Hallstatt and early La Tène lands', [[2, 45.5], [1.5, 48], [4, 50], [8, 51], [12.5, 50.5], [16, 49.8], [17.5, 48], [15.5, 46.3], [10.5, 46], [7.5, 45], [5, 44.2]]],
      [-399, 0, 'Gaul, the Alps and the Danube', [[-5.5, 49.2], [-2, 50.5], [2, 52], [6, 52.5], [10, 51.3], [14, 51], [18, 50], [20.5, 48], [21, 45.5], [18, 44], [14, 44.8], [12.8, 43.5], [10, 43.7], [7, 42.8], [3, 42.3], [-2, 42.5], [-2.5, 46]]],
      [1, 100, 'Roman Gaul, still largely Gaulish-speaking', [[-5.5, 49.2], [-2, 50.5], [2, 51.5], [6, 51], [8, 48], [7, 45], [3, 43.8], [-1, 44], [-2.5, 46.5]]],
    ],
    'celt-isles': [
      [-399, 450, 'Britain and Ireland', CELT_ISLES],
      [451, 1200, 'Ireland and Gaelic Scotland', [[-11.5, 51], [-11, 55.5], [-8, 59.5], [-2.5, 59], [-1, 57], [-2.5, 55], [-5.2, 54.2], [-5.3, 51.3]]],
      [1201, 1800, 'Ireland and the Highlands', [[-11.5, 51], [-11, 55.5], [-8.5, 59.3], [-3.5, 59], [-3.3, 56.3], [-5, 55], [-6, 53], [-7, 51]]],
    ],
    'celt-wales': [[451, END, 'Wales and Cornwall', [[-6.5, 50], [-6, 53.7], [-2.6, 53.8], [-2.3, 51.3], [-3.8, 49.5]]]],
    'celt-iberia': [[-399, 0, 'Celtiberians and the Celtic north-west of Iberia', [[-10.5, 41], [-9.5, 44.5], [-3, 44.5], [0, 42.3], [-0.5, 40], [-3.5, 39], [-7, 37.8], [-10, 38.5]]]],
    'celt-galatia': [[-278, 100, 'Galatians in Anatolia (from 278 BCE)', [[29.5, 40.6], [33, 41.5], [36, 40.5], [35.5, 38.5], [32, 37.8], [29.5, 38.8]]]],
    'celt-brittany': [[101, END, 'Brittany', BRITTANY]],
  },
  'germanic-peoples': {
    'germanic-core': [
      [START, 0, 'Jastorf and Nordic lands', [[5, 51.5], [7, 54], [7, 58], [10, 60.5], [17, 61], [18.5, 57], [17.5, 55], [20, 54.5], [19.5, 51.5], [15, 50.5], [10, 50.3]]],
      [1, 500, 'Germania', [[4, 51], [7, 54.5], [12, 55.5], [19, 55.5], [22, 55], [23, 51.5], [17, 49], [11, 49], [8, 50]]],
      [501, 900, 'Franks, Saxons, Alamanni and Bavarians', [[1.5, 50.5], [6, 54.5], [10, 55.5], [12, 53], [12, 50], [14, 47.5], [11, 46], [7, 46.5], [5.5, 49]]],
      [901, END, 'German and Dutch-speaking lands', [[2.5, 51], [5, 54], [10, 55.3], [17, 55.5], [20, 54], [15.5, 50.5], [17, 48], [14, 46], [10, 46], [7, 46.5], [6, 49.5]]],
    ],
    'germanic-scandi': [[1, END, 'Scandinavia', [[4, 58], [4.5, 62.5], [11, 66], [17, 68], [19, 63], [20, 59.5], [18, 55.5], [12, 54.3], [8, 55]]]],
    'germanic-goths': [[1, 300, 'Goths, from the Vistula to the Black Sea', [[22, 51.5], [30, 50.5], [36, 48.5], [35, 46], [30, 45.5], [25, 47.5]]]],
    'germanic-britain': [[501, END, 'England and lowland Scotland', [[-3.5, 49.8], [-2.5, 53], [-4, 56.5], [-1, 57], [0, 55], [3, 53], [2.5, 50.5]]]],
    'germanic-iceland': [[901, END, 'Iceland (settled from c. 870)', [[-25.5, 63], [-25, 66.8], [-14, 67], [-12.5, 64], [-18.5, 62.5]]]],
  },
  slavs: {
    'slav-core': [
      [START, 500, 'Early Slavs, between the Dnieper and the Carpathians', [[21, 50.5], [24, 53], [30, 54], [36, 52.5], [36, 49.5], [30, 47.8], [22, 47.5]]],
      [501, 800, 'East Slavs', [[22, 46.5], [22, 53], [26, 56.5], [32, 59], [37, 56], [39, 52], [36, 48.5], [30, 46.5]]],
      [801, 1200, 'East Slavs', [[22, 46.5], [22, 54], [27, 58.5], [31, 61], [40, 61], [45, 58], [43, 54], [38, 49.5], [32, 46.5]]],
      [1201, 1700, 'East Slavs', [[22, 46.5], [22, 54], [27, 58.5], [29, 61.5], [34, 65.5], [44, 66], [52, 63], [54, 58], [49, 54.5], [42, 51], [36, 48], [30, 46]]],
      [1701, END, 'East Slavs', [[22, 44.5], [22, 54], [27, 58.5], [29, 62], [33, 69], [45, 68.5], [60, 67], [66, 60], [62, 51.5], [50, 49.5], [45, 43.5], [36, 43.5], [30, 44.5]]],
    ],
    'slav-west': [
      [501, 1200, 'West Slavs, as far as the Elbe', [[9.5, 53.5], [12, 55.3], [20, 55.3], [24, 52.5], [23, 48.5], [17, 47], [12, 47.5], [10.5, 50]]],
      [1201, END, 'West Slavs', [[11.5, 50.3], [14, 52], [15, 55], [20, 55], [24.5, 53], [23.5, 48.5], [17, 47.2], [12, 48.8]]],
    ],
    'slav-south': [[501, END, 'South Slavs', [[12.5, 45.5], [15, 47.5], [20, 46], [28, 45.8], [29, 43], [25, 40.8], [21, 40], [18.5, 41.5], [15.5, 43]]]],
    'slav-west-siberia': [[1701, END, 'Southern Siberia', [[60, 50.5], [61, 60.5], [75, 61.5], [90, 60], [100, 58.5], [106, 55], [108, 51], [98, 50.5], [88, 49], [75, 52]]]],
    'slav-east-siberia': [[1701, END, 'Amur and Pacific coast', [[106, 49.5], [110, 55.5], [122, 56], [135, 54], [141, 53.5], [140, 47], [133, 42], [130, 46.5], [118, 48.5]]]],
  },
  'bantu-peoples': {
    'bantu-west': [
      [START, 0, 'Cameroon to the Congo and Angola', [[8, 3.5], [9, 7.5], [13, 7.5], [17, 5], [19, 1], [18, -4], [17, -9], [13, -11.5], [11.5, -7], [8.5, -2]]],
      [1, END, 'Congo basin and Angola', [[8, 3.5], [9, 7.5], [14, 7], [22, 4.5], [27, 3], [28, -5], [25, -13], [18, -17], [11, -17], [11, -8], [8, -2]]],
    ],
    'bantu-east': [
      [START, 0, 'Great Lakes', [[27.5, -2], [28, 1.5], [31, 3], [35.5, 0.5], [34.5, -4], [29.5, -5]]],
      [1, END, 'Great Lakes and the Swahili coast', [[27, -3], [28, 2.5], [31, 4], [36, 1.5], [42.5, -1], [41.5, -10], [39, -16.5], [33, -16], [30, -10]]],
    ],
    'bantu-central': [[401, END, 'Zambia and Katanga', [[20, -5], [32, -7], [35, -15], [30, -19.5], [22, -18.5], [16, -16]]]],
    'bantu-south': [
      [1, 400, 'Down the Indian Ocean coast (reaching KwaZulu-Natal by c. 300)', [[31, -16], [37.5, -16], [37, -23], [33.8, -28.5], [31, -31], [29.3, -28.5], [31, -23]]],
      [401, END, 'Limpopo to the eastern Cape', [[24, -17], [38, -16], [37, -23.5], [33.8, -28.5], [30, -33], [26.5, -32.5], [27, -28], [24.5, -25]]],
    ],
  },
  'turkic-peoples': {
    'turkic-altai': [
      [START, 600, 'Altai and Mongolia', [[82, 46], [84, 51.5], [90, 54], [98, 53], [108, 51], [112, 48], [108, 43.5], [98, 42.5], [88, 43]]],
      [601, 900, 'Second Türk and Uyghur khaganates', [[76, 43], [78, 50], [88, 54], [100, 54], [112, 51.5], [114, 47], [108, 42.5], [95, 41], [82, 41]]],
      [901, END, 'Altai and Sayan', [[84, 46], [84, 54], [92, 56], [100, 53], [98, 48], [90, 45]]],
    ],
    'turkic-central': [
      [601, 900, 'Türgesh, Karluks and Oghuz', [[50, 44], [52, 50], [64, 52], [76, 50], [80, 44], [72, 40], [64, 42]]],
      [901, END, 'Kazakh steppe and Turkestan', [[50, 37], [49, 50.5], [60, 54], [76, 54.5], [86, 50], [83, 44], [76, 39.5], [70, 37], [62, 35.5], [54, 36.5]]],
    ],
    'turkic-volga': [
      [601, 1100, 'Khazars, Bulgars and Pechenegs', [[34, 45], [36, 50], [45, 57], [53, 57.5], [55, 51], [50, 45], [44, 43]]],
      [1101, 1600, 'Kipchaks (Cumans) and Tatars', [[29, 45.5], [32, 49.5], [44, 53], [47, 57], [56, 57.5], [58, 52], [52, 46], [44, 43.5], [36, 44.5]]],
      [1601, END, 'Tatars, Bashkirs and Chuvash', [[45, 47], [44.5, 56], [48, 57.5], [58, 57], [59, 52], [52, 51], [49, 46]]],
    ],
    'turkic-anatolia': [
      [1100, 1300, 'Anatolia', [[28.5, 37.5], [29, 40.7], [35, 41.5], [42, 41], [45.5, 39.5], [44, 37], [37, 36.5], [31, 36.5]]],
      [1301, END, 'Anatolia and Thrace', [[25.5, 37], [25.5, 41.8], [30, 41.8], [36, 42], [44, 41], [45, 38], [37, 36], [30, 35.8]]],
    ],
    'turkic-azeri': [[1100, END, 'Azerbaijan', [[44, 38], [44.5, 41.7], [50.5, 42], [51, 38], [49, 36], [46, 36]]]],
    'turkic-uyghur': [[901, END, 'Tarim Basin and Turfan', [[73, 36.5], [75, 41], [80, 43], [88, 45], [95, 44], [94, 40], [84, 36], [77, 35.5]]]],
    'turkic-sakha': [[1401, END, 'Sakha (Yakuts) on the Lena', [[108, 60], [112, 68], [125, 71], [140, 69], [140, 61], [128, 58], [116, 57.5]]]],
  },
  'polynesian-peoples': {
    'poly-samoa-tonga': [[START, END, 'Tonga and Samoa', [[-177.5, -23], [-177.5, -12], [-167, -12], [-167, -21]]]],
    'poly-society': [[1050, END, 'Society Islands', [[-154.5, -20], [-154.5, -14.5], [-146, -14.5], [-146, -20]]]],
    'poly-hawaii': [[1200, END, 'Hawaii', [[-163, 17], [-163, 24], [-152.5, 22.5], [-152.5, 17]]]],
    'poly-aotearoa': [[1300, END, 'Aotearoa / New Zealand', [[164, -48], [170, -40], [171, -33], [179.8, -36.5], [179.8, -40], [174, -47.5]]]],
  },
  scythians: {
    'scyth-pontic': [
      [START, -500, 'Pontic steppe', [[29, 45.5], [30, 50.5], [37, 51.5], [46, 50], [50, 47], [47, 43], [41, 43], [36, 44.5]]],
      [-499, -300, 'Pontic steppe', [[26.5, 45], [27, 49.5], [32, 52], [42, 52.5], [50, 51], [48, 46], [42, 44], [36, 44]]],
      [-299, -100, 'Lower Dnieper and Don', [[28, 45], [29, 50], [37, 50.5], [42, 48], [39, 45.5], [34, 43.8]]],
      [-99, 0, 'Crimea and the lower Dnieper', [[30, 45.5], [30.5, 48.3], [36, 48.3], [37.5, 45.5], [34, 43.5]]],
    ],
    'scyth-caspian': [[-499, -100, 'Saka kin on the Kazakh steppe', [[50, 44], [52, 51.5], [64, 53], [78, 51], [84, 47], [78, 42], [68, 42], [60, 40], [54, 40]]]],
  },
  'aboriginal-australian': {
    'aus-east': [[START, END, 'Australia', AUSTRALIA]],
    'aus-north': null, 'aus-west': null, 'aus-south': null, 'aus-central': null,
  },
  amazigh: {
    'amazigh-maghreb': [
      [START, 1400, 'Maghreb and Libya', [[-14, 27], [-11, 34], [-5.5, 37.5], [11.5, 38.5], [12.5, 33.5], [20, 33.5], [25, 32.8], [25, 28.5], [14, 28], [0, 29], [-8, 25.5]]],
      [1401, 1800, 'Atlas and the Maghreb hills', [[-11, 27.5], [-10.5, 34], [-5, 36.5], [10, 38], [10.5, 33.5], [0, 31], [-6, 28]]],
    ],
    'amazigh-sahara': [
      [1, 500, 'Garamantes and the central Sahara', [[-2, 23], [0, 29], [14, 29], [16, 25], [8, 21]]],
      [501, 1400, 'Sanhaja and Tuareg', [[-17.5, 18], [-14, 27], [0, 29], [12, 28], [14, 22], [8, 16], [-3, 16], [-12, 16.5]]],
      [1401, END, 'Tuareg', [[-5, 15.5], [-3, 24], [4, 28], [12, 28], [13, 21], [9, 14.5]]],
    ],
  },
  'ancestral-puebloans': {
    'pueblo-core': [[START, 1250, 'Four Corners', [[-113.5, 34], [-113.5, 38], [-109, 39], [-104.5, 38], [-104.5, 33.5], [-109, 32.5]]]],
  },
  'indo-aryan': {
    'indo-aryan-northwest': [[START, -800, 'Punjab and the north-west', [[66, 29], [68.5, 35], [75, 35.5], [80, 31.5], [78, 27.5], [71, 26]]]],
    'indo-aryan-gangetic': [
      [-799, 0, 'Indus to the Ganges', [[66.5, 24], [69, 34.5], [76, 35], [82, 30], [89, 28], [90, 23], [84, 21.5], [76, 21], [70, 19.5]]],
      [1, END, 'Indus to Bengal and the northern Deccan', [[66, 24], [69, 35], [76, 35.5], [82, 31], [89, 28.5], [96, 28], [93, 21], [87, 19], [80, 19.5], [76, 16.5], [72, 16], [66, 22]]],
    ],
    'indo-aryan-deccan-fringe': null,
    'indo-aryan-lanka': [[-799, END, 'Sinhalese in Sri Lanka', [[79, 5.5], [79, 8.8], [81.5, 9], [82.5, 6.5], [81, 5]]]],
  },
  'dravidian-peoples': {
    'dravidian-core': [[START, END, 'Southern India', [[72.5, 16], [74.5, 18.5], [80, 19.5], [83.5, 17.5], [81, 12], [80.5, 7.8], [76, 7], [73.5, 12]]]],
    'dravidian-deccan': null,
    'dravidian-jaffna': [[501, END, 'Northern Sri Lanka', [[79, 8], [79.5, 10.5], [82, 9.5], [82, 7.5]]]],
  },
  'arab-peoples': {
    'arab-peninsula': [
      [START, 400, 'Northern and central Arabia', [[34, 29.5], [38, 34], [43, 33], [48, 30.5], [52, 25], [50, 20], [44, 18.5], [39.5, 20]]],
      [401, END, 'Arabia', [[34, 29], [38, 32], [43, 31.5], [48.5, 30], [52, 27], [57.5, 27.5], [61, 22], [55, 15.5], [43.5, 11.5], [40, 18]]],
    ],
    'arab-levant-mesopotamia': [[640, END, 'Syria and Iraq', [[33.5, 30.5], [35, 37], [42, 38], [46, 35.5], [49.5, 30.5], [45, 30.5], [40, 31.5]]]],
    'arab-egypt': [[640, END, 'Egypt', [[27, 22], [27, 32.5], [34, 32.5], [37, 22], [33, 20]]]],
    'arab-maghreb': [[900, END, 'Maghreb', [[-11, 29.5], [-10, 35], [-5, 36.8], [11, 38.5], [12, 32], [0, 31]]]],
    'arab-libya': [[900, END, 'Libya', [[10, 29.5], [10, 34], [25.5, 33.8], [27, 29]]]],
    'arab-sudan': [[1400, END, 'Sudan', [[20, 10], [22, 20], [33, 22], [39, 20.5], [36, 12.5], [29, 9.5]]]],
  },
  'sinitic-peoples': {
    'sinitic-core': [
      [START, -200, 'Yellow River and the North China Plain', [[105, 33], [107, 37.5], [112, 40.5], [119.5, 41], [123.5, 37.5], [121, 32.5], [115, 30.5], [109, 31.5]]],
      [-199, 600, 'Yellow River to the Yangtze and beyond', [[101, 29], [102, 37.5], [108, 41.5], [118, 43], [127, 42.5], [124, 37], [123.5, 29], [117, 26.5], [112, 22], [106, 26]]],
      [601, END, 'China proper', [[100, 27], [101.5, 37.5], [108, 41.5], [118, 43], [127, 42.5], [124, 37], [123.8, 29], [120, 22], [111, 17.5], [106, 21.5]]],
    ],
    'sinitic-south': null,
    'sinitic-southwest': [[1400, END, 'Yunnan', [[96.5, 22.5], [98, 28.5], [103, 30], [107, 25], [104, 21.5]]]],
    'sinitic-taiwan': [[1650, END, 'Taiwan', [[119, 21.5], [120.5, 25.8], [123, 25.5], [121.5, 21]]]],
    'sinitic-manchuria': [[1850, END, 'Manchuria', [[118, 41], [118, 50], [126, 54], [135.5, 48.5], [131, 42], [124, 38.5]]]],
  },
  'finno-ugric': {
    'finno-ugric-baltic': [[START, END, 'Finns, Estonians and Karelians', [[19, 59], [20, 63.5], [23, 67], [30, 68], [40, 66], [43, 61], [37, 58.5], [28, 56.5], [21, 56.8]]]],
    'finno-ugric-ural': [[START, END, 'Volga, Kama and the Urals', [[43, 54], [43, 60], [50, 66], [62, 68.5], [72, 65], [72, 58.5], [62, 55.5], [52, 53]]]],
    'finno-ugric-sami': [[START, END, 'Sápmi', [[11, 62.5], [15, 69.5], [26, 72], [37, 70], [42, 67], [31, 66.5], [21, 65]]]],
    'finno-ugric-hungary': [[900, END, 'Hungarians', [[15.5, 45.5], [16.5, 48.5], [22, 49.3], [26.5, 47], [24.5, 45], [19.5, 44.8]]]],
  },
  'khoisan-peoples': {
    'khoisan-core': [[START, -1000, 'Southern Africa', [[10.5, -17], [20, -14.5], [30, -16], [36, -20], [33.5, -29], [28, -35], [18.5, -36.5], [15, -29]]]],
    'khoisan-kalahari': [
      [-999, 0, 'Southern Africa', [[10.5, -17], [20, -14.5], [30, -16], [36, -20], [33.5, -29], [28, -35], [18.5, -36.5], [15, -29]]],
      [1, 1700, 'Namibia, the Kalahari and the Cape', [[11, -17.5], [18, -16], [24, -17.5], [25.5, -25], [27, -29], [28, -34.8], [18.5, -36.5], [14.5, -28]]],
      [1701, 1850, 'Namibia, the Kalahari and the northern Cape', [[13, -18], [24, -17.5], [25, -26], [22, -31], [17, -32.5], [14, -26]]],
      [1851, END, 'Kalahari and Namaqualand', [[14, -20], [24, -18.5], [25, -25], [21, -28.8], [16, -28.8]]],
    ],
    'khoisan-cape': null, 'khoisan-nama': null,
  },
  'inuit-peoples': {
    'inuit-alaska': [[START, END, 'Bering Strait to the Mackenzie', [[-171, 62], [-169, 67], [-158, 73], [-141, 71.5], [-128, 71.5], [-126, 68], [-139, 67.5], [-150, 67.5], [-158, 64], [-160, 58.5]]]],
    'inuit-canada': [[START, END, 'Arctic Canada', [[-115, 67], [-112, 74], [-95, 77], [-78, 77.5], [-62.5, 69], [-62.5, 58.5], [-72, 56.5], [-79, 61.5], [-93, 60], [-104, 65]]]],
  },
  'maya-peoples': {
    'maya-core': [[START, 0, 'Maya lands', [[-93.5, 16], [-92.5, 18.8], [-91, 21.8], [-86.5, 22.5], [-86, 18], [-87.8, 14.5], [-90, 13.4], [-93, 14.3]]]],
    'maya-lowlands': [[1, 1300, 'Maya lands', [[-93.5, 16], [-92.5, 18.8], [-91, 21.8], [-86.5, 22.5], [-86, 18], [-87.8, 14.5], [-90, 13.4], [-93, 14.3]]]],
    'maya-yucatan': [[1301, END, 'Maya lands', [[-93.5, 16], [-92.5, 18.8], [-91, 21.8], [-86.5, 22.5], [-86, 18], [-87.8, 14.5], [-90, 13.4], [-93, 14.3]]]],
    'maya-highlands': null,
  },
  'nilotic-peoples': {
    'nilotic-upper-nile': [[START, END, 'Upper Nile', [[26.5, 10], [31, 13.5], [35, 11], [36.5, 5.5], [34, 1], [30, 2], [27, 6]]]],
    'nilotic-rift': [[1, END, 'Rift Valley', [[33, 4], [37, 4.8], [38.5, 0], [38, -5.5], [35, -7], [33.5, -1]]]],
  },

  // Communities without a name of their own ("presence").
  'fertile-crescent-presence': {
    'fc-levant': [[START, END, 'Levant and upper Mesopotamia', [[33.5, 33], [35, 37.5], [38, 39.5], [44, 38.5], [46, 37], [42.5, 34.8], [38.5, 34.8], [37, 31], [35, 28.8]]]],
    'fc-mesopotamia': [[START, END, 'Tigris and Euphrates', [[40.5, 37.5], [44, 38], [47.5, 34.8], [52, 31], [51, 28.8], [47, 28.8], [43, 31.5], [39.8, 35]]]],
    'fc-iran-fringe': [[START, END, 'Zagros and the Iranian plateau', [[46.5, 36.5], [52, 38.5], [58, 37], [60, 31], [56, 27], [50, 27.5], [48, 32]]]],
  },
  'nile-valley-presence': {
    'nile-upper': [[START, END, 'Nile valley and delta', [[28.5, 32.5], [33.8, 32.3], [33.8, 28], [35.5, 25], [35, 20], [31, 17.5], [28.6, 20.5], [30, 25], [28.6, 28.5]]]],
    'nile-delta': null,
  },
  'yellow-river-presence': {
    'yr-core': [
      [START, -1000, 'Yellow River', [[104, 33.5], [106, 38], [113, 39.5], [119.5, 39], [123, 37], [119, 33.3], [111, 32.5]]],
      [-999, END, 'Northern China', [[103, 33], [105, 39], [112, 42], [121, 42.5], [123.5, 37], [120.5, 32.5], [110, 32]]],
    ],
    'yr-lower': null,
  },
  'indus-gangetic-presence': {
    'ig-indus': [
      [START, -3500, 'Indus valley and Baluchistan', [[65, 26], [66, 32], [71, 35], [74.5, 33], [73, 28], [70, 23.5], [66.5, 23.5]]],
      [-3499, END, 'Indus valley and Gujarat', [[65, 23.5], [66, 32.5], [71, 35.5], [78, 31.5], [77.5, 27.5], [73.5, 23.5], [73, 19.5], [68, 21]]],
    ],
    'ig-gangetic': [[-1500, END, 'Ganges plain', [[75, 24], [75, 31], [81, 30.5], [89, 28], [93, 25], [91.5, 20.5], [86, 19.5], [80, 22]]]],
    'ig-deccan-fringe': [[-1500, END, 'Deccan and the south', [[71.5, 16], [71.5, 22], [78, 23], [84, 20], [82, 14.5], [80, 9.5], [77, 7], [74, 11.5]]]],
  },
  'mesoamerica-presence': {
    'ma-gulf': [[START, END, 'Gulf coast and Maya lands', [[-99, 16], [-99, 20.5], [-96, 22], [-91.5, 19.5], [-91, 22], [-86, 22.5], [-85.5, 15], [-90, 12.8], [-95, 14.8]]]],
    'ma-highlands': [[START, END, 'Central highlands', [[-106, 18], [-105, 21.5], [-98, 22.5], [-95.5, 19], [-95, 15], [-100, 15.5]]]],
  },
  'west-africa-sahel-presence': {
    'wa-savanna': [
      [START, -2000, 'Savanna', [[-12, 9.5], [-10, 15.5], [2, 16.5], [6, 13], [5, 8], [-2, 7]]],
      [-1999, 1000, 'Savanna and forest edge', [[-17, 10], [-16, 15], [4, 15], [10, 12], [9, 6], [4, 5.5], [-6, 4.8], [-11, 6]]],
    ],
    'wa-sahel': [[-1999, END, 'Sahel', [[-17.5, 13], [-17, 17], [-8, 18], [2, 18.5], [14, 17], [24, 14.5], [24, 11], [14, 10.5], [4, 12], [-6, 12.5]]]],
  },
  'temperate-europe-presence': {
    'eu-central': [
      [START, -4000, 'Balkans and the Danube to the Rhine', [[3, 47.5], [5, 51], [12, 53.5], [20, 53], [28, 49.5], [28.5, 44.5], [25, 40], [21, 39], [18, 44], [10, 46.5]]],
      [-3999, END, 'Central and eastern Europe', [[3, 45.5], [3, 53], [9, 57], [18, 57.5], [27, 54], [31, 48], [29, 43], [25, 39.5], [21, 38], [18, 42], [12, 45]]],
    ],
    'eu-west': [[-3999, END, 'Atlantic Europe', [[-11, 51], [-8.5, 59], [-1, 59.5], [2.5, 53], [5, 51], [5, 43], [0, 38.5], [-1, 36], [-10.5, 36.5], [-10.5, 44], [-3, 46.5]]]],
    'eu-south': [[-3999, END, 'Italy', [[6, 43.5], [8, 46], [14, 46.5], [19.5, 40], [16, 36], [8, 38]], 'no sea holes']],
  },
  'southeast-asia-presence': {
    'sea-mainland': [[START, END, 'Mainland Southeast Asia', [[93, 16], [95, 22.5], [103, 23], [109, 21.5], [110.5, 12], [105, 8], [100, 5.5], [98, 11]]]],
    'sea-sumatra': [[-600, END, 'Sumatra', [[94, 6], [99, 5.5], [107, -3.5], [106, -7], [101, -5]]]],
    'sea-java': [[-600, END, 'Java and Bali', [[104.5, -6], [108, -5.5], [115.8, -7.5], [115.8, -9.8], [108, -9]]]],
    'sea-borneo-fringe': [[1000, END, 'Borneo', [[108.5, 2.5], [112, 4], [117, 7.5], [119.5, 5], [117, -4], [111, -3.8]]]],
  },
  'yangtze-presence': {
    'yz-middle': [[START, END, 'Middle and lower Yangtze', [[109.5, 27.5], [110, 32.5], [117, 33.5], [123.5, 33], [123, 28], [117, 26.5]]]],
    'yz-lower': null,
    'yz-sichuan': [[-1500, END, 'Sichuan', [[101.5, 28], [102.5, 32.5], [108, 32.5], [109, 28.5]]]],
    'yz-south': [[1000, END, 'Lingnan', [[105.5, 21.5], [107, 26.5], [118, 27], [121, 24.5], [114, 20.5]]]],
  },
  'ethiopian-highlands-presence': {
    'eth-north': [
      [START, -1000, 'Tigray and Eritrea', [[36, 11], [36.5, 16], [40.5, 16.5], [41.5, 12]]],
      [-999, END, 'Ethiopian highlands', [[35.5, 6], [36, 14], [38, 17], [41.5, 15], [42.5, 9.5], [40, 5.5]]],
    ],
    'eth-central': null,
  },
  'east-southern-africa-presence': {
    'esa-lakes': [[START, END, 'Great Lakes', [[28, -5], [28.5, 3], [34.5, 4], [37.5, 0.5], [36, -4.5], [31, -6.5]]]],
    'esa-coast': [[300, END, 'Swahili coast', [[37.5, -12], [38, -5], [40.5, -0.5], [44, 1.5], [42, -4], [41.5, -12.5]]]],
    'esa-zambezi': [[1000, END, 'Zambezi and Limpopo', [[25, -22], [26, -15], [33, -13.5], [37.5, -18], [34.5, -24], [29, -24.5]]]],
    'esa-south-east': [[1500, END, 'South-east coast', [[26.5, -25], [33.8, -25], [34, -28.5], [30, -33.5], [26, -32]]]],
  },
  'eastern-woodlands-presence': {
    'ew-ohio': [
      [START, 1000, 'Ohio valley and the Great Lakes', [[-94, 37], [-92.5, 43], [-83, 43.5], [-75.5, 42], [-76, 37.5], [-84, 34], [-91, 33.5]]],
      [1001, END, 'Ohio valley to New England', [[-92, 37.5], [-88, 43.5], [-79, 45.5], [-69, 45], [-69.5, 41], [-75, 37], [-84, 36]]],
    ],
    'ew-mississippi': [[1001, END, 'Mississippi valley', [[-96.5, 30], [-95, 40], [-91, 44], [-86.5, 38], [-88, 29]]]],
    'ew-southeast': [[1001, END, 'South-east', [[-90, 29.5], [-88, 36], [-80, 38], [-74.5, 36], [-79.5, 31], [-79.5, 25], [-83, 28.5]]]],
  },
  'amazonia-presence': {
    'amz-lower': [[START, END, 'Mouth of the Amazon', [[-57, -6], [-56, 2], [-51, 4.5], [-47, 0], [-47, -4]]]],
    'amz-central': [[300, END, 'Central Amazon', [[-68, -7], [-68, 0.5], [-57, 1], [-55, -4], [-60, -6.5]]]],
    'amz-upper': [[300, END, 'Upper Amazon', [[-78, -10], [-78.5, -2], [-70, 0], [-66.5, -5], [-70, -10]]]],
    'amz-moxos': [[300, END, 'Llanos de Moxos and Acre', [[-69, -17], [-70.5, -9.5], [-61, -9.5], [-60.5, -16.5]]]],
  },
  'japan-archipelago-presence': {
    'jp-honshu': [[START, END, 'Japan', JAPAN]],
    'jp-kyushu': null, 'jp-tohoku': null,
  },
  'new-guinea-highlands-presence': {
    'ng-highlands': [[START, END, 'New Guinea highlands', [[136, -6], [136.5, -2.8], [142, -3.5], [147.5, -5], [148.5, -8.5], [144, -8.5], [139, -7]]]],
    'ng-north-coast': null,
  },
  'pacific-islands-presence': {},
  'eurasian-steppe-presence': {
    'st-pontic': [[START, END, 'Pontic–Caspian steppe', [[27, 45], [28, 50], [38, 52], [50, 52], [53, 47.5], [46, 43.5], [37, 44.5]]]],
    'st-kazakh': [[-2000, END, 'Kazakh steppe', [[50, 46], [51, 53.5], [66, 55], [82, 54], [86, 49], [80, 45.5], [68, 44.5], [58, 45]]]],
    'st-oasis': [[-2000, END, 'Oases of Central Asia', [[56, 37], [58, 42.5], [67, 42.5], [77, 42], [75, 38.5], [67, 36]]]],
    'st-mongolia': [[-2000, END, 'Mongolia', [[87, 44], [88, 50], [98, 52.5], [112, 51.5], [121, 50], [122, 44.5], [112, 41.5], [98, 41]]]],
  },
};

const closed = (ring) => {
  const [a] = ring;
  const z = ring[ring.length - 1];
  return a[0] === z[0] && a[1] === z[1] ? ring : [...ring, a];
};

/** Put the redrawn regions into each entity's keyframes (called last in globe-overlays-source.js). */
export function applyPeopleRedraw(entities) {
  const byId = new Map(entities.map((e) => [e.id, e]));
  for (const [id, regions] of Object.entries(REDRAW)) {
    const entity = byId.get(id);
    if (!entity) throw new Error(`globe-people-redraw: no entity ${id}`);
    const late = NOT_BEFORE[id] || {};
    entity.overlays = entity.overlays.map((o) => ({ ...o, regions: [...o.regions] }));
    for (const [year, label] of KEYFRAMES[id] || []) {
      const before = entity.overlays.filter((o) => o.year <= year).pop();
      if (!before || before.year === year) continue;
      entity.overlays.push({ ...before, year, label: label || before.label, regions: [...before.regions] });
      entity.overlays.sort((a, b) => a.year - b.year);
    }
    for (const o of entity.overlays) {
      const old = new Map(o.regions.map((r) => [r.id, r]));
      for (const rid of Object.keys(late)) if (o.year < late[rid]) old.delete(rid);
      for (const [rid, rows] of Object.entries(regions)) {
        if (rows === null) {
          old.delete(rid);
          continue;
        }
        const row = rows.find(([from, to]) => o.year >= from && o.year <= to);
        if (!row) continue;
        const next = { ...(old.get(rid) || {}), id: rid, name: row[2], ring: closed(row[3]) };
        if (row[4] === 'no sea holes') delete next.holes; // the coast is cut by the glow itself
        old.set(rid, next);
      }
      o.regions = [...old.values()];
    }
  }
}
