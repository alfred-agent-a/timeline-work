// Day 115 — United Kingdom globe refinement pack. Pieces are modern UK nations and regions
// dissolved from Natural Earth 1:10m admin-1 into 20 historical pieces (10 English regions
// including Cornwall, North/South Wales, 7 Scottish regions including Argyll, Hebrides and
// Orkney/Shetland, and Northern Ireland). Each polity is drawn only inside modern UK territory
// and stops by 1813 (the nations layer draws the UK from 1815).
import { ensureClockwise } from './globe-morph.js';
import { mergeRings } from './globe-med-pieces.js';

const W = (title) => ({ title: `Wikipedia — ${title}`, url: `https://en.wikipedia.org/wiki/${encodeURI(title.replace(/ /g, '_')).replace(/'/g, '%27')}` });
const NE = { title: 'Natural Earth — 1:10m admin-1 states and provinces (piece outlines)', url: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/' };
const EURATLAS = { title: 'Euratlas — Periodis historical atlas of Europe (100–1800)', url: 'https://www.euratlas.net/history/europe/index.html' };
const OXFORD = { title: 'Kenneth O. Morgan (ed.) — The Oxford History of Britain (Oxford University Press)', url: 'https://global.oup.com/academic/product/the-oxford-history-of-britain-9780198841111' };
const conf = (level, reason) => ({ level, reason });

export const UK_PIECES = {
  LON: [[-0.493,51.591],[-0.148,51.689],[-0.011,51.677],[0.084,51.601],[0.231,51.629],[0.308,51.579],[0.336,51.54],[0.248,51.52],[0.223,51.472],[0.094,51.288],[-0.027,51.331],[-0.128,51.289],[-0.243,51.374],[-0.312,51.324],[-0.312,51.392],[-0.497,51.478],[-0.493,51.591]],
  SE: [[0.385,51.453],[0.535,51.492],[0.695,51.477],[0.723,51.447],[0.555,51.412],[0.713,51.384],[0.726,51.419],[0.764,51.364],[0.977,51.349],[1.448,51.383],[1.378,51.326],[1.413,51.222],[1.384,51.152],[1.067,51.064],[0.966,50.983],[0.98,50.918],[0.762,50.931],[0.624,50.859],[0.365,50.819],[0.271,50.747],[-0.27,50.831],[-0.758,50.777],[-0.79,50.73],[-0.904,50.772],[-0.864,50.808],[-0.939,50.843],[-1.021,50.844],[-1.083,50.781],[-1.069,50.844],[-1.165,50.844],[-1.124,50.819],[-1.151,50.781],[-1.466,50.918],[-1.317,50.8],[-1.525,50.761],[-1.559,50.719],[-1.673,50.74],[-1.786,50.769],[-1.839,50.891],[-1.805,50.929],[-1.88,50.925],[-1.95,50.988],[-1.838,51.009],[-1.611,50.96],[-1.622,51.108],[-1.696,51.237],[-1.538,51.245],[-1.527,51.33],[-1.487,51.332],[-1.563,51.412],[-1.528,51.451],[-1.675,51.573],[-1.654,51.632],[-1.687,51.669],[-1.644,51.68],[-1.709,51.775],[-1.613,51.932],[-1.653,51.984],[-1.55,51.969],[-1.47,52.089],[-1.358,52.095],[-1.321,52.162],[-1.237,52.096],[-1.307,52.077],[-1.265,51.98],[-1.184,51.978],[-1.023,52.065],[-0.941,52.072],[-0.89,52.02],[-0.828,52.064],[-0.878,52.116],[-0.655,52.192],[-0.574,52.097],[-0.658,52.039],[-0.63,52.028],[-0.642,51.962],[-0.688,51.903],[-0.534,51.819],[-0.73,51.828],[-0.662,51.759],[-0.527,51.735],[-0.551,51.709],[-0.497,51.676],[-0.526,51.625],[-0.493,51.591],[-0.497,51.478],[-0.312,51.392],[-0.312,51.324],[-0.243,51.374],[-0.128,51.289],[-0.027,51.331],[0.094,51.288],[0.223,51.472],[0.385,51.453]],
  SW: [[-4.548,50.923],[-4.526,51.015],[-4.338,50.997],[-4.235,51.055],[-4.208,51.076],[-4.256,51.152],[-4.152,51.212],[-3.769,51.248],[-3.385,51.186],[-3.029,51.22],[-3.022,51.192],[-3.022,51.323],[-2.975,51.384],[-2.696,51.513],[-2.383,51.773],[-2.665,51.617],[-2.681,51.772],[-2.649,51.821],[-2.636,51.854],[-2.434,51.897],[-2.481,51.958],[-2.461,52.02],[-2.413,51.989],[-2.342,52.015],[-2.252,51.963],[-2.16,51.995],[-2.165,52.04],[-2.115,52.042],[-2.13,51.995],[-1.942,52.03],[-1.832,52.008],[-1.863,52.063],[-1.758,52.106],[-1.674,52.031],[-1.612,52.027],[-1.653,51.984],[-1.613,51.932],[-1.709,51.775],[-1.644,51.68],[-1.687,51.669],[-1.654,51.632],[-1.675,51.573],[-1.528,51.451],[-1.563,51.412],[-1.487,51.332],[-1.527,51.33],[-1.538,51.245],[-1.696,51.237],[-1.622,51.108],[-1.611,50.96],[-1.838,51.009],[-1.95,50.988],[-1.88,50.925],[-1.805,50.929],[-1.839,50.891],[-1.786,50.769],[-1.673,50.74],[-1.94,50.691],[-2.039,50.74],[-2.083,50.699],[-2.036,50.713],[-1.932,50.644],[-1.984,50.597],[-2.436,50.638],[-2.453,50.528],[-2.484,50.59],[-2.865,50.734],[-3.26,50.675],[-3.368,50.617],[-3.464,50.679],[-3.433,50.61],[-3.506,50.521],[-3.487,50.459],[-3.556,50.432],[-3.487,50.405],[-3.527,50.35],[-3.622,50.322],[-3.646,50.226],[-3.701,50.214],[-3.789,50.212],[-3.961,50.322],[-4.054,50.3],[-4.184,50.401],[-4.16,50.459],[-4.204,50.451],[-4.237,50.463],[-4.182,50.507],[-4.271,50.542],[-4.377,50.764],[-4.485,50.786],[-4.418,50.855],[-4.458,50.921],[-4.548,50.923]],
  COR: [[-4.204,50.451],[-4.229,50.397],[-4.29,50.397],[-4.194,50.377],[-4.229,50.371],[-4.18,50.356],[-4.194,50.322],[-4.338,50.371],[-4.495,50.328],[-4.673,50.315],[-4.694,50.343],[-4.763,50.322],[-4.8,50.23],[-4.947,50.199],[-5.002,50.144],[-5.053,50.196],[-5.043,50.144],[-5.126,50.096],[-5.057,50.061],[-5.191,49.959],[-5.304,50.08],[-5.475,50.13],[-5.541,50.113],[-5.563,50.06],[-5.705,50.052],[-5.685,50.162],[-5.511,50.219],[-5.438,50.194],[-5.315,50.254],[-5.15,50.35],[-5.154,50.399],[-5.05,50.429],[-5.016,50.538],[-4.947,50.562],[-4.934,50.52],[-4.845,50.514],[-4.922,50.555],[-4.921,50.589],[-4.792,50.595],[-4.752,50.67],[-4.577,50.775],[-4.548,50.923],[-4.458,50.921],[-4.418,50.855],[-4.485,50.786],[-4.377,50.764],[-4.271,50.542],[-4.182,50.507],[-4.237,50.463],[-4.204,50.451]],
  EA: [[-0.655,52.192],[-0.641,52.259],[-0.532,52.25],[-0.459,52.309],[-0.484,52.365],[-0.336,52.456],[-0.407,52.512],[-0.414,52.566],[-0.474,52.568],[-0.491,52.636],[0.032,52.648],[0.06,52.706],[0.276,52.756],[0.279,52.805],[0.385,52.768],[0.486,52.933],[0.685,52.986],[1.275,52.929],[1.673,52.756],[1.771,52.486],[1.631,52.27],[1.582,52.081],[1.472,52.056],[1.344,51.943],[1.264,51.994],[1.158,52.029],[1.274,51.961],[1.069,51.953],[1.282,51.947],[1.2,51.878],[1.287,51.882],[1.276,51.845],[1.065,51.775],[0.98,51.844],[0.874,51.747],[0.699,51.72],[0.761,51.693],[0.93,51.744],[0.952,51.678],[0.911,51.624],[0.952,51.617],[0.924,51.588],[0.771,51.528],[0.456,51.506],[0.385,51.453],[0.223,51.472],[0.248,51.52],[0.336,51.54],[0.308,51.579],[0.231,51.629],[0.084,51.601],[-0.011,51.677],[-0.148,51.689],[-0.493,51.591],[-0.526,51.625],[-0.497,51.676],[-0.551,51.709],[-0.527,51.735],[-0.662,51.759],[-0.73,51.828],[-0.534,51.819],[-0.688,51.903],[-0.642,51.962],[-0.63,52.028],[-0.658,52.039],[-0.574,52.097],[-0.655,52.192]],
  EM: [[-1.321,52.162],[-1.208,52.25],[-1.203,52.301],[-1.249,52.32],[-1.167,52.359],[-1.293,52.479],[-1.546,52.581],[-1.534,52.642],[-1.583,52.685],[-1.7,52.726],[-1.591,52.811],[-1.824,52.875],[-1.84,52.924],[-1.746,53],[-1.772,53.09],[-1.824,53.163],[-1.977,53.207],[-2.019,53.363],[-1.981,53.398],[-2.013,53.42],[-1.897,53.533],[-1.816,53.516],[-1.734,53.411],[-1.582,53.33],[-1.615,53.308],[-1.531,53.29],[-1.394,53.325],[-1.176,53.293],[-1.088,53.403],[-1.005,53.412],[-0.919,53.487],[-0.797,53.452],[-0.74,53.514],[-0.616,53.505],[-0.603,53.453],[-0.508,53.462],[-0.387,53.517],[-0.477,53.538],[-0.328,53.558],[-0.287,53.608],[-0.171,53.565],[-0.191,53.477],[-0.114,53.427],[-0.073,53.442],[-0.058,53.51],[0.022,53.525],[0.245,53.391],[0.357,53.146],[0.33,53.086],[0.01,52.886],[0.106,52.889],[0.279,52.805],[0.276,52.756],[0.06,52.706],[0.032,52.648],[-0.491,52.636],[-0.474,52.568],[-0.414,52.566],[-0.407,52.512],[-0.336,52.456],[-0.484,52.365],[-0.459,52.309],[-0.532,52.25],[-0.641,52.259],[-0.655,52.192],[-0.878,52.116],[-0.828,52.064],[-0.89,52.02],[-0.941,52.072],[-1.023,52.065],[-1.184,51.978],[-1.265,51.98],[-1.307,52.077],[-1.237,52.096],[-1.321,52.162]],
  WM: [[-3.051,51.984],[-3.125,52.129],[-3.078,52.147],[-3.108,52.173],[-3.051,52.233],[-2.956,52.264],[-2.999,52.296],[-2.957,52.341],[-3.071,52.347],[-3.215,52.446],[-2.976,52.538],[-3.015,52.568],[-3.111,52.527],[-3.125,52.577],[-2.96,52.731],[-3.13,52.789],[-3.152,52.83],[-3.123,52.888],[-3.004,52.95],[-2.779,52.901],[-2.718,52.922],[-2.728,52.967],[-2.449,52.957],[-2.366,53],[-2.366,53.052],[-2.246,53.084],[-2.138,53.174],[-1.977,53.207],[-1.824,53.163],[-1.772,53.09],[-1.746,53],[-1.84,52.924],[-1.824,52.875],[-1.591,52.811],[-1.7,52.726],[-1.583,52.685],[-1.534,52.642],[-1.546,52.581],[-1.293,52.479],[-1.167,52.359],[-1.249,52.32],[-1.203,52.301],[-1.208,52.25],[-1.321,52.162],[-1.358,52.095],[-1.47,52.089],[-1.55,51.969],[-1.653,51.984],[-1.612,52.027],[-1.674,52.031],[-1.758,52.106],[-1.863,52.063],[-1.832,52.008],[-1.942,52.03],[-2.13,51.995],[-2.115,52.042],[-2.165,52.04],[-2.16,51.995],[-2.252,51.963],[-2.342,52.015],[-2.413,51.989],[-2.461,52.02],[-2.481,51.958],[-2.434,51.897],[-2.636,51.854],[-2.649,51.821],[-2.874,51.929],[-2.961,51.911],[-3.051,51.984]],
  YH: [[-1.897,53.533],[-2.017,53.619],[-2.046,53.684],[-2.151,53.697],[-2.121,53.791],[-2.033,53.848],[-2.105,53.915],[-2.228,53.983],[-2.335,53.991],[-2.355,54.042],[-2.449,54.04],[-2.551,54.128],[-2.448,54.23],[-2.31,54.243],[-2.306,54.321],[-2.347,54.35],[-2.283,54.383],[-2.277,54.435],[-2.155,54.456],[-1.931,54.455],[-1.714,54.532],[-1.46,54.442],[-1.459,54.499],[-1.327,54.462],[-1.202,54.506],[-0.838,54.487],[-0.779,54.557],[-0.535,54.461],[-0.37,54.248],[-0.076,54.112],[-0.219,54.023],[-0.151,53.899],[0.149,53.61],[0.11,53.563],[0.136,53.611],[0.035,53.646],[-0.092,53.631],[-0.26,53.735],[-0.637,53.732],[-0.726,53.701],[-0.53,53.678],[-0.307,53.714],[0.022,53.525],[-0.058,53.51],[-0.073,53.442],[-0.114,53.427],[-0.191,53.477],[-0.171,53.565],[-0.287,53.608],[-0.328,53.558],[-0.477,53.538],[-0.387,53.517],[-0.508,53.462],[-0.603,53.453],[-0.616,53.505],[-0.74,53.514],[-0.797,53.452],[-0.919,53.487],[-1.005,53.412],[-1.088,53.403],[-1.176,53.293],[-1.394,53.325],[-1.531,53.29],[-1.615,53.308],[-1.582,53.33],[-1.734,53.411],[-1.816,53.516],[-1.897,53.533]],
  NE: [[-2.685,55.191],[-2.552,55.314],[-2.189,55.449],[-2.328,55.638],[-2.243,55.65],[-2.023,55.805],[-1.816,55.633],[-1.631,55.585],[-1.518,55.157],[-1.363,54.965],[-1.275,54.748],[-1.172,54.701],[-1.165,54.653],[-1.204,54.626],[-1.153,54.613],[-1.138,54.647],[-0.779,54.557],[-0.838,54.487],[-1.202,54.506],[-1.327,54.462],[-1.459,54.499],[-1.46,54.442],[-1.714,54.532],[-1.931,54.455],[-2.155,54.456],[-2.163,54.528],[-2.285,54.588],[-2.281,54.658],[-2.354,54.691],[-2.305,54.783],[-2.4,54.847],[-2.5,54.805],[-2.564,54.824],[-2.594,54.883],[-2.542,54.923],[-2.592,54.967],[-2.482,55.039],[-2.485,55.079],[-2.641,55.132],[-2.685,55.191]],
  NW: [[-3.085,53.259],[-3.176,53.403],[-3.036,53.434],[-2.881,53.288],[-2.7,53.352],[-2.8,53.321],[-2.925,53.35],[-3.102,53.558],[-2.899,53.735],[-3.049,53.77],[-3.057,53.906],[-2.858,53.968],[-2.83,54.016],[-2.895,54.002],[-2.918,54.034],[-2.796,54.125],[-2.854,54.194],[-2.81,54.212],[-2.796,54.249],[-2.939,54.155],[-2.998,54.16],[-3.049,54.222],[-3.145,54.064],[-3.241,54.112],[-3.207,54.263],[-3.232,54.203],[-3.307,54.192],[-3.407,54.278],[-3.413,54.343],[-3.634,54.513],[-3.388,54.883],[-3.255,54.9],[-3.317,54.92],[-3.277,54.943],[-3.022,54.954],[-3.091,54.954],[-3.022,54.968],[-3.05,54.982],[-3.026,55.051],[-2.954,55.041],[-2.85,55.111],[-2.685,55.191],[-2.641,55.132],[-2.485,55.079],[-2.482,55.039],[-2.592,54.967],[-2.542,54.923],[-2.594,54.883],[-2.564,54.824],[-2.5,54.805],[-2.4,54.847],[-2.305,54.783],[-2.354,54.691],[-2.281,54.658],[-2.285,54.588],[-2.163,54.528],[-2.155,54.456],[-2.277,54.435],[-2.283,54.383],[-2.347,54.35],[-2.306,54.321],[-2.31,54.243],[-2.448,54.23],[-2.551,54.128],[-2.449,54.04],[-2.355,54.042],[-2.335,53.991],[-2.228,53.983],[-2.105,53.915],[-2.033,53.848],[-2.121,53.791],[-2.151,53.697],[-2.046,53.684],[-2.017,53.619],[-1.897,53.533],[-2.013,53.42],[-1.981,53.398],[-2.019,53.363],[-1.977,53.207],[-2.138,53.174],[-2.246,53.084],[-2.366,53.052],[-2.366,53],[-2.449,52.957],[-2.728,52.967],[-2.851,53.017],[-2.957,53.144],[-2.922,53.193],[-3.085,53.259]],
  WN: [[-3.051,51.984],[-3.035,51.886],[-3.089,51.829],[-3.348,51.789],[-3.405,51.828],[-3.584,51.751],[-3.648,51.779],[-3.763,51.758],[-3.8,51.785],[-3.642,52.042],[-3.756,52.125],[-3.739,52.247],[-3.701,52.274],[-3.731,52.319],[-3.652,52.347],[-3.761,52.437],[-3.725,52.499],[-3.813,52.481],[-3.839,52.549],[-3.947,52.551],[-4.053,52.542],[-4.125,52.604],[-3.988,52.734],[-4.049,52.722],[-4.149,52.812],[-4.078,52.927],[-4.407,52.893],[-4.516,52.789],[-4.595,52.817],[-4.763,52.789],[-4.596,52.928],[-4.358,53.028],[-4.341,53.113],[-4.178,53.218],[-3.831,53.289],[-3.878,53.338],[-3.602,53.289],[-3.33,53.352],[-3.085,53.259],[-2.922,53.193],[-2.957,53.144],[-2.851,53.017],[-2.728,52.967],[-2.718,52.922],[-2.779,52.901],[-3.004,52.95],[-3.123,52.888],[-3.152,52.83],[-3.13,52.789],[-2.96,52.731],[-3.125,52.577],[-3.111,52.527],[-3.015,52.568],[-2.976,52.538],[-3.215,52.446],[-3.071,52.347],[-2.957,52.341],[-2.999,52.296],[-2.956,52.264],[-3.051,52.233],[-3.108,52.173],[-3.078,52.147],[-3.125,52.129],[-3.051,51.984]],
  WS: [[-3.947,52.551],[-3.839,52.549],[-3.813,52.481],[-3.725,52.499],[-3.761,52.437],[-3.652,52.347],[-3.731,52.319],[-3.701,52.274],[-3.739,52.247],[-3.756,52.125],[-3.642,52.042],[-3.8,51.785],[-3.763,51.758],[-3.648,51.779],[-3.584,51.751],[-3.405,51.828],[-3.348,51.789],[-3.089,51.829],[-3.035,51.886],[-3.051,51.984],[-2.961,51.911],[-2.874,51.929],[-2.649,51.821],[-2.681,51.772],[-2.665,51.617],[-2.859,51.546],[-2.975,51.563],[-3.173,51.453],[-3.185,51.398],[-3.289,51.384],[-3.557,51.405],[-3.738,51.491],[-3.855,51.624],[-3.99,51.607],[-3.975,51.563],[-4.027,51.554],[-4.29,51.556],[-4.29,51.617],[-4.091,51.64],[-4.071,51.676],[-4.315,51.677],[-4.379,51.727],[-4.31,51.734],[-4.363,51.743],[-4.365,51.789],[-4.446,51.773],[-4.427,51.747],[-4.461,51.736],[-4.645,51.732],[-4.712,51.65],[-4.864,51.644],[-4.941,51.597],[-5.12,51.678],[-4.845,51.714],[-4.879,51.762],[-4.824,51.796],[-4.934,51.775],[-4.896,51.728],[-4.988,51.707],[-5.149,51.718],[-5.183,51.689],[-5.25,51.734],[-5.11,51.779],[-5.113,51.829],[-5.14,51.864],[-5.311,51.864],[-5.289,51.917],[-5.12,51.959],[-5.07,52.026],[-4.841,52.015],[-4.72,52.113],[-4.502,52.138],[-4.316,52.216],[-4.11,52.365],[-4.057,52.529],[-3.947,52.551]],
  SCO_SW: [[-4.598,56.078],[-4.447,56.054],[-4.458,56.003],[-4.302,55.957],[-4.265,55.968],[-4.277,56.025],[-4.018,56.026],[-3.865,55.956],[-3.894,55.933],[-3.793,55.872],[-3.706,55.877],[-3.745,55.858],[-3.731,55.779],[-3.611,55.804],[-3.458,55.77],[-3.394,55.708],[-3.527,55.6],[-3.485,55.515],[-3.535,55.438],[-3.444,55.404],[-3.24,55.426],[-3.303,55.385],[-3.304,55.343],[-3.208,55.372],[-3.104,55.352],[-3.034,55.273],[-2.879,55.272],[-2.906,55.243],[-2.864,55.231],[-2.889,55.155],[-2.85,55.111],[-2.954,55.041],[-3.026,55.051],[-3.05,54.982],[-3.571,54.995],[-3.582,54.884],[-3.812,54.855],[-3.817,54.886],[-3.858,54.845],[-3.824,54.825],[-4.012,54.768],[-4.064,54.832],[-4.123,54.773],[-4.209,54.826],[-4.201,54.866],[-4.271,54.839],[-4.403,54.907],[-4.417,54.846],[-4.344,54.795],[-4.348,54.702],[-4.382,54.68],[-4.859,54.866],[-4.955,54.805],[-4.859,54.633],[-4.944,54.653],[-4.955,54.729],[-5.157,54.879],[-5.178,54.991],[-5.115,55.032],[-5.061,54.931],[-4.996,54.92],[-5.05,55.027],[-5.008,55.141],[-4.867,55.222],[-4.833,55.331],[-4.618,55.496],[-4.687,55.544],[-4.693,55.605],[-4.921,55.709],[-4.861,55.757],[-4.886,55.92],[-4.799,55.958],[-4.482,55.928],[-4.591,55.942],[-4.598,56.078]],
  SCO_LO: [[-4.598,56.078],[-4.681,56.198],[-4.649,56.321],[-4.779,56.318],[-4.837,56.37],[-4.639,56.472],[-4.352,56.541],[-4.285,56.481],[-4.122,56.502],[-4.095,56.468],[-4.187,56.457],[-4.186,56.391],[-4.235,56.373],[-4.171,56.3],[-3.828,56.191],[-3.759,56.216],[-3.554,56.182],[-3.643,56.155],[-3.631,56.106],[-3.746,56.073],[-3.837,56.113],[-3.668,56.013],[-3.078,55.947],[-2.94,55.969],[-2.823,56.06],[-2.635,56.058],[-2.569,56.024],[-2.584,56.003],[-2.138,55.915],[-2.023,55.805],[-2.243,55.65],[-2.328,55.638],[-2.189,55.449],[-2.552,55.314],[-2.685,55.191],[-2.85,55.111],[-2.889,55.155],[-2.864,55.231],[-2.906,55.243],[-2.879,55.272],[-3.034,55.273],[-3.104,55.352],[-3.208,55.372],[-3.304,55.343],[-3.303,55.385],[-3.24,55.426],[-3.444,55.404],[-3.535,55.438],[-3.485,55.515],[-3.527,55.6],[-3.394,55.708],[-3.458,55.77],[-3.611,55.804],[-3.731,55.779],[-3.745,55.858],[-3.706,55.877],[-3.793,55.872],[-3.894,55.933],[-3.865,55.956],[-4.018,56.026],[-4.277,56.025],[-4.265,55.968],[-4.302,55.957],[-4.458,56.003],[-4.447,56.054],[-4.598,56.078]],
  SCO_NE: [[-4.709,56.641],[-4.586,56.692],[-4.578,56.755],[-4.514,56.804],[-4.437,56.778],[-4.178,56.907],[-3.976,56.895],[-3.941,56.947],[-3.796,56.93],[-3.737,57.077],[-3.437,57.189],[-3.445,57.286],[-3.487,57.305],[-3.391,57.37],[-3.398,57.421],[-3.498,57.457],[-3.718,57.405],[-3.681,57.508],[-3.755,57.626],[-3.591,57.641],[-3.612,57.668],[-3.536,57.662],[-3.492,57.713],[-3.409,57.723],[-3.035,57.669],[-2.916,57.703],[-2.433,57.668],[-1.998,57.703],[-1.829,57.613],[-1.759,57.474],[-1.98,57.319],[-2.069,57.175],[-2.049,57.119],[-2.187,56.985],[-2.186,56.915],[-2.426,56.751],[-2.515,56.591],[-2.728,56.47],[-3.061,56.452],[-3.323,56.366],[-3.231,56.356],[-2.885,56.458],[-2.803,56.428],[-2.838,56.366],[-2.803,56.345],[-2.577,56.278],[-2.784,56.192],[-2.964,56.206],[-3.128,56.123],[-3.164,56.064],[-3.343,56.027],[-3.746,56.073],[-3.631,56.106],[-3.643,56.155],[-3.554,56.182],[-3.759,56.216],[-3.828,56.191],[-4.171,56.3],[-4.235,56.373],[-4.186,56.391],[-4.187,56.457],[-4.095,56.468],[-4.122,56.502],[-4.285,56.481],[-4.352,56.541],[-4.639,56.472],[-4.693,56.548],[-4.558,56.57],[-4.628,56.612],[-4.621,56.647],[-4.709,56.641]],
  SCO_AR: [[-4.591,55.942],[-4.783,56.018],[-4.824,56.079],[-4.779,55.992],[-4.862,56.002],[-4.865,56.067],[-4.756,56.207],[-4.852,56.113],[-4.921,56.168],[-4.893,55.99],[-4.955,55.997],[-4.914,55.962],[-4.969,55.88],[-5.042,55.885],[-5.124,56.01],[-5.087,55.901],[-5.181,55.969],[-5.242,55.893],[-5.201,55.831],[-5.307,55.86],[-5.338,55.997],[-5.204,56.119],[-4.921,56.278],[-5.065,56.229],[-5.369,56.009],[-5.444,56.028],[-5.455,55.956],[-5.318,55.783],[-5.49,55.645],[-5.455,55.592],[-5.585,55.427],[-5.525,55.359],[-5.616,55.307],[-5.772,55.301],[-5.797,55.379],[-5.716,55.448],[-5.681,55.674],[-5.455,55.846],[-5.599,55.764],[-5.66,55.797],[-5.674,55.846],[-5.571,55.935],[-5.672,55.887],[-5.696,55.916],[-5.571,56.038],[-5.708,55.943],[-5.577,56.097],[-5.532,56.086],[-5.559,56.131],[-5.51,56.188],[-5.606,56.14],[-5.559,56.23],[-5.493,56.26],[-5.592,56.25],[-5.573,56.328],[-5.448,56.36],[-5.538,56.36],[-5.457,56.441],[-5.209,56.447],[-5.119,56.508],[-5.065,56.565],[-5.201,56.462],[-5.378,56.459],[-5.411,56.504],[-5.469,56.476],[-5.428,56.538],[-5.357,56.52],[-5.242,56.565],[-5.414,56.545],[-5.305,56.64],[-5.075,56.607],[-4.924,56.659],[-4.709,56.641],[-4.621,56.647],[-4.628,56.612],[-4.558,56.57],[-4.693,56.548],[-4.639,56.472],[-4.837,56.37],[-4.779,56.318],[-4.649,56.321],[-4.681,56.198],[-4.598,56.078],[-4.591,55.942]],
  SCO_HI: [[-5.305,56.64],[-5.287,56.675],[-4.996,56.716],[-5.238,56.717],[-5.12,56.818],[-5.674,56.497],[-5.77,56.538],[-5.749,56.572],[-5.854,56.55],[-6.008,56.642],[-5.839,56.627],[-5.866,56.661],[-5.76,56.701],[-5.647,56.681],[-5.544,56.695],[-5.75,56.715],[-5.897,56.675],[-6.162,56.678],[-6.236,56.719],[-5.965,56.785],[-5.852,56.747],[-5.886,56.785],[-5.757,56.785],[-5.851,56.829],[-5.734,56.845],[-5.66,56.873],[-5.744,56.854],[-5.784,56.86],[-5.736,56.894],[-5.921,56.894],[-5.852,56.9],[-5.88,56.922],[-5.832,56.997],[-5.755,57.027],[-5.659,56.979],[-5.523,56.997],[-5.629,56.992],[-5.791,57.059],[-5.716,57.12],[-5.558,57.1],[-5.4,57.106],[-5.541,57.106],[-5.681,57.158],[-5.578,57.267],[-5.407,57.23],[-5.502,57.278],[-5.441,57.319],[-5.578,57.278],[-5.729,57.298],[-5.654,57.354],[-5.613,57.342],[-5.501,57.371],[-5.448,57.422],[-5.563,57.363],[-5.64,57.374],[-5.62,57.417],[-5.707,57.36],[-5.808,57.355],[-5.811,57.442],[-5.873,57.494],[-5.839,57.579],[-5.64,57.511],[-5.513,57.541],[-5.66,57.545],[-5.806,57.643],[-5.791,57.696],[-5.674,57.71],[-5.804,57.744],[-5.811,57.833],[-5.699,57.869],[-5.66,57.792],[-5.606,57.77],[-5.626,57.792],[-5.585,57.785],[-5.585,57.831],[-5.654,57.895],[-5.613,57.929],[-5.487,57.856],[-5.415,57.908],[-5.222,57.847],[-5.393,57.918],[-5.366,57.943],[-5.071,57.833],[-5.222,57.921],[-5.204,57.96],[-5.428,58.031],[-5.447,58.084],[-5.301,58.07],[-5.297,58.135],[-5.242,58.148],[-5.331,58.182],[-5.392,58.261],[-5.129,58.271],[-4.934,58.223],[-4.982,58.251],[-4.927,58.265],[-5.05,58.26],[-5.173,58.354],[-5.143,58.415],[-5.016,58.388],[-5.098,58.415],[-5.05,58.454],[-4.996,58.437],[-5.106,58.506],[-5.028,58.544],[-5.005,58.618],[-4.836,58.605],[-4.818,58.525],[-4.777,58.607],[-4.66,58.556],[-4.761,58.448],[-4.585,58.574],[-4.427,58.546],[-4.495,58.45],[-4.344,58.539],[-4.235,58.525],[-4.029,58.595],[-3.896,58.566],[-3.598,58.627],[-3.364,58.601],[-3.413,58.656],[-3.375,58.677],[-3.341,58.648],[-3.019,58.64],[-3.129,58.513],[-3.053,58.466],[-3.13,58.369],[-4.002,57.936],[-4.084,57.964],[-3.988,57.908],[-4.009,57.868],[-4.299,57.863],[-4.392,57.908],[-4.308,57.851],[-4.04,57.818],[-3.984,57.842],[-3.915,57.808],[-3.779,57.856],[-3.988,57.696],[-4.043,57.737],[-4.295,57.68],[-4.428,57.578],[-4.202,57.675],[-4.009,57.689],[-4.105,57.579],[-4.263,57.552],[-4.208,57.538],[-4.249,57.497],[-4.035,57.557],[-4.084,57.586],[-3.755,57.626],[-3.681,57.508],[-3.718,57.405],[-3.498,57.457],[-3.398,57.421],[-3.391,57.37],[-3.487,57.305],[-3.445,57.286],[-3.437,57.189],[-3.737,57.077],[-3.796,56.93],[-3.941,56.947],[-3.976,56.895],[-4.178,56.907],[-4.437,56.778],[-4.514,56.804],[-4.578,56.755],[-4.586,56.692],[-4.709,56.641],[-4.924,56.659],[-5.075,56.607],[-5.305,56.64]],
  HEB: [[-6.973,57.733],[-7.125,57.837],[-7.079,57.813],[-6.914,57.868],[-6.963,57.895],[-6.832,57.902],[-6.866,57.921],[-6.839,57.936],[-7.113,57.99],[-6.935,58.052],[-7.058,58.039],[-7.024,58.08],[-7.076,58.062],[-7.113,58.1],[-7.113,58.182],[-7.017,58.189],[-7.058,58.213],[-7.031,58.245],[-6.907,58.217],[-6.937,58.211],[-6.86,58.107],[-6.869,58.189],[-6.709,58.189],[-6.819,58.285],[-6.267,58.512],[-6.205,58.481],[-6.167,58.42],[-6.215,58.368],[-6.167,58.347],[-6.366,58.237],[-6.271,58.216],[-6.151,58.258],[-6.16,58.217],[-6.234,58.184],[-6.4,58.21],[-6.373,58.141],[-6.619,58.086],[-6.407,58.107],[-6.366,58.059],[-6.4,58.045],[-6.352,58.039],[-6.424,58.004],[-6.545,58.018],[-6.455,57.97],[-6.56,57.915],[-6.63,57.957],[-6.619,57.915],[-6.709,58.004],[-6.592,58.059],[-6.688,58.059],[-6.764,58.004],[-6.661,57.88],[-6.787,57.899],[-6.806,57.88],[-6.742,57.831],[-6.853,57.833],[-6.873,57.778],[-6.973,57.733]],
  ORK: [[-2.706,58.947],[-2.824,58.882],[-2.927,58.905],[-2.981,58.96],[-3.203,58.916],[-3.239,58.951],[-3.228,59.039],[-3.289,58.95],[-3.367,59.016],[-3.324,59.127],[-3.183,59.147],[-2.994,59.073],[-3.117,58.998],[-2.933,59.011],[-2.885,58.977],[-2.781,58.99],[-2.838,58.95],[-2.812,58.929],[-2.744,58.969],[-2.706,58.947]],
  ULS: [[-6.673,54.068],[-6.64,54.168],[-6.788,54.203],[-6.882,54.277],[-6.88,54.342],[-7.018,54.413],[-7.192,54.335],[-7.209,54.293],[-7.153,54.224],[-7.249,54.197],[-7.28,54.126],[-7.326,54.155],[-7.327,54.114],[-7.609,54.14],[-7.705,54.2],[-7.856,54.211],[-7.88,54.287],[-8.174,54.462],[-8.002,54.543],[-7.887,54.532],[-7.708,54.604],[-7.846,54.631],[-7.93,54.697],[-7.543,54.742],[-7.543,54.793],[-7.455,54.863],[-7.367,55.036],[-7.247,55.069],[-7.065,55.044],[-6.963,55.195],[-6.755,55.178],[-6.476,55.249],[-6.121,55.218],[-6.047,55.179],[-6.062,55.074],[-5.976,55.053],[-5.986,54.982],[-5.886,54.941],[-5.801,54.821],[-5.716,54.784],[-5.798,54.845],[-5.752,54.857],[-5.69,54.793],[-5.729,54.729],[-5.891,54.672],[-5.927,54.633],[-5.907,54.606],[-5.748,54.68],[-5.575,54.68],[-5.431,54.485],[-5.475,54.359],[-5.516,54.338],[-5.577,54.403],[-5.558,54.512],[-5.702,54.578],[-5.716,54.537],[-5.626,54.516],[-5.67,54.506],[-5.626,54.441],[-5.709,54.352],[-5.58,54.384],[-5.553,54.299],[-5.656,54.23],[-5.862,54.231],[-5.894,54.105],[-6.027,54.04],[-6.355,54.111],[-6.378,54.063],[-6.616,54.037],[-6.673,54.068]],
};

function P(ids) {
  return ids.map((id) => {
    const r = UK_PIECES[id];
    if (!r) throw new Error(`uk pack: missing piece ${id}`);
    return r;
  });
}

function keyframes(id, steps) {
  const years = new Set();
  steps.forEach(([y], i) => {
    years.add(y);
    if (i > 0 && y - 1 > steps[i - 1][0]) years.add(y - 1);
  });
  return [...years].sort((x, y) => x - y).map((y) => {
    let s = steps[0];
    for (const st of steps) if (st[0] <= y) s = st;
    const regions = Object.entries(s[2]).map(([rid, [name, pieceIds]]) => {
      const ps = P(pieceIds);
      const ring = ps.length === 1 ? ensureClockwise(ps[0]) : ensureClockwise(mergeRings(`${id} ${y} ${rid}`, ...ps));
      return { id: rid, name, ring };
    });
    if (!regions.length) throw new Error(`uk pack: ${id} ${y} has no region`);
    return { year: y, label: s[1], approximation: 'simplified', confidence: s[3] || undefined, regions };
  }).map((o) => (o.confidence ? o : (({ confidence, ...rest }) => rest)(o)));
}

export const UK_STEPS = {};
function build(meta, steps) {
  UK_STEPS[meta.id] = steps;
  return { edgeGrace: 1, keyYears: steps.map(([y]) => y), type: 'state', ...meta, overlays: keyframes(meta.id, steps) };
}

const R = (name, pieces) => [name, pieces];
const ZONES = 'Outlines are Natural Earth UK regions grouped into historical realms, drawn only inside the modern UK — not surveyed borders.';
const APR = (why) => conf('approximate', `${why} ${ZONES}`);
const CONJ = (why) => conf('conjectural', `${why} ${ZONES}`);

const ENG_LOW = ['LON', 'SE', 'EA'];
const ENG_60 = ['LON', 'SE', 'EA', 'SW', 'EM', 'WM'];
const ROMAN_WALL = ['LON', 'SE', 'EA', 'SW', 'COR', 'EM', 'WM', 'WN', 'WS', 'YH', 'NE', 'NW'];
const ROMAN_ANTONINE = [...ROMAN_WALL, 'SCO_LO', 'SCO_SW'];
const HEPT_550 = ['LON', 'SE', 'EA', 'EM', 'WM', 'YH', 'NE', 'NW'];
const HEPT_638 = [...HEPT_550, 'SCO_LO'];
const HEPT_710 = ['LON', 'SE', 'SW', 'EA', 'EM', 'WM', 'YH', 'NE', 'NW', 'SCO_LO'];
const HEPT_866 = ['LON', 'SE', 'SW', 'WM', 'NE', 'NW', 'SCO_LO'];
const ENG_936 = ['LON', 'SE', 'SW', 'COR', 'EA', 'EM', 'WM', 'YH', 'NE', 'NW', 'SCO_LO'];
const ENG_1018 = ['LON', 'SE', 'SW', 'COR', 'EA', 'EM', 'WM', 'YH', 'NE', 'NW'];
const ENG_1093 = [...ENG_1018, 'WS'];
const ENG_1283 = [...ENG_1093, 'WN'];
const SCO_ALBA = ['SCO_NE', 'SCO_HI', 'SCO_AR'];
const SCO_1018 = [...SCO_ALBA, 'SCO_LO', 'SCO_SW'];
const GB_MAINLAND = [...ENG_1283, ...SCO_1018];

// ---- 1. Roman Britain (43–409) ------------------------------------------------------------------
const romanBritain = build({
  id: 'roman-britain',
  name: 'Roman Britain (Britannia)',
  color: '#b91c1c',
  description: 'Imperial Roman province established by Emperor Claudius in 43 CE, advancing through Wales and northern England under Agricola, anchored by Hadrian’s Wall (122) and briefly the Antonine Wall (142–162), and ending with the Roman withdrawal around 410.',
  timelineItemIds: ['roman-britain', 'uk-hadrians-wall', 'uk-boudica'],
  confidence: APR('Provincial frontiers along Hadrian’s Wall and the Antonine Wall are well attested archaeologically and epigraphically.'),
  sources: [W('Roman Britain'), W('Hadrian’s Wall'), W('Antonine Wall'), OXFORD, NE],
}, [
  [43, 'Claudian conquest of lowland Britain', { britannia: R('Britannia', ENG_LOW) }, APR('Initial Roman bridgehead across south-eastern Britain and Camulodunum.')],
  [60, 'Boudican revolt & lowland province', { britannia: R('Britannia', ENG_60) }, APR('Roman provincial control across southern and midland Britain up to the Fosse Way.')],
  [84, 'Agricola’s conquest of Wales & the north', { britannia: R('Britannia', ROMAN_WALL) }, APR('Roman forts established across Wales and northern England.')],
  [122, 'Hadrian’s Wall frontier', { britannia: R('Britannia', ROMAN_WALL) }, APR('Stone and turf frontier wall built from Wallsend to Bowness-on-Solway.')],
  [142, 'Antonine Wall advance', { britannia: R('Britannia', ROMAN_ANTONINE) }, APR('Temporary Roman advance to the Forth–Clyde isthmus under Antoninus Pius.')],
  [163, 'Return to Hadrian’s Wall', { britannia: R('Britannia', ROMAN_WALL) }, APR('Garrisons withdrawn south to Hadrian’s Wall.')],
  [300, 'Diocletian’s Diocese of Britain', { britannia: R('Britannia', ROMAN_WALL) }, APR('Four late-Roman provinces governed from Londinium and Eboracum.')],
  [409, 'End of Roman rule in Britain', { britannia: R('Britannia', ROMAN_WALL) }, APR('Final year of Roman imperial administration before the Rescript of Honorius (410).')],
]);

// ---- 2. Pictland / Kingdom of Fortriu (300–842) -------------------------------------------------
const pictland = build({
  id: 'pictland',
  name: 'Pictland (Fortriu)',
  color: '#115e79',
  description: 'Confederation of Pictish kingdoms across northern and eastern Scotland north of the Firth of Forth, centred on Fortriu (Moray and Strathearn). King Bridei mac Bili halted Northumbrian expansion at Dun Nechtain (685) before union with Dál Riata under Kenneth MacAlpin (843).',
  timelineItemIds: ['uk-pictland-alba'],
  confidence: CONJ('Pictish symbol stones and annals locate Fortriu and eastern Pictland securely, though internal Highland frontiers are approximate.'),
  sources: [W('Picts'), W('Fortriu'), W('Battle of Dun Nechtain'), NE],
}, [
  [300, 'Late-Roman Pictish confederation', { pictland: R('Pictland', ['SCO_NE', 'SCO_HI']) }, CONJ('Northern Caledonian and Pictish realms beyond Hadrian’s Wall.')],
  [565, 'Kingdom of Bridei mac Maelchon', { pictland: R('Pictland', ['SCO_NE', 'SCO_HI']) }, CONJ('St Columba’s mission to the northern Picts around Inverness.')],
  [685, 'Victory at Dun Nechtain', { pictland: R('Pictland', ['SCO_NE', 'SCO_HI']) }, APR('Bridei mac Bili defeats Ecgfrith of Northumbria, securing Pictish independence.')],
  [842, 'Eve of union with Dál Riata', { pictland: R('Pictland', ['SCO_NE', 'SCO_HI']) }, APR('Final year before Kenneth MacAlpin’s joint kingship of Picts and Scots (Alba).')],
]);

// ---- 3. Kingdom of Dál Riata (500–842) ----------------------------------------------------------
const dalRiata = build({
  id: 'dal-riata',
  name: 'Kingdom of Dál Riata',
  color: '#0284c7',
  description: 'Gaelic maritime kingdom spanning Argyll and the Hebrides, ruled from the hilltop fortress of Dunadd and home to St Columba’s monastery on Iona (563). Its king Kenneth MacAlpin united Dál Riata with Pictland around 843 to form the Kingdom of Alba.',
  timelineItemIds: ['uk-pictland-alba'],
  confidence: CONJ('Dunadd, Iona and Argyll kindreds are well attested in early medieval annals; island bounds are approximate.'),
  sources: [W('Dál Riata'), W('Iona Abbey'), W('Dunadd'), NE],
}, [
  [500, 'Early Gaelic Dál Riata in Argyll', { argyll: R('Argyll', ['SCO_AR']), hebrides: R('Hebrides', ['HEB']) }, CONJ('Gaelic settlement centred on Dunadd in Argyll and the western seaways.')],
  [563, 'Columba’s abbey at Iona', { argyll: R('Argyll', ['SCO_AR']), hebrides: R('Hebrides', ['HEB']) }, APR('Monastic centre of Insular Christianity founded on Iona.')],
  [736, 'Peak of Dál Riata & Pictish wars', { argyll: R('Argyll', ['SCO_AR']), hebrides: R('Hebrides', ['HEB']) }, APR('Rivalry between Óengus mac Fergusa and the Gaelic kindreds of Argyll.')],
  [842, 'Eve of the Kingdom of Alba', { argyll: R('Argyll', ['SCO_AR']), hebrides: R('Hebrides', ['HEB']) }, APR('Final year before union with Pictland under Kenneth MacAlpin.')],
]);

// ---- 4. Kingdom of Strathclyde (450–1017) -------------------------------------------------------
const strathclyde = build({
  id: 'strathclyde',
  name: 'Kingdom of Strathclyde',
  color: '#4f46e5',
  description: 'Brittonic kingdom of the Old North (Hen Ogledd) anchored on the basalt crag of Dumbarton Rock (Alt Clut) and later Govan. After surviving the 870 Viking sack of Dumbarton, Strathclyde was absorbed by the Kingdom of Scotland following the Battle of Carham (1018).',
  timelineItemIds: ['uk-pictland-alba'],
  confidence: CONJ('Alt Clut and Govan are archaeologically secure; southern Galloway boundaries fluctuated.'),
  sources: [W('Kingdom of Strathclyde'), W('Dumbarton Castle'), NE],
}, [
  [450, 'Post-Roman Kingdom of Alt Clut', { strathclyde: R('Strathclyde', ['SCO_SW']) }, CONJ('Brittonic successor kingdom along the Firth of Clyde.')],
  [650, 'Hen Ogledd & Northumbrian frontier', { strathclyde: R('Strathclyde', ['SCO_SW']) }, CONJ('Strathclyde holds the Clyde basin as neighbouring Brittonic realms fall.')],
  [870, 'Sack of Dumbarton & move to Govan', { strathclyde: R('Strathclyde', ['SCO_SW']) }, APR('Olaf the White and Ivar sack Dumbarton Rock; royal centre shifts to Govan.')],
  [1017, 'Eve of absorption into Scotland', { strathclyde: R('Strathclyde', ['SCO_SW']) }, APR('Final year before Owen the Bald fights alongside Malcolm II at Carham (1018).')],
]);

// ---- 5. Dumnonia & Cornwall (410–935) -----------------------------------------------------------
const dumnonia = build({
  id: 'dumnonia',
  name: 'Dumnonia & Cornwall',
  color: '#0d9488',
  description: 'Sub-Roman Brittonic kingdom of south-west Britain (Devon, Cornwall and parts of Somerset) that maintained tin trade with the Mediterranean after Rome’s departure. Gradually compressed westward by Wessex until King Æthelstan fixed the Cornish border at the River Tamar in 936.',
  timelineItemIds: ['anglo-saxon'],
  confidence: CONJ('Early Dumnonian borders with Wessex shifted gradually across Somerset and Devon; the 936 Tamar frontier is documented.'),
  sources: [W('Dumnonia'), W('Cornwall'), OXFORD, NE],
}, [
  [410, 'Sub-Roman Kingdom of Dumnonia', { dumnonia: R('Dumnonia', ['SW', 'COR']) }, CONJ('Brittonic southwest Britain following the end of Roman administration.')],
  [600, 'Tintagel & Atlantic trade', { dumnonia: R('Dumnonia', ['SW', 'COR']) }, CONJ('Imported Mediterranean pottery at Tintagel attests to active maritime links.')],
  [709, 'Eve of Wessex advance into Devon', { dumnonia: R('Dumnonia', ['SW', 'COR']) }, CONJ('King Geraint of Dumnonia resists King Ine of Wessex.')],
  [710, 'Cornwall (Kernow) west of Devon', { dumnonia: R('Cornwall', ['COR']) }, APR('Brittonic rump kingdom west of the Tamar as Wessex absorbs Devon.')],
  [838, 'Battle of Hingston Down', { dumnonia: R('Cornwall', ['COR']) }, APR('Egbert of Wessex defeats a combined Cornish and Viking force.')],
  [935, 'Eve of Æthelstan’s Tamar settlement', { dumnonia: R('Cornwall', ['COR']) }, APR('Final year before Æthelstan fixes the Cornish boundary at the River Tamar (936).')],
]);

// ---- 6. Welsh Kingdoms: Gwynedd, Powys & Deheubarth (450–1282) ----------------------------------
const welshKingdoms = build({
  id: 'welsh-kingdoms',
  name: 'Welsh Kingdoms (Gwynedd & Deheubarth)',
  color: '#15803d',
  description: 'Independent Brittonic kingdoms of Wales — chiefly Gwynedd in the north, Powys in the east, and Deheubarth in the south — unified briefly under Hywel Dda and Gruffydd ap Llywelyn (1055). After Norman Marcher lords seized South Wales from 1093, Gwynedd remained independent under Llywelyn the Great and Llywelyn ap Gruffudd until Edward I’s conquest in 1282.',
  timelineItemIds: ['uk-welsh-princes', 'norman-plantagenet'],
  confidence: APR('Offa’s Dyke, the Norman Marcher advance in South Wales, and the 1267 Treaty of Montgomery / 1282 conquest are well documented.'),
  sources: [W('Kingdom of Gwynedd'), W('Deheubarth'), W('Conquest of Wales by Edward I'), OXFORD, NE],
}, [
  [450, 'Post-Roman Welsh kingdoms', { wales: R('Wales', ['WN', 'WS']) }, CONJ('Emergence of Gwynedd, Powys, Dyfed and Morgannwg.')],
  [650, 'Cadwallon & early medieval Wales', { wales: R('Wales', ['WN', 'WS']) }, CONJ('Welsh kingdoms west of the Mercian frontier.')],
  [850, 'Rhodri Mawr & Offa’s Dyke frontier', { wales: R('Wales', ['WN', 'WS']) }, APR('Rhodri Mawr unites Gwynedd, Powys and Seisyllwg.')],
  [1055, 'Gruffydd ap Llywelyn unites Wales', { wales: R('Wales', ['WN', 'WS']) }, APR('Brief unification of all Welsh realms under Gruffydd ap Llywelyn.')],
  [1092, 'Eve of the Norman Marcher advance', { wales: R('Wales', ['WN', 'WS']) }, APR('Final year before Norman lords seize Glamorgan, Brecon and Pembroke.')],
  [1093, 'Gwynedd & native North Wales', { gwynedd: R('Gwynedd', ['WN']) }, APR('Native Welsh rule endures in Gwynedd and north-central Wales as Marcher lords take the south.')],
  [1216, 'Llywelyn the Great (Aberdyfi)', { gwynedd: R('Principality of Gwynedd', ['WN']) }, APR('Llywelyn Fawr establishes supremacy over native Welsh princes.')],
  [1267, 'Treaty of Montgomery', { gwynedd: R('Principality of Wales', ['WN']) }, APR('Henry III formally recognises Llywelyn ap Gruffudd as Prince of Wales.')],
  [1282, 'Death of Llywelyn ap Gruffudd', { gwynedd: R('Principality of Wales', ['WN']) }, APR('Final year of independent Gwynedd before Edward I’s Statute of Rhuddlan (1284).')],
]);

// ---- 7. Anglo-Saxon Kingdoms / Heptarchy (550–927, replaces schematic by ID) --------------------
const angloSaxon = build({
  id: 'anglo-saxon-kingdoms',
  name: 'Anglo-Saxon kingdoms',
  nameAt: [[550, 'Anglo-Saxon kingdoms (Heptarchy)'], [927, 'Kingdom of the English']],
  color: '#d97706',
  description: 'The Anglo-Saxon kingdoms of early medieval England — Northumbria, Mercia, Wessex, East Anglia, Kent, Essex and Sussex — converted to Christianity from 597, resisted the Great Heathen Army under Alfred the Great (878), and were united into a single Kingdom of the English when Æthelstan took York in 927.',
  timelineItemIds: ['anglo-saxon', 'anglo-saxon-kingdoms', 'uk-alfred-danelaw'],
  confidence: APR('Bede, the Anglo-Saxon Chronicle and charters anchor the Heptarchy, the 878 Danelaw partition, and Æthelstan’s 927 unification.'),
  sources: [W('Heptarchy'), W('Anglo-Saxon England'), W('Æthelstan'), OXFORD, NE],
}, [
  [550, 'Early Anglo-Saxon kingdoms', { england: R('Anglo-Saxon kingdoms', HEPT_550) }, CONJ('Consolidation of Kent, Sussex, Wessex, East Anglia, Mercia and Northumbria.')],
  [638, 'Northumbrian Golden Age & Lothian', { england: R('Anglo-Saxon kingdoms', HEPT_638) }, APR('Oswald of Northumbria extends Anglian rule to Din Eidyn (Edinburgh).')],
  [710, 'Mercian supremacy & Wessex expansion', { england: R('Anglo-Saxon kingdoms', HEPT_710) }, APR('Wessex absorbs Devon/Somerset; Mercia dominates midland England under Æthelbald and Offa.')],
  [800, 'Heptarchy on the eve of Viking raids', { england: R('Anglo-Saxon kingdoms', HEPT_710) }, APR('Offa’s Mercia, Wessex and Northumbria shortly after Lindisfarne (793).')],
  [865, 'Eve of the Great Heathen Army', { england: R('Anglo-Saxon kingdoms', HEPT_710) }, APR('Final year before the Viking Great Heathen Army lands in East Anglia.')],
  [866, 'Wessex, western Mercia & Bernicia', { england: R('Wessex & western Mercia', HEPT_866) }, APR('Viking armies seize York, East Anglia and eastern Mercia.')],
  [878, 'Alfred the Great & Treaty of Wedmore', { england: R('Wessex & Mercia', HEPT_866) }, APR('Alfred defeats Guthrum at Edington, securing Wessex and English Mercia.')],
  [917, 'Eve of the reconquest of the Danelaw', { england: R('Wessex & Mercia', HEPT_866) }, APR('Edward the Elder and Æthelflæd prepare the campaigns into East Anglia and the Five Boroughs.')],
  [918, 'Reconquest of East Anglia & Five Boroughs', { england: R('Wessex & Mercia', ['LON', 'SE', 'SW', 'EA', 'EM', 'WM', 'NE', 'NW', 'SCO_LO']) }, APR('English crown recovers East Anglia and the East Midlands from the Danes.')],
  [926, 'Eve of Æthelstan’s annexation of York', { england: R('Kingdom of the Anglo-Saxons', ['LON', 'SE', 'SW', 'EA', 'EM', 'WM', 'NE', 'NW', 'SCO_LO']) }, APR('Final year before York falls to Æthelstan.')],
  [927, 'Æthelstan unites England at York', { england: R('Kingdom of the English', HEPT_710) }, APR('Æthelstan takes York and receives submission of neighbouring British kings at Eamont Bridge.')],
]);

// ---- 8. Danelaw & Viking Kingdom of Jórvík (866–926) --------------------------------------------
const danelaw = build({
  id: 'danelaw-jorvik',
  name: 'Danelaw & Kingdom of Jórvík',
  color: '#0369a1',
  description: 'Norse-ruled northern and eastern England carved out by the Great Heathen Army from 866, comprising the Viking Kingdom of Jórvík (York), East Anglia under Guthrum, and the Five Boroughs of the East Midlands. Reconquered by Wessex and Mercia between 917 and Æthelstan’s capture of York in 927.',
  timelineItemIds: ['anglo-saxon', 'uk-alfred-danelaw', 'viking-age'],
  confidence: APR('The Treaty of Alfred and Guthrum, Anglo-Saxon Chronicle entries, and Jórvík coinage define the Danelaw extent.'),
  sources: [W('Danelaw'), W('Kingdom of Jórvík'), OXFORD, NE],
}, [
  [866, 'Great Heathen Army takes York', { danelaw: R('Danelaw & Jórvík', ['YH', 'EM', 'EA']) }, APR('Ivar the Boneless and Halfdan capture York and overrun East Anglia and eastern Mercia.')],
  [878, 'Treaty of Wedmore & Five Boroughs', { danelaw: R('Danelaw & Jórvík', ['YH', 'EM', 'EA']) }, APR('Formal partition between Alfred’s Wessex and Guthrum’s Danelaw.')],
  [917, 'Eve of Edward & Æthelflæd’s reconquest', { danelaw: R('Danelaw & Jórvík', ['YH', 'EM', 'EA']) }, APR('Final year of Danish rule over East Anglia and the Five Boroughs.')],
  [918, 'Viking Kingdom of Jórvík', { jorvik: R('Kingdom of Jórvík', ['YH']) }, APR('Norse rule reduced to the Kingdom of Jórvík (Yorkshire) under Ragnall and Sihtric.')],
  [926, 'Eve of Æthelstan’s conquest of York', { jorvik: R('Kingdom of Jórvík', ['YH']) }, APR('Final year before Æthelstan annexes York in 927.')],
]);

// ---- 9. Earldom of Orkney & Kingdom of the Isles (875–1468) -------------------------------------
const norseIsles = build({
  id: 'norse-isles',
  name: 'Earldom of Orkney & Kingdom of the Isles',
  color: '#0f766e',
  description: 'Norse and Norse-Gaelic maritime lordships of the Northern Isles (Orkney and Shetland) and the Hebrides (Suðreyjar) under Norwegian suzerainty. Scotland acquired the Hebrides via the Treaty of Perth (1266) and Orkney and Shetland when Christian I pledged them as Margaret of Denmark’s dowry in 1468–69.',
  timelineItemIds: ['uk-scotland-wars'],
  confidence: APR('The 1098 Magnus Barefoot treaty, 1266 Treaty of Perth, and 1468–69 dowry pledge are precisely dated.'),
  sources: [W('Earldom of Orkney'), W('Kingdom of the Isles'), W('Treaty of Perth'), NE],
}, [
  [875, 'Norse settlement of Orkney & Hebrides', { orkney: R('Orkney & Shetland', ['ORK']), hebrides: R('Kingdom of the Isles', ['HEB']) }, CONJ('Establishment of the Earldom of Orkney and Norse-Gaelic Hebrides.')],
  [1098, 'Norwegian suzerainty (Magnus Barefoot)', { orkney: R('Orkney & Shetland', ['ORK']), hebrides: R('Kingdom of the Isles', ['HEB']) }, APR('King Edgar of Scotland formally concedes the Western Isles to Norway.')],
  [1265, 'Eve of the Treaty of Perth', { orkney: R('Orkney & Shetland', ['ORK']), hebrides: R('Kingdom of the Isles', ['HEB']) }, APR('After the Battle of Largs (1263), Norway prepares to cede the Hebrides.')],
  [1266, 'Earldom of Orkney & Shetland', { orkney: R('Orkney & Shetland', ['ORK']) }, APR('Treaty of Perth transfers the Hebrides to Scotland; Orkney and Shetland remain Norwegian.')],
  [1314, 'Earldom of Orkney & Shetland', { orkney: R('Orkney & Shetland', ['ORK']) }, APR('Orkney and Shetland remain a Norwegian earldom during the Scottish Wars of Independence.')],
  [1380, 'Sinclair Earls under Kalmar crown', { orkney: R('Orkney & Shetland', ['ORK']) }, APR('Henry Sinclair holds Orkney under Norwegian-Danish suzerainty.')],
  [1468, 'Eve of transfer to Scotland', { orkney: R('Orkney & Shetland', ['ORK']) }, APR('Christian I pledges Orkney (1468) and Shetland (1469) to James III of Scotland.')],
]);

// ---- 10. Gaelic Ulster: Ulaid & Tír Eoghain (450–1607) ------------------------------------------
const gaelicUlster = build({
  id: 'gaelic-ulster',
  name: 'Gaelic Ulster (Ulaid & Tír Eoghain)',
  color: '#059669',
  description: 'Independent Gaelic lordships of northern Ireland — the over-kingdom of Ulaid and the Cenél nEógain / O’Neill kingship of Tír Eoghain centred on Tullaghoge and Armagh — which resisted English crown control through the Nine Years’ War (1594–1603) until the Flight of the Earls in 1607 opened the way for the Plantation of Ulster.',
  timelineItemIds: ['uk-ulster-ireland', 'wars-of-roses-tudor'],
  confidence: APR('Drawn only inside modern Northern Ireland; Gaelic lordship dominance up to 1607 is thoroughly documented.'),
  sources: [W('Ulaid'), W('Tír Eoghain'), W('Flight of the Earls'), OXFORD, NE],
}, [
  [450, 'Early Gaelic Ulaid & Armagh', { ulster: R('Gaelic Ulster', ['ULS']) }, CONJ('Kingdom of Ulaid and St Patrick’s ecclesiastical centre at Armagh.')],
  [800, 'Cenél nEógain ascendancy', { ulster: R('Gaelic Ulster', ['ULS']) }, APR('Rise of the northern Uí Néill across central Ulster.')],
  [1177, 'Earldom of Ulster & Gaelic interior', { ulster: R('Ulster', ['ULS']) }, APR('John de Courcy’s coastal Anglo-Norman footholds alongside enduring Gaelic Tír Eoghain.')],
  [1315, 'Gaelic resurgence & O’Neill kingship', { ulster: R('Tír Eoghain & Ulster', ['ULS']) }, APR('Collapse of the Anglo-Norman earldom restores Gaelic O’Neill hegemony.')],
  [1594, 'Hugh O’Neill & the Nine Years’ War', { ulster: R('Tír Eoghain & Ulster', ['ULS']) }, APR('Gaelic Ulster confederacy fights Tudor expansion until the Treaty of Mellifont (1603).')],
  [1607, 'Flight of the Earls', { ulster: R('Tír Eoghain & Ulster', ['ULS']) }, APR('Departure of Hugh O’Neill and Rory O’Donnell ends independent Gaelic Ulster.')],
]);

// ---- 11. Kingdom of Scotland / Alba (843–1706) --------------------------------------------------
const scotland = build({
  id: 'kingdom-of-scotland',
  name: 'Kingdom of Scotland',
  nameAt: [[843, 'Kingdom of Alba'], [1018, 'Kingdom of Scotland']],
  color: '#1d4ed8',
  description: 'Forged around 843 when Kenneth MacAlpin united Pictland and Dál Riata into the Kingdom of Alba, Scotland expanded to the Tweed and Solway after Carham (1018), won independence under Robert the Bruce at Bannockburn (1314), acquired the Hebrides (1266) and Orkney/Shetland (1468–69), entered the Union of the Crowns (1603), and united with England in the Acts of Union of 1707.',
  timelineItemIds: ['uk-pictland-alba', 'uk-scotland-wars', 'uk-acts-of-union-1707'],
  confidence: APR('Scottish medieval borders along the Tweed/Solway and the 1266/1469 island acquisitions are well attested.'),
  sources: [W('Kingdom of Scotland'), W('Battle of Bannockburn'), W('Acts of Union 1707'), OXFORD, EURATLAS, NE],
}, [
  [843, 'Kenneth MacAlpin unites Alba', { scotland: R('Kingdom of Alba', SCO_ALBA) }, APR('Union of Pictland and Dál Riata north of the Forth–Clyde line.')],
  [1017, 'Eve of the Battle of Carham', { scotland: R('Kingdom of Alba', SCO_ALBA) }, APR('Final year before Malcolm II secures Lothian and Strathclyde.')],
  [1018, 'Carham: Lothian & Strathclyde added', { scotland: R('Kingdom of Scotland', SCO_1018) }, APR('Scottish frontier reaches the River Tweed and Solway Firth.')],
  [1153, 'David I’s royal burghs & charters', { scotland: R('Kingdom of Scotland', SCO_1018) }, APR('Consolidation of medieval Scottish monarchy, monasteries and burghs.')],
  [1265, 'Eve of the Treaty of Perth', { scotland: R('Kingdom of Scotland', SCO_1018) }, APR('Final year before Norway cedes the Hebrides.')],
  [1266, 'Treaty of Perth adds the Hebrides', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']) }, APR('Alexander III incorporates the Western Isles into Scotland.')],
  [1314, 'Bannockburn & Declaration of Arbroath', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']) }, APR('Robert the Bruce secures Scottish independence during the Wars of Independence.')],
  [1468, 'Eve of Orkney & Shetland dowry pledge', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']) }, APR('Final year before the Northern Isles pass to the Scottish crown.')],
  [1469, 'Orkney & Shetland annexed', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Scotland reaches its full modern territorial extent.')],
  [1603, 'Union of the Crowns under James VI & I', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Personal union with England while Scotland retains its own parliament and law.')],
  [1706, 'Eve of the Acts of Union', { scotland: R('Kingdom of Scotland', SCO_1018), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Final year of the separate Kingdom of Scotland before Great Britain (1707).')],
]);

// ---- 12. Kingdom of England → Great Britain → United Kingdom (928–1813) -------------------------
const englandUK = build({
  id: 'kingdom-of-england',
  name: 'Kingdom of England',
  nameAt: [
    [928, 'Kingdom of England'],
    [1649, 'Commonwealth of England'],
    [1660, 'Kingdom of England'],
    [1707, 'Kingdom of Great Britain'],
    [1801, 'United Kingdom of Great Britain and Ireland'],
  ],
  color: '#c81e2b',
  description: 'Unified Kingdom of England from Æthelstan’s reign through the Norman Conquest (1066), Magna Carta (1215), Edward I’s conquest of Wales (1282–83), the Tudor Reformation, the English Civil War and Glorious Revolution (1688), the Acts of Union creating the Kingdom of Great Britain (1707), and the 1801 union with Ireland. Drawn only inside modern UK territory through 1813.',
  timelineItemIds: ['norman-plantagenet', 'wars-of-roses-tudor', 'stuart-commonwealth', 'georgian-era', 'uk-norman-conquest', 'uk-magna-carta', 'uk-acts-of-union-1707', 'uk-industrial-revolution'],
  confidence: APR('English, Welsh, Ulster, and British union borders from 928 through 1813 are thoroughly attested in charters, statutes and treaties.'),
  sources: [W('Kingdom of England'), W('Kingdom of Great Britain'), W('Acts of Union 1800'), OXFORD, EURATLAS, NE],
}, [
  [928, 'Unified Kingdom of England', { england: R('Kingdom of England', HEPT_710) }, APR('Æthelstan rules unified England with Lothian in the north.')],
  [935, 'Eve of Cornwall border settlement', { england: R('Kingdom of England', HEPT_710) }, APR('Final year before Cornwall is fixed within the English realm.')],
  [936, 'Cornwall incorporated at the Tamar', { england: R('Kingdom of England', ENG_936) }, APR('Æthelstan fixes the Cornish boundary at the River Tamar.')],
  [1017, 'Cnut’s England & eve of Carham', { england: R('Kingdom of England', ENG_936) }, APR('Final year of English hold over Lothian before Carham (1018).')],
  [1018, 'Tweed frontier established', { england: R('Kingdom of England', ENG_1018) }, APR('Anglo-Scottish frontier settles along the Tweed and Solway.')],
  [1066, 'Norman Conquest & Domesday realm', { england: R('Kingdom of England', ENG_1018) }, APR('William the Conqueror establishes Norman monarchy across England.')],
  [1092, 'Eve of Marcher advance in South Wales', { england: R('Kingdom of England', ENG_1018) }, APR('Final year before Norman barons carve out South Wales lordships.')],
  [1093, 'England & the Welsh Marches', { england: R('England & Welsh Marches', ENG_1093) }, APR('Norman Marcher lordships control Glamorgan, Pembroke and Gwent.')],
  [1215, 'Magna Carta & Angevin England', { england: R('Kingdom of England', ENG_1093) }, APR('King John seals Magna Carta at Runnymede.')],
  [1282, 'Eve of Edward I’s conquest of Gwynedd', { england: R('Kingdom of England', ENG_1093) }, APR('Final year before Gwynedd is annexed to the English crown.')],
  [1283, 'England & Wales under Edward I', { england: R('England & Wales', ENG_1283) }, APR('Statute of Rhuddlan (1284) brings all of Wales under crown rule.')],
  [1485, 'Tudor dynasty (Bosworth Field)', { england: R('England & Wales', ENG_1283) }, APR('Henry VII ends the Wars of the Roses.')],
  [1536, 'Laws in Wales Acts & Reformation', { england: R('England & Wales', ENG_1283) }, APR('Henry VIII formally integrates Wales into the English legal system.')],
  [1608, 'Eve of the Plantation of Ulster', { england: R('England & Wales', ENG_1283) }, APR('Crown prepares formal plantation of escheated Ulster counties.')],
  [1609, 'England, Wales & Plantation of Ulster', { england: R('England & Wales', ENG_1283), ulster: R('Ulster (Crown of Ireland)', ['ULS']) }, APR('Plantation of Ulster brings northern Ireland under direct Stuart crown control.')],
  [1649, 'Commonwealth of England', { england: R('Commonwealth', ENG_1283), ulster: R('Ulster', ['ULS']) }, APR('Execution of Charles I and establishment of the English Republic.')],
  [1660, 'Restoration of Charles II', { england: R('England & Wales', ENG_1283), ulster: R('Ulster', ['ULS']) }, APR('Monarchy restored under Charles II.')],
  [1689, 'Glorious Revolution & Bill of Rights', { england: R('England & Wales', ENG_1283), ulster: R('Ulster', ['ULS']) }, APR('Constitutional monarchy established under William III and Mary II.')],
  [1706, 'Eve of the Acts of Union', { england: R('England & Wales', ENG_1283), ulster: R('Ulster', ['ULS']) }, APR('Final year before union with Scotland.')],
  [1707, 'Kingdom of Great Britain', { britain: R('Great Britain', GB_MAINLAND), ulster: R('Ulster', ['ULS']), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Acts of Union unite England and Scotland into the Kingdom of Great Britain.')],
  [1760, 'Georgian Britain & Industrial Revolution', { britain: R('Great Britain', GB_MAINLAND), ulster: R('Ulster', ['ULS']), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Accession of George III and early industrial expansion.')],
  [1800, 'Eve of union with Ireland', { britain: R('Great Britain', GB_MAINLAND), ulster: R('Ulster', ['ULS']), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Final year before the Acts of Union 1800 take effect.')],
  [1801, 'United Kingdom of Great Britain and Ireland', { britain: R('Great Britain', GB_MAINLAND), ulster: R('Northern Ireland', ['ULS']), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('United Kingdom formed on 1 January 1801.')],
  [1813, 'Napoleonic Wars (nations hand-off 1815)', { britain: R('Great Britain', GB_MAINLAND), ulster: R('Northern Ireland', ['ULS']), hebrides: R('Hebrides', ['HEB']), orkney: R('Orkney & Shetland', ['ORK']) }, APR('Final pre-1815 keyframe before the 1815 nations layer takes over.')],
]);

export const ukPolities = [
  romanBritain,
  pictland,
  dalRiata,
  strathclyde,
  dumnonia,
  welshKingdoms,
  angloSaxon,
  danelaw,
  norseIsles,
  gaelicUlster,
  scotland,
  englandUK,
];

export const ukShapeFixes = {};

const UK_TRIM_RINGS = [
  [[12.69,31.52],[11.82,33.42],[11.52,35.48],[11.05,37.51],[9.22,38.59],[8.11,39.88],[6.72,41.19],[5.06,41.94],[2.96,42.43],[0.87,42.97],[-0.18,44.47],[-2.02,47.84],[-2.13,49.25],[-0.869,50.706],[-0.784,50.68],[-0.73,50.73],[-0.208,50.781],[0.278,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.41,51.11],[1.429,51.303],[1.497,51.373],[1.471,51.428],[0.79,51.415],[0.759,51.477],[0.965,51.559],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.621,52.05],[1.689,52.267],[4.28,52.41],[5.82,52.25],[11.79,50.27],[13.91,49.95],[22.69,47.92],[22.61,47.87],[22.22,47.8],[21.91,47.56],[21.08,46.37],[20.18,46.19],[20.16,46.05],[20.68,45.68],[20.7,45.42],[21.34,45.11],[21.25,45],[21.29,44.76],[22.16,44.42],[22.44,44.63],[22.42,44.38],[22.82,44.07],[22.75,43.9],[22.81,43.81],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.46,45.4],[30.18,44.4],[31.31,42.73],[32.25,40.84],[32.78,38.96],[32.66,37.07],[32.44,35.09],[31.4,33.7],[30.15,32.33],[29.13,31.465],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.528,31.945],[27.246,31.981],[27.095,32.035],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.262,32.246],[25.027,32.244],[24.861,32.182],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.921,29.161],[23.24,28.33],[21.26,28.24],[15.29,28.14],[12.69,31.52]],
  [[13.04,30.91],[11.91,32.99],[11.53,35.24],[11.06,37.5],[9.02,38.63],[7.99,40.22],[6.36,41.63],[4.24,42.2],[1.89,42.63],[-0.44,43.17],[-1.38,45.1],[-2.91,49.37],[-2.702,50.619],[-2.52,50.55],[-2.45,50.478],[-2.408,50.506],[-2.394,50.584],[-1.973,50.548],[-1.882,50.651],[-1.673,50.689],[-1.548,50.67],[-1.27,50.782],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.278,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.497,51.373],[1.471,51.428],[0.79,51.415],[0.759,51.477],[0.965,51.559],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.628,52.057],[1.678,52.25],[1.82,52.477],[1.736,52.762],[1.285,52.978],[0.69,53.036],[0.46,52.976],[0.363,52.828],[0.127,52.911],[0.385,53.083],[0.404,53.204],[0.261,53.44],[0.7,53.8],[2.63,54.08],[6.69,53.47],[8.71,52.91],[15.21,50.12],[17.54,49.63],[24.07,48.05],[23.47,48.08],[23.12,48.19],[22.61,47.87],[22.22,47.8],[21.91,47.56],[21.08,46.37],[20.18,46.19],[20.16,46.05],[20.68,45.68],[20.7,45.42],[21.34,45.11],[21.25,45],[21.29,44.76],[22.16,44.42],[22.44,44.63],[22.42,44.38],[22.82,44.07],[22.75,43.9],[22.81,43.81],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.54,45.42],[28.59,45.63],[28.83,45.87],[29.03,45.93],[29.03,46.38],[29.1,46.41],[29.19,46.26],[29.43,46.38],[29.85,46.24],[30.12,46.28],[30.15,46.33],[31.33,45.77],[35.37,43.22],[36.46,41.21],[37.33,39.02],[37.68,36.82],[36.63,32.38],[35.721,31.556],[35.494,32.075],[35.173,32.456],[34.924,32.628],[34.646,32.747],[34.198,32.814],[33.897,32.783],[33.52,32.649],[33.273,32.689],[32.962,32.689],[32.498,32.595],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.396,32.108],[30.221,32.092],[29.731,31.833],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.472,31.962],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.32,32.232],[25.085,32.253],[24.861,32.182],[24.662,32.036],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.921,29.178],[24.921,26.001],[24.83,25.97],[22.55,26.18],[15.68,26.96],[13.04,30.91]],
  [[12.95,31.07],[11.95,32.79],[11.54,35.13],[11.07,37.5],[8.93,38.65],[7.94,40.38],[6.2,41.83],[3.87,42.31],[1.41,42.72],[-1.03,43.26],[-1.92,45.39],[-3.32,50.06],[-3.184,50.608],[-2.868,50.682],[-2.52,50.55],[-2.455,50.478],[-2.41,50.502],[-2.394,50.584],[-1.973,50.548],[-1.882,50.651],[-1.673,50.689],[-1.548,50.67],[-1.27,50.782],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.278,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.497,51.373],[1.471,51.428],[0.79,51.415],[0.759,51.477],[0.965,51.559],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.628,52.057],[1.678,52.25],[1.82,52.477],[1.741,52.754],[1.28,52.979],[0.676,53.035],[0.46,52.976],[0.363,52.828],[0.127,52.911],[0.373,53.06],[0.405,53.199],[0.283,53.424],[0.131,53.518],[0.193,53.586],[0.19,53.639],[-0.081,53.944],[1.01,54.74],[3.19,54.91],[7.78,53.95],[10.01,53.22],[16.75,50.05],[19.18,49.49],[24.87,48.09],[24.87,47.86],[24.59,48.04],[23.47,48.08],[23.12,48.19],[22.61,47.87],[22.21,47.8],[21.91,47.56],[21.39,46.76],[21.23,46.67],[21.19,46.47],[21.01,46.33],[20.74,46.35],[20.62,46.22],[20.65,46.09],[21.02,45.92],[21.46,45.93],[21.67,45.8],[22.39,45.85],[22.52,46.11],[22.85,46.31],[22.79,46.43],[22.9,46.54],[22.82,46.77],[22.86,46.91],[22.62,47.18],[22.78,47.29],[23.84,47.23],[24.12,46.86],[24.12,46.72],[24.27,46.66],[24.54,46.68],[25.07,47],[25.68,46.95],[25.75,46.64],[25.93,46.54],[25.95,46.36],[26.17,46.21],[26.18,46.08],[26.35,46.01],[26.27,45.72],[26,45.6],[25.33,45.51],[25.11,45.67],[24.49,45.65],[24.34,44.86],[24.6,44.66],[24.74,44.32],[24.74,44.18],[24.53,44.02],[24.59,43.69],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.54,45.42],[28.59,45.63],[28.83,45.87],[29.03,45.93],[29.03,46.38],[29.1,46.41],[29.19,46.26],[29.43,46.38],[29.85,46.24],[30.12,46.28],[30.18,46.37],[30.05,46.55],[30.01,46.81],[31.32,46.48],[33.53,45.41],[37.72,42.68],[38.78,40.53],[39.62,38.19],[39.89,35.86],[38.52,31.16],[36.385,29.481],[36.343,29.85],[36.168,30.45],[35.494,32.075],[35.283,32.352],[35.053,32.548],[34.788,32.694],[34.499,32.784],[34.046,32.806],[33.75,32.745],[33.52,32.649],[33.109,32.696],[32.636,32.628],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.396,32.108],[30.221,32.092],[29.731,31.833],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.472,31.962],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.32,32.232],[25.085,32.253],[24.914,32.208],[24.704,32.074],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.921,29.178],[24.921,24.988],[23.13,25.24],[15.86,26.43],[12.95,31.07]],
  [[11.6,35.6],[11.3,37.3],[10,38.4],[7.9,38.9],[7.9,41],[5.5,42.3],[3.18,42.43],[0.7,42.85],[-1.79,43.39],[-3.557,50.275],[-3.442,50.383],[-3.45,50.51],[-3.396,50.576],[-2.868,50.682],[-2.52,50.55],[-2.455,50.478],[-2.41,50.502],[-2.394,50.584],[-1.973,50.548],[-1.882,50.651],[-1.673,50.689],[-1.548,50.67],[-1.27,50.782],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.278,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.497,51.373],[1.471,51.428],[0.79,51.415],[0.759,51.477],[0.965,51.559],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.628,52.057],[1.678,52.25],[1.82,52.477],[1.741,52.754],[1.28,52.979],[0.676,53.035],[0.46,52.976],[0.363,52.828],[0.127,52.911],[0.373,53.06],[0.402,53.209],[0.283,53.424],[0.131,53.518],[0.193,53.586],[0.19,53.639],[-0.142,54.012],[-0.038,54.079],[-0.036,54.142],[-0.338,54.288],[-0.416,54.389],[2,56],[10,54],[18,50],[25.02,48.25],[24.86,48.07],[24.87,47.86],[24.59,48.04],[23.47,48.08],[23.12,48.19],[22.61,47.87],[22.21,47.8],[21.91,47.56],[21.39,46.76],[21.23,46.67],[21.19,46.47],[21.01,46.33],[20.74,46.35],[20.62,46.22],[20.65,46.09],[21.02,45.92],[21.46,45.93],[21.67,45.8],[22.39,45.85],[22.52,46.11],[22.85,46.31],[22.79,46.43],[22.9,46.54],[22.82,46.77],[22.86,46.91],[22.62,47.18],[22.78,47.29],[23.84,47.23],[24.12,46.86],[24.12,46.72],[24.27,46.66],[24.54,46.68],[25.07,47],[25.68,46.95],[25.75,46.64],[25.93,46.54],[25.95,46.36],[26.17,46.21],[26.18,46.08],[26.35,46.01],[26.27,45.72],[26,45.6],[25.33,45.51],[25.11,45.67],[24.49,45.65],[24.34,44.86],[24.6,44.66],[24.74,44.32],[24.74,44.18],[24.53,44.02],[24.59,43.69],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.54,45.42],[28.59,45.63],[28.83,45.87],[29.03,45.93],[29.03,46.38],[29.1,46.41],[29.19,46.26],[29.43,46.38],[29.85,46.24],[30.12,46.28],[30.18,46.37],[30.05,46.55],[30,46.87],[29.48,47.06],[29.37,47.16],[34,46],[40,42],[42,36],[40,30],[35.651,27.101],[35.831,27.427],[35.91,27.706],[35.948,28.03],[36.062,28.309],[36.154,28.687],[36.336,29.102],[36.384,29.4],[36.372,29.702],[36.28,30.105],[36.126,30.569],[35.575,31.928],[35.283,32.352],[35.053,32.548],[34.788,32.694],[34.499,32.784],[34.198,32.814],[33.897,32.783],[33.52,32.649],[33.109,32.696],[32.636,32.628],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.337,32.108],[30.165,32.075],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.472,31.962],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.32,32.232],[25.085,32.253],[24.914,32.208],[24.748,32.108],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.921,29.178],[24.921,24.216],[16,26],[11.4,33.6],[11.6,35.6]],
  [[11.6,35.6],[11.3,37.3],[10,38.4],[7.9,38.9],[7.9,41],[5.5,42.3],[3.18,42.43],[0.7,42.85],[-1.79,43.39],[-3.557,50.275],[-3.442,50.383],[-3.45,50.51],[-3.396,50.576],[-2.868,50.682],[-2.52,50.55],[-2.455,50.478],[-2.41,50.502],[-2.394,50.584],[-1.973,50.548],[-1.882,50.651],[-1.673,50.689],[-1.548,50.67],[-1.27,50.782],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.278,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.497,51.373],[1.471,51.428],[0.79,51.415],[0.759,51.477],[0.965,51.559],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.628,52.057],[1.678,52.25],[1.82,52.477],[1.741,52.754],[1.28,52.979],[0.676,53.035],[0.46,52.976],[0.363,52.828],[0.127,52.911],[0.373,53.06],[0.405,53.199],[0.283,53.424],[0.131,53.518],[0.193,53.586],[0.19,53.639],[-0.091,53.955],[2,55],[10,53],[18,49],[22.56,47.86],[22.21,47.8],[21.91,47.56],[21.39,46.76],[21.23,46.67],[21.19,46.47],[21.01,46.33],[20.74,46.35],[20.62,46.22],[20.65,46.09],[21.02,45.92],[21.46,45.93],[21.67,45.8],[22.39,45.85],[22.52,46.11],[22.85,46.31],[22.79,46.43],[22.9,46.54],[22.82,46.77],[22.86,46.91],[22.62,47.18],[22.78,47.29],[23.84,47.23],[24.12,46.86],[24.12,46.72],[24.27,46.66],[24.54,46.68],[25.07,47],[25.68,46.95],[25.75,46.64],[25.93,46.54],[25.95,46.36],[26.17,46.21],[26.18,46.08],[26.35,46.01],[26.27,45.72],[26,45.6],[25.33,45.51],[25.11,45.67],[24.49,45.65],[24.34,44.86],[24.6,44.66],[24.74,44.32],[24.74,44.18],[24.53,44.02],[24.59,43.69],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.54,45.42],[28.59,45.63],[28.83,45.87],[29.03,45.93],[29.03,46.24],[34,45],[38,40],[40,34],[36,28],[35.942,27.978],[36.062,28.309],[36.154,28.687],[36.289,28.959],[36.367,29.25],[36.386,29.551],[36.343,29.85],[36.126,30.569],[35.575,31.928],[35.283,32.352],[35.053,32.548],[34.788,32.694],[34.499,32.784],[34.198,32.814],[33.897,32.783],[33.52,32.649],[33.109,32.696],[32.636,32.628],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.337,32.108],[30.165,32.075],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.528,31.945],[27.246,31.981],[27.095,32.035],[26.467,32.114],[25.993,32.216],[25.744,32.21],[25.498,32.145],[25.32,32.232],[25.145,32.257],[24.861,32.182],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.921,29.178],[24.921,25.308],[18,26],[11.4,33.6],[11.6,35.6]],
  [[13.882,30.888],[12.65,32.24],[11.56,34.14],[11.36,36.35],[10.16,38.1],[8.24,39.05],[7.72,40.99],[5.77,42.16],[3.48,42.41],[1.19,42.77],[-1.09,43.24],[-2.07,44.95],[-2.32,47.19],[-2.16,49.01],[-1.63,50.67],[-1.543,50.672],[-1.27,50.782],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.273,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.498,51.383],[1.452,51.433],[0.79,51.415],[0.759,51.477],[0.967,51.563],[0.978,51.775],[1.038,51.728],[1.189,51.744],[1.325,51.827],[1.329,51.89],[1.623,52.052],[2.62,52.44],[4.82,52.6],[9.35,51.61],[11.6,51.06],[17.98,48.32],[20.16,47.56],[21.66,47.18],[21.39,46.76],[21.23,46.67],[21.19,46.47],[21.01,46.33],[20.74,46.35],[20.62,46.22],[20.65,46.09],[21.02,45.92],[21.46,45.93],[21.67,45.8],[22.39,45.85],[22.52,46.11],[22.85,46.31],[22.79,46.43],[22.9,46.54],[22.82,46.77],[22.85,46.88],[26.35,46.01],[26.27,45.72],[26,45.6],[25.33,45.51],[25.11,45.67],[24.49,45.65],[24.34,44.86],[24.6,44.66],[24.74,44.32],[24.74,44.18],[24.53,44.02],[24.59,43.69],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.55,45.43],[33.58,43.89],[35.37,42.54],[36.63,40.62],[37.84,38.67],[38.58,36.47],[38.76,34.39],[38.09,32.44],[36.69,30.61],[35.797,29.693],[36.261,30.17],[35.575,31.928],[35.383,32.237],[35.173,32.456],[34.924,32.628],[34.499,32.784],[34.046,32.806],[33.75,32.745],[33.52,32.649],[33.109,32.696],[32.636,32.628],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.396,32.108],[30.221,32.092],[29.731,31.833],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.472,31.962],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.32,32.232],[25.085,32.253],[24.914,32.208],[24.748,32.108],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.915,29.226],[24.921,26.253],[17.4,27.2],[13.882,30.888]],
  [[13.864,30.908],[12.64,32.26],[11.56,34.16],[11.35,36.36],[10.15,38.11],[8.24,39.05],[7.71,41],[5.76,42.16],[3.48,42.41],[1.19,42.77],[-1.08,43.24],[-2.07,44.94],[-2.31,47.18],[-2.13,48.99],[-1.58,50.64],[-1.265,50.779],[-1.083,50.731],[-0.953,50.783],[-0.93,50.729],[-0.793,50.68],[-0.73,50.73],[-0.208,50.781],[0.273,50.697],[0.388,50.773],[0.767,50.881],[0.996,50.871],[1.028,50.905],[1.021,50.963],[1.09,51.019],[1.421,51.119],[1.429,51.303],[1.498,51.383],[1.452,51.433],[0.79,51.415],[0.759,51.477],[0.967,51.563],[0.98,51.743],[1.184,51.743],[1.321,51.824],[1.334,51.88],[2.66,52.39],[4.86,52.55],[9.39,51.57],[11.64,51.02],[18.01,48.29],[20.19,47.53],[21.64,47.17],[21.08,46.37],[20.18,46.19],[20.16,46.05],[20.68,45.68],[20.7,45.42],[21.34,45.11],[21.25,45],[21.29,44.76],[22.16,44.42],[22.44,44.63],[22.42,44.38],[22.82,44.07],[22.75,43.9],[22.81,43.81],[25.48,43.57],[25.77,43.63],[26.33,43.95],[27.03,44.07],[27.45,44.03],[27.99,44.18],[28.21,44.44],[28.11,44.7],[28.28,45.13],[28.19,45.32],[28.52,45.42],[29.18,45.24],[33.59,43.85],[35.37,42.51],[36.63,40.59],[37.83,38.65],[38.57,36.44],[38.74,34.37],[38.06,32.43],[36.66,30.6],[36.169,30.106],[36.255,30.192],[36.168,30.45],[35.494,32.075],[35.283,32.352],[35.053,32.548],[34.788,32.694],[34.499,32.784],[34.046,32.806],[33.75,32.745],[33.52,32.649],[33.109,32.696],[32.636,32.628],[31.962,32.419],[31.717,32.274],[31.524,32.106],[31.286,32.184],[31.087,32.208],[30.881,32.182],[30.539,32.081],[30.396,32.108],[30.221,32.092],[29.731,31.833],[29.143,31.456],[28.582,31.662],[28.259,31.683],[28.014,31.818],[27.728,31.828],[27.472,31.962],[26.467,32.114],[26.05,32.211],[25.789,32.216],[25.498,32.145],[25.32,32.232],[25.085,32.253],[24.914,32.208],[24.748,32.108],[24.652,32.025],[24.734,32.033],[24.982,31.968],[25.033,31.916],[25.024,31.873],[24.918,31.799],[24.822,31.658],[24.655,31.541],[24.599,31.397],[24.61,31.118],[24.728,30.768],[24.674,30.596],[24.546,30.443],[24.439,30.238],[24.438,30.095],[24.554,29.853],[24.614,29.5],[24.804,29.5],[24.915,29.226],[24.921,26.28],[17.38,27.23],[13.864,30.908]],
  [[-7.128,54.181],[-7.126,54.182],[-7.122,54.184],[-7.119,54.188],[-7.115,54.191],[-7.112,54.195],[-7.11,54.199],[-7.108,54.203],[-7.106,54.208],[-7.104,54.212],[-7.104,54.217],[-7.103,54.222],[-7.103,54.226],[-7.104,54.231],[-7.104,54.236],[-7.105,54.238],[-7.065,54.337],[-7.019,54.358],[-6.931,54.312],[-6.932,54.279],[-6.932,54.274],[-6.931,54.269],[-6.93,54.265],[-6.929,54.26],[-6.927,54.256],[-6.925,54.252],[-6.923,54.248],[-6.92,54.244],[-6.916,54.241],[-6.913,54.238],[-6.819,54.164],[-6.814,54.161],[-6.81,54.158],[-6.805,54.156],[-6.8,54.154],[-6.683,54.127],[-6.665,54.028],[-6.664,54.023],[-6.662,54.018],[-6.66,54.014],[-6.658,54.01],[-6.655,54.006],[-6.652,54.002],[-6.648,53.998],[-6.644,53.995],[-6.64,53.993],[-6.635,53.991],[-6.63,53.989],[-6.625,53.988],[-6.621,53.987],[-6.616,53.987],[-6.611,53.987],[-6.373,54.013],[-6.368,54.014],[-6.363,54.015],[-6.358,54.017],[-6.353,54.019],[-6.349,54.022],[-6.345,54.025],[-6.341,54.029],[-6.338,54.033],[-6.335,54.037],[-6.333,54.041],[-6.327,54.054],[-6.038,53.991],[-6.033,53.99],[-6.028,53.99],[-6.023,53.99],[-6.019,53.991],[-6.014,53.992],[-6.009,53.993],[-6.005,53.995],[-5.872,54.06],[-5.868,54.062],[-5.864,54.065],[-5.86,54.068],[-5.857,54.072],[-5.854,54.075],[-5.851,54.079],[-5.849,54.084],[-5.847,54.088],[-5.846,54.093],[-5.823,54.181],[-5.656,54.18],[-5.651,54.18],[-5.646,54.181],[-5.642,54.182],[-5.637,54.184],[-5.632,54.186],[-5.628,54.188],[-5.525,54.257],[-5.521,54.26],[-5.518,54.264],[-5.514,54.267],[-5.511,54.271],[-5.509,54.276],[-5.507,54.28],[-5.505,54.285],[-5.504,54.29],[-5.503,54.29],[-5.5,54.291],[-5.5,52.5],[-6.5,52],[-8,52],[-7.128,54.181]],
  [[-5,48.5],[-2,50.5],[-0.02,50.747],[0.262,50.698],[0.267,50.697],[0.273,50.697],[0.278,50.697],[0.283,50.698],[0.288,50.7],[0.293,50.702],[0.297,50.704],[0.301,50.707],[0.388,50.773],[0.547,50.818],[0.955,50.869],[0.977,50.868],[0.982,50.868],[0.987,50.868],[0.991,50.869],[0.996,50.871],[1.001,50.872],[1.005,50.875],[1.007,50.876],[2,51],[5,50.2],[6.5,48.5],[5.5,46],[4,43.5],[1,42.5],[-2,42.8],[-4.5,43],[-5,48.5]],
  [[-4,50],[-0.953,50.762],[-0.953,50.76],[-0.951,50.755],[-0.949,50.751],[-0.947,50.747],[-0.944,50.743],[-0.941,50.739],[-0.938,50.735],[-0.934,50.732],[-0.93,50.729],[-0.926,50.727],[-0.921,50.725],[-0.807,50.683],[-0.803,50.682],[-0.798,50.681],[-0.793,50.68],[-0.789,50.68],[-0.784,50.68],[-0.779,50.681],[-0.775,50.682],[-0.77,50.684],[-0.766,50.686],[-0.762,50.689],[-0.758,50.691],[-0.755,50.695],[-0.752,50.698],[-0.749,50.702],[-0.73,50.73],[-0.208,50.781],[0.262,50.698],[0.267,50.697],[0.273,50.697],[0.278,50.697],[0.283,50.698],[0.288,50.7],[0.293,50.702],[0.297,50.704],[0.301,50.707],[0.388,50.773],[0.767,50.881],[0.977,50.868],[0.982,50.868],[0.987,50.868],[0.991,50.869],[0.996,50.871],[1.001,50.872],[1.004,50.874],[4,50.5],[6,47],[5,43.5],[1,42.5],[-3,43],[-5,43],[-4,50]],
];
export const UK_TRIMS = {"roman-empire":{"mediterranean":{"90":{"sum":238301.5053,"ring":0},"99":{"sum":238301.5053,"ring":0},"100":{"sum":322241.5816,"ring":1},"105":{"sum":322241.5816,"ring":1},"106":{"sum":371744.3759,"ring":2},"117":{"sum":407924.8387,"ring":3},"200":{"sum":372571.9367,"ring":4},"271":{"sum":335965.5756,"ring":5},"272":{"sum":320863.1086,"ring":6}}},"viking-age":{"dublin-fringe":{"900":{"sum":3844,"ring":7},"999":{"sum":3844,"ring":7}}},"frankish-empire":{"west":{"768":{"sum":6665.5,"ring":8},"800":{"sum":6665.5,"ring":8},"814":{"sum":6665.5,"ring":8}}},"french-colonial":{"frankish-west":{"1700":{"sum":5368.5,"ring":9},"1814":{"sum":5368.5,"ring":9},"1830":{"sum":5368.5,"ring":9},"1914":{"sum":5368.5,"ring":9}}}};
// Drop viking-age::danelaw (900-1059) and british-empire::british-isles (1700-1814, also pruning
// the 1700/1765 snapshots that had only british-isles so every remaining snapshot has >= 1 region
// and overseas regions 1780..1920 stay completely untouched).
export const UK_DROPPED = [
  ['viking-age', 'danelaw', 900, 1059],
  ['british-empire', 'british-isles', 1700, 1814],
];
const UK_PRUNE_EMPTY = new Set(['british-empire']);
const UK_HOLDS = { 'roman-empire': { 116: 106, 199: 117, 270: 200, 394: 272 } };
const UK_GRACE = {};
const checksum = (ring) => ring.reduce((s, [x, y]) => s + x * 7 + y * 13, 0);
const copyRegion = (r) => (typeof r === 'string' ? r : { ...r, ring: r.ring && r.ring.map((q) => [...q]) });
const rid = (q) => (typeof q === 'string' ? q : q.id);

export function applyUkShapeFixes(entities, resolveRegionRing) {
  for (const [id, g] of Object.entries(UK_GRACE)) {
    const ent = entities.find((x) => x.id === id);
    if (!ent) throw new Error(`uk fixes: no entity ${id}`);
    ent.edgeGrace = g;
  }
  for (const [id, region, from, to] of UK_DROPPED) {
    const ent = entities.find((x) => x.id === id);
    if (!ent || !ent.overlays.some((o) => o.regions.some((q) => rid(q) === region))) throw new Error(`uk fixes: ${id} has no ${region} region`);
    for (const o of ent.overlays) {
      if (o.year < from || o.year > to) continue;
      o.regions = o.regions.filter((q) => rid(q) !== region);
      if (!o.regions.length && !UK_PRUNE_EMPTY.has(id)) throw new Error(`uk fixes: ${id} ${o.year} would have no region`);
    }
    if (UK_PRUNE_EMPTY.has(id)) {
      ent.overlays = ent.overlays.filter((o) => o.regions.length > 0);
    }
  }
  for (const [id, regions] of Object.entries(UK_TRIMS)) {
    const ent = entities.find((x) => x.id === id);
    if (!ent) throw new Error(`uk fixes: no entity ${id}`);
    for (const [region, rings] of Object.entries(regions)) {
      for (const [y, { sum, ring }] of Object.entries(rings)) {
        const kf = ent.overlays.find((o) => o.year === Number(y));
        const r = kf?.regions.find((q) => rid(q) === region);
        const old = r ? resolveRegionRing(r) : null;
        if (!old || Math.abs(checksum(old) - sum) > 1e-3) throw new Error(`uk fixes: ${id} ${region} ${y} changed — regenerate the trim`);
        const named = typeof r === 'string' ? { id: r, name: r.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) } : r;
        kf.regions = kf.regions.map((q) => (q === r ? { ...named, ring: ensureClockwise(UK_TRIM_RINGS[ring]) } : q));
      }
    }
  }
  for (const [id, years] of Object.entries(UK_HOLDS)) {
    const ent = entities.find((x) => x.id === id);
    for (const [y, from] of Object.entries(years)) {
      const src = ent?.overlays.find((o) => o.year === from);
      if (!src || ent.overlays.some((o) => o.year === Number(y))) throw new Error(`uk fixes: ${id} cannot hold ${from} to ${y}`);
      ent.overlays.push({ ...src, year: Number(y), regions: src.regions.map(copyRegion) });
    }
    ent.overlays.sort((a, b) => a.year - b.year);
  }
}
