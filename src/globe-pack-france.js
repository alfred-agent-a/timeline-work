// Day 116 — France globe refinement pack. Pieces are 19 historical metropolitan French regions
// dissolved from Natural Earth 1:10m admin-1 (96 metropolitan départements) with exact shared-arc
// topology: 18 mainland regions plus Corsica. All polities are drawn only inside modern
// metropolitan France and stop by 1813 (off at the 1815 nations hand-off).
import { ensureClockwise } from './globe-morph.js';
import { mergeRings } from './globe-med-pieces.js';

const W = (title) => ({ title: `Wikipedia — ${title}`, url: `https://en.wikipedia.org/wiki/${encodeURI(title.replace(/ /g, '_')).replace(/'/g, '%27')}` });
const NE = { title: 'Natural Earth — 1:10m admin-1 states and provinces (piece outlines)', url: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/' };
const EURATLAS = { title: 'Euratlas — Periodis historical atlas of Europe (900–1800)', url: 'https://www.euratlas.net/history/europe/index.html' };
const PRICE = { title: 'Roger Price — A Concise History of France (Cambridge University Press)', url: 'https://www.cambridge.org/core/books/concise-history-of-france/0B2E5B7B8F6C8D3B1A9B7E3A8F1E2C4D' };
const conf = (level, reason) => ({ level, reason });

export const FR_PIECES = {
  IDF: [[1.493,48.94],[1.445,49.043],[1.62,49.083],[1.698,49.231],[1.886,49.168],[2.072,49.212],[2.319,49.18],[2.746,49.068],[3.141,49.093],[3.176,49.004],[3.478,48.85],[3.396,48.754],[3.451,48.724],[3.459,48.642],[3.538,48.613],[3.406,48.525],[3.395,48.412],[3.346,48.371],[3.042,48.362],[3.028,48.262],[2.926,48.156],[2.482,48.122],[2.451,48.147],[2.507,48.157],[2.514,48.207],[2.399,48.315],[2.198,48.339],[1.972,48.284],[1.999,48.326],[1.919,48.444],[1.785,48.477],[1.758,48.552],[1.579,48.693],[1.606,48.749],[1.493,48.94]],
  PIC: [[1.373,50.066],[1.521,50.215],[1.673,50.193],[1.542,50.278],[1.552,50.349],[1.61,50.371],[1.555,50.405],[1.61,50.548],[1.563,50.678],[1.606,50.79],[1.581,50.869],[1.921,50.997],[2.522,51.088],[2.608,50.961],[2.587,50.845],[2.787,50.723],[2.887,50.697],[2.971,50.758],[3.129,50.779],[3.232,50.696],[3.271,50.527],[3.608,50.477],[3.697,50.298],[3.755,50.346],[4.003,50.344],[4.125,50.257],[4.198,50.258],[4.126,50.128],[4.181,50.127],[4.21,50.06],[4.128,50.006],[4.216,49.954],[4.235,49.737],[4.046,49.626],[4.047,49.367],[3.878,49.381],[3.65,49.303],[3.675,49.21],[3.747,49.17],[3.625,49.138],[3.585,49.041],[3.671,49.016],[3.478,48.85],[3.176,49.004],[3.141,49.093],[2.746,49.068],[2.319,49.18],[2.072,49.212],[1.886,49.168],[1.698,49.231],[1.715,49.27],[1.783,49.251],[1.717,49.424],[1.769,49.499],[1.713,49.51],[1.681,49.645],[1.753,49.777],[1.681,49.888],[1.373,50.066]],
  NOR: [[-1.59,48.642],[-1.357,48.643],[-1.554,48.747],[-1.603,48.849],[-1.543,48.935],[-1.546,49.03],[-1.508,49.034],[-1.594,49.029],[-1.569,49.144],[-1.61,49.216],[-1.548,49.225],[-1.625,49.219],[-1.699,49.356],[-1.816,49.384],[-1.885,49.531],[-1.84,49.62],[-1.946,49.678],[-1.935,49.724],[-1.607,49.65],[-1.409,49.712],[-1.263,49.696],[-1.228,49.624],[-1.306,49.558],[-1.176,49.415],[-1.182,49.356],[-0.94,49.392],[-0.411,49.343],[-0.219,49.28],[0.162,49.415],[0.411,49.452],[0.493,49.494],[0.34,49.457],[0.079,49.516],[0.236,49.729],[0.597,49.857],[1.173,49.961],[1.373,50.066],[1.681,49.888],[1.753,49.777],[1.681,49.645],[1.713,49.51],[1.769,49.499],[1.717,49.424],[1.783,49.251],[1.715,49.27],[1.698,49.231],[1.62,49.083],[1.445,49.043],[1.493,48.94],[1.324,48.775],[1.109,48.778],[0.816,48.665],[0.98,48.433],[0.784,48.331],[0.827,48.209],[0.771,48.181],[0.401,48.324],[0.372,48.449],[0.31,48.472],[-0.053,48.381],[-0.062,48.439],[-0.233,48.561],[-0.338,48.494],[-0.483,48.506],[-0.754,48.441],[-0.863,48.502],[-1.079,48.499],[-1.266,48.535],[-1.448,48.466],[-1.59,48.642]],
  BRE: [[-1.991,47.035],[-2.03,47.092],[-2.241,47.142],[-2.165,47.168],[-2.152,47.28],[-1.928,47.286],[-1.878,47.246],[-1.727,47.211],[-2.01,47.32],[-2.148,47.313],[-2.278,47.246],[-2.542,47.3],[-2.436,47.307],[-2.556,47.383],[-2.392,47.424],[-2.495,47.491],[-2.364,47.506],[-2.632,47.52],[-2.599,47.529],[-2.577,47.554],[-2.817,47.499],[-2.909,47.558],[-2.741,47.551],[-2.689,47.604],[-2.684,47.623],[-2.707,47.643],[-2.709,47.602],[-2.746,47.634],[-2.789,47.643],[-2.919,47.596],[-2.975,47.664],[-2.94,47.561],[-3.012,47.607],[-3.123,47.599],[-3.085,47.478],[-3.132,47.478],[-3.141,47.598],[-3.201,47.64],[-3.111,47.704],[-3.139,47.753],[-3.193,47.746],[-3.159,47.711],[-3.224,47.656],[-3.358,47.697],[-3.283,47.691],[-3.358,47.711],[-3.283,47.787],[-3.446,47.705],[-3.528,47.78],[-3.852,47.801],[-3.962,47.9],[-4.037,47.855],[-4.132,47.924],[-4.111,47.869],[-4.186,47.874],[-4.153,47.842],[-4.185,47.813],[-4.372,47.807],[-4.347,47.863],[-4.435,47.976],[-4.728,48.041],[-4.285,48.115],[-4.302,48.196],[-4.379,48.232],[-4.485,48.243],[-4.557,48.177],[-4.547,48.253],[-4.626,48.287],[-4.547,48.347],[-4.516,48.296],[-4.269,48.288],[-4.187,48.308],[-4.325,48.322],[-4.269,48.363],[-4.454,48.335],[-4.29,48.432],[-4.768,48.345],[-4.775,48.491],[-4.722,48.568],[-4.577,48.568],[-4.608,48.603],[-4.53,48.602],[-4.564,48.63],[-4.343,48.679],[-4.194,48.65],[-4.174,48.691],[-3.974,48.733],[-3.955,48.658],[-3.892,48.678],[-3.852,48.63],[-3.81,48.733],[-3.585,48.683],[-3.58,48.733],[-3.528,48.739],[-3.582,48.791],[-3.515,48.842],[-3.398,48.807],[-3.23,48.872],[-3.221,48.794],[-3.091,48.871],[-3.125,48.76],[-3.008,48.821],[-3.042,48.788],[-2.933,48.767],[-2.947,48.733],[-2.682,48.509],[-2.46,48.636],[-2.487,48.65],[-2.316,48.699],[-2.282,48.671],[-2.33,48.63],[-2.251,48.65],[-2.214,48.582],[-2.052,48.65],[-1.98,48.514],[-1.939,48.534],[-1.98,48.589],[-1.953,48.575],[-2.029,48.643],[-1.977,48.691],[-1.844,48.712],[-1.861,48.641],[-1.796,48.616],[-1.59,48.642],[-1.448,48.466],[-1.266,48.535],[-1.079,48.499],[-1.102,48.267],[-1.039,48.007],[-1.173,47.955],[-1.248,47.734],[-1.158,47.631],[-1.008,47.588],[-1.179,47.564],[-1.153,47.517],[-0.966,47.492],[-0.924,47.394],[-1.165,47.376],[-1.339,47.301],[-1.196,47.248],[-1.162,47.186],[-1.23,47.109],[-1.118,47.041],[-1.27,47.076],[-1.443,46.934],[-1.475,47.026],[-1.547,47.02],[-1.5,46.883],[-1.55,46.86],[-1.72,46.885],[-1.991,47.035]],
  LOI: [[-1.119,46.311],[-1.24,46.284],[-1.37,46.354],[-1.449,46.343],[-1.481,46.408],[-1.626,46.431],[-1.789,46.533],[-1.795,46.495],[-1.91,46.692],[-2.126,46.836],[-2.122,46.904],[-1.991,47.035],[-1.72,46.885],[-1.55,46.86],[-1.5,46.883],[-1.547,47.02],[-1.475,47.026],[-1.443,46.934],[-1.27,47.076],[-1.118,47.041],[-1.23,47.109],[-1.162,47.186],[-1.196,47.248],[-1.339,47.301],[-1.165,47.376],[-0.924,47.394],[-0.966,47.492],[-1.153,47.517],[-1.179,47.564],[-1.008,47.588],[-1.158,47.631],[-1.248,47.734],[-1.173,47.955],[-1.039,48.007],[-1.102,48.267],[-1.079,48.499],[-0.863,48.502],[-0.754,48.441],[-0.483,48.506],[-0.338,48.494],[-0.233,48.561],[-0.062,48.439],[-0.053,48.381],[0.31,48.472],[0.372,48.449],[0.401,48.324],[0.771,48.181],[0.827,48.209],[0.784,48.331],[0.98,48.433],[0.816,48.665],[1.109,48.778],[1.324,48.775],[1.493,48.94],[1.606,48.749],[1.579,48.693],[1.758,48.552],[1.785,48.477],[1.919,48.444],[1.999,48.326],[1.972,48.284],[2.198,48.339],[2.399,48.315],[2.514,48.207],[2.507,48.157],[2.451,48.147],[2.482,48.122],[2.926,48.156],[3.023,48.132],[3.118,48.001],[2.995,47.907],[2.992,47.792],[2.831,47.73],[2.969,47.568],[2.856,47.536],[2.932,47.448],[2.875,47.337],[2.977,47.26],[3.068,47.046],[3.073,46.87],[3.03,46.791],[2.628,46.689],[2.576,46.651],[2.617,46.552],[2.34,46.501],[2.254,46.42],[1.771,46.452],[1.737,46.398],[1.526,46.414],[1.414,46.351],[1.345,46.396],[1.194,46.378],[1.143,46.512],[0.924,46.606],[0.902,46.73],[0.672,46.966],[0.572,47.004],[0.573,46.955],[0.327,46.939],[0.307,47.043],[0.014,47.161],[-0.118,47.057],[-0.27,47.097],[-0.538,47.07],[-0.632,46.992],[-0.941,47.013],[-0.712,46.802],[-0.627,46.607],[-0.63,46.409],[-0.555,46.37],[-0.757,46.301],[-0.96,46.32],[-0.97,46.362],[-1.119,46.311]],
  CHA: [[3.395,48.412],[3.406,48.525],[3.538,48.613],[3.459,48.642],[3.451,48.724],[3.396,48.754],[3.478,48.85],[3.671,49.016],[3.585,49.041],[3.625,49.138],[3.747,49.17],[3.675,49.21],[3.65,49.303],[3.878,49.381],[4.047,49.367],[4.046,49.626],[4.235,49.737],[4.216,49.954],[4.435,49.932],[4.646,49.984],[4.682,50.084],[4.789,50.153],[4.863,50.148],[4.784,49.958],[4.86,49.913],[4.849,49.794],[4.971,49.797],[5.169,49.687],[5.259,49.691],[5.298,49.613],[5.391,49.609],[5.283,49.543],[5.101,49.564],[5.071,49.499],[5.11,49.411],[4.955,49.173],[5.034,49.006],[5.009,48.935],[4.929,48.898],[4.908,48.797],[4.983,48.75],[5.036,48.618],[5.455,48.419],[5.438,48.331],[5.508,48.351],[5.65,48.273],[5.72,48.196],[5.658,48.096],[5.892,47.933],[5.704,47.801],[5.692,47.686],[5.421,47.671],[5.375,47.608],[5.284,47.588],[5.179,47.677],[5.109,47.648],[4.971,47.693],[4.932,47.773],[4.989,47.801],[4.968,47.842],[4.849,47.9],[4.805,47.991],[4.699,48.022],[4.288,47.924],[4.218,47.972],[4.203,47.939],[3.916,47.934],[3.733,48.157],[3.582,48.181],[3.6,48.267],[3.395,48.412]],
  LOR: [[5.892,47.933],[5.658,48.096],[5.72,48.196],[5.65,48.273],[5.508,48.351],[5.438,48.331],[5.455,48.419],[5.036,48.618],[4.983,48.75],[4.908,48.797],[4.929,48.898],[5.009,48.935],[5.034,49.006],[4.955,49.173],[5.11,49.411],[5.071,49.499],[5.101,49.564],[5.283,49.543],[5.391,49.609],[5.478,49.495],[5.746,49.549],[5.961,49.441],[6.194,49.499],[6.495,49.436],[6.726,49.156],[6.822,49.148],[6.833,49.209],[6.914,49.207],[7.009,49.182],[7.043,49.108],[7.08,49.142],[7.274,49.105],[7.41,49.169],[7.645,49.036],[7.564,48.94],[7.342,48.943],[7.086,49.065],[6.985,48.937],[6.993,48.893],[7.096,48.858],[7.103,48.793],[7.204,48.854],[7.317,48.751],[7.265,48.685],[7.3,48.656],[7.263,48.576],[7.089,48.523],[7.149,48.5],[7.107,48.346],[7.209,48.303],[6.952,47.957],[6.924,47.843],[6.836,47.824],[6.625,47.94],[6.538,47.9],[6.373,47.953],[6.244,47.932],[6.099,48.009],[5.892,47.933]],
  ALS: [[6.939,47.427],[6.919,47.534],[6.807,47.563],[6.761,47.714],[6.836,47.824],[6.924,47.843],[6.952,47.957],[7.209,48.303],[7.107,48.346],[7.149,48.5],[7.089,48.523],[7.263,48.576],[7.3,48.656],[7.265,48.685],[7.317,48.751],[7.204,48.854],[7.103,48.793],[7.096,48.858],[6.993,48.893],[6.985,48.937],[7.086,49.065],[7.342,48.943],[7.564,48.94],[7.645,49.036],[7.932,49.035],[8.2,48.959],[8.09,48.808],[7.81,48.615],[7.751,48.341],[7.586,48.13],[7.621,47.971],[7.512,47.707],[7.586,47.585],[7.379,47.431],[7.238,47.417],[7.168,47.444],[7.181,47.488],[7.01,47.499],[6.939,47.427]],
  BUR: [[3.03,46.791],[3.073,46.87],[3.068,47.046],[2.977,47.26],[2.875,47.337],[2.932,47.448],[2.856,47.536],[2.969,47.568],[2.831,47.73],[2.992,47.792],[2.995,47.907],[3.118,48.001],[3.023,48.132],[2.926,48.156],[3.028,48.262],[3.042,48.362],[3.346,48.371],[3.395,48.412],[3.6,48.267],[3.582,48.181],[3.733,48.157],[3.916,47.934],[4.203,47.939],[4.218,47.972],[4.288,47.924],[4.699,48.022],[4.805,47.991],[4.849,47.9],[4.968,47.842],[4.989,47.801],[4.932,47.773],[4.971,47.693],[5.109,47.648],[5.179,47.677],[5.284,47.588],[5.375,47.608],[5.479,47.599],[5.493,47.531],[5.407,47.457],[5.522,47.289],[5.404,47.099],[5.25,46.981],[5.458,46.856],[5.35,46.81],[5.424,46.644],[5.361,46.547],[5.425,46.491],[5.311,46.455],[5.155,46.511],[4.941,46.504],[4.798,46.172],[4.72,46.189],[4.638,46.299],[4.592,46.262],[4.414,46.293],[4.3,46.174],[3.98,46.178],[3.898,46.213],[3.886,46.276],[4,46.326],[3.977,46.467],[3.741,46.549],[3.74,46.615],[3.625,46.739],[3.47,46.65],[3.408,46.711],[3.194,46.691],[3.03,46.791]],
  FRC: [[5.311,46.455],[5.425,46.491],[5.361,46.547],[5.424,46.644],[5.35,46.81],[5.458,46.856],[5.25,46.981],[5.404,47.099],[5.522,47.289],[5.407,47.457],[5.493,47.531],[5.479,47.599],[5.375,47.608],[5.421,47.671],[5.692,47.686],[5.704,47.801],[5.892,47.933],[6.099,48.009],[6.244,47.932],[6.373,47.953],[6.538,47.9],[6.625,47.94],[6.836,47.824],[6.761,47.714],[6.807,47.563],[6.919,47.534],[6.939,47.427],[6.867,47.354],[7.004,47.368],[7.037,47.33],[6.665,47.021],[6.443,46.944],[6.429,46.761],[6.118,46.583],[6.146,46.552],[6.059,46.417],[5.872,46.272],[5.722,46.274],[5.648,46.344],[5.51,46.261],[5.311,46.455]],
  AQU: [[-1.514,43.539],[-1.346,44.019],[-1.257,44.556],[-1.187,44.665],[-1.045,44.669],[-1.172,44.778],[-1.26,44.627],[-1.14,45.49],[-1.085,45.569],[-0.766,45.326],[-0.716,45.135],[-0.569,44.998],[-0.535,44.895],[-0.539,44.977],[-0.596,45.025],[-0.494,44.998],[-0.656,45.099],[-0.72,45.361],[-0.795,45.477],[-1.084,45.66],[-1.247,45.71],[-1.23,45.792],[-1.164,45.807],[-0.987,45.717],[-1.152,45.868],[-1.073,45.904],[-1.111,46.018],[-1.049,46.033],[-1.21,46.166],[-1.103,46.272],[-1.119,46.311],[-0.97,46.362],[-0.96,46.32],[-0.757,46.301],[-0.555,46.37],[-0.63,46.409],[-0.627,46.607],[-0.712,46.802],[-0.941,47.013],[-0.632,46.992],[-0.538,47.07],[-0.27,47.097],[-0.118,47.057],[0.014,47.161],[0.307,47.043],[0.327,46.939],[0.573,46.955],[0.572,47.004],[0.672,46.966],[0.902,46.73],[0.924,46.606],[1.143,46.512],[1.194,46.378],[1.345,46.396],[1.414,46.351],[1.526,46.414],[1.737,46.398],[1.771,46.452],[2.254,46.42],[2.515,46.226],[2.595,45.971],[2.398,45.822],[2.525,45.698],[2.465,45.585],[2.519,45.479],[2.489,45.397],[2.352,45.407],[2.348,45.34],[2.195,45.224],[2.207,45.159],[2.107,45.051],[2.132,44.993],[2.059,44.975],[1.778,44.933],[1.581,45.036],[1.43,45],[1.437,44.883],[1.314,44.789],[1.315,44.741],[1.002,44.539],[1.065,44.378],[0.904,44.373],[0.887,44.313],[0.947,44.273],[0.872,44.181],[0.889,44.144],[0.808,44.145],[0.68,44.04],[0.593,44.073],[0.304,43.997],[0.212,44.017],[0.09,43.973],[0.064,43.909],[0,43.915],[-0.024,43.971],[-0.179,43.926],[-0.224,43.891],[-0.183,43.835],[-0.268,43.629],[-0.236,43.587],[-0.434,43.553],[-0.46,43.592],[-0.562,43.543],[-0.8,43.567],[-1.154,43.49],[-1.204,43.564],[-1.317,43.509],[-1.514,43.539]],
  BEA: [[-0.305,42.831],[-0.569,42.773],[-0.74,42.885],[-0.76,42.947],[-1.15,43.006],[-1.294,43.055],[-1.286,43.109],[-1.348,43.093],[-1.366,43.033],[-1.457,43.045],[-1.488,43.082],[-1.426,43.135],[-1.404,43.243],[-1.559,43.284],[-1.622,43.247],[-1.797,43.341],[-1.794,43.386],[-1.661,43.4],[-1.514,43.539],[-1.317,43.509],[-1.204,43.564],[-1.154,43.49],[-0.8,43.567],[-0.562,43.543],[-0.46,43.592],[-0.434,43.553],[-0.236,43.587],[-0.09,43.565],[0.023,43.339],[-0.086,43.166],[-0.191,43.092],[-0.19,43.039],[-0.288,42.995],[-0.305,42.831]],
  AUV: [[2.059,44.975],[2.132,44.993],[2.107,45.051],[2.207,45.159],[2.195,45.224],[2.348,45.34],[2.352,45.407],[2.489,45.397],[2.519,45.479],[2.465,45.585],[2.525,45.698],[2.398,45.822],[2.595,45.971],[2.515,46.226],[2.254,46.42],[2.34,46.501],[2.617,46.552],[2.576,46.651],[2.628,46.689],[3.03,46.791],[3.194,46.691],[3.408,46.711],[3.47,46.65],[3.625,46.739],[3.74,46.615],[3.741,46.549],[3.977,46.467],[4,46.326],[3.886,46.276],[3.898,46.213],[3.98,46.178],[4.3,46.174],[4.414,46.293],[4.592,46.262],[4.638,46.299],[4.72,46.189],[4.798,46.172],[4.749,45.957],[4.909,45.874],[4.917,45.811],[5.102,45.826],[5.071,45.762],[5.154,45.7],[5.014,45.612],[4.802,45.593],[4.87,45.55],[4.76,45.444],[4.77,45.366],[4.61,45.313],[4.598,45.242],[4.463,45.236],[4.439,45.126],[4.37,45.133],[4.368,45.038],[4.302,45.021],[4.297,44.974],[3.872,44.751],[3.655,44.834],[3.643,44.874],[3.493,44.816],[3.357,44.955],[3.168,44.872],[3.107,44.889],[2.98,44.644],[2.926,44.691],[2.927,44.778],[2.727,44.935],[2.472,44.668],[2.195,44.623],[2.132,44.699],[2.157,44.784],[2.059,44.975]],
  OCC: [[-0.305,42.831],[-0.288,42.995],[-0.19,43.039],[-0.191,43.092],[-0.086,43.166],[0.023,43.339],[-0.09,43.565],[-0.236,43.587],[-0.268,43.629],[-0.183,43.835],[-0.224,43.891],[-0.179,43.926],[-0.024,43.971],[0,43.915],[0.064,43.909],[0.09,43.973],[0.212,44.017],[0.304,43.997],[0.593,44.073],[0.68,44.04],[0.808,44.145],[0.889,44.144],[0.872,44.181],[0.947,44.273],[0.887,44.313],[0.904,44.373],[1.065,44.378],[1.002,44.539],[1.315,44.741],[1.314,44.789],[1.437,44.883],[1.43,45],[1.581,45.036],[1.778,44.933],[2.059,44.975],[2.157,44.784],[2.132,44.699],[2.195,44.623],[2.472,44.668],[2.727,44.935],[2.927,44.778],[2.926,44.691],[2.98,44.644],[3.107,44.889],[3.168,44.872],[3.357,44.955],[3.493,44.816],[3.643,44.874],[3.655,44.834],[3.872,44.751],[3.912,44.595],[4.05,44.404],[4.05,44.325],[4.251,44.282],[4.342,44.334],[4.418,44.29],[4.521,44.337],[4.658,44.282],[4.726,44.089],[4.847,44.002],[4.641,43.871],[4.609,43.699],[4.477,43.693],[4.429,43.628],[4.453,43.591],[4.206,43.46],[4.105,43.552],[3.991,43.551],[3.513,43.281],[3.318,43.263],[3.114,43.106],[3.039,42.943],[3.046,42.837],[2.855,42.914],[2.704,42.834],[2.375,42.847],[2.331,42.822],[2.323,42.708],[2.189,42.652],[1.994,42.653],[1.929,42.569],[1.761,42.568],[1.543,42.649],[1.429,42.595],[1.343,42.709],[1.151,42.707],[1.089,42.771],[0.724,42.845],[0.656,42.838],[0.657,42.688],[0.354,42.717],[0.275,42.669],[0.169,42.726],[-0.039,42.685],[-0.119,42.717],[-0.161,42.795],[-0.305,42.831]],
  ROU: [[1.761,42.568],[1.929,42.569],[1.994,42.653],[2.189,42.652],[2.323,42.708],[2.331,42.822],[2.375,42.847],[2.704,42.834],[2.855,42.914],[3.046,42.837],[3.052,42.555],[3.137,42.525],[3.181,42.431],[2.934,42.47],[2.69,42.406],[2.64,42.373],[2.662,42.339],[2.515,42.326],[2.277,42.429],[2.009,42.347],[1.927,42.437],[1.712,42.494],[1.761,42.568]],
  DAU: [[3.872,44.751],[4.297,44.974],[4.302,45.021],[4.368,45.038],[4.37,45.133],[4.439,45.126],[4.463,45.236],[4.598,45.242],[4.61,45.313],[4.77,45.366],[4.76,45.444],[4.87,45.55],[4.802,45.593],[5.014,45.612],[5.154,45.7],[5.071,45.762],[5.102,45.826],[4.917,45.811],[4.909,45.874],[4.749,45.957],[4.798,46.172],[4.941,46.504],[5.155,46.511],[5.311,46.455],[5.51,46.261],[5.648,46.344],[5.722,46.274],[5.872,46.272],[6.059,46.417],[6.136,46.359],[6.09,46.246],[5.959,46.212],[5.959,46.13],[5.825,46.095],[5.841,45.933],[5.772,45.742],[5.6,45.656],[5.624,45.613],[5.756,45.439],[5.911,45.394],[5.915,45.476],[5.966,45.488],[6.169,45.4],[6.19,45.33],[6.131,45.261],[6.16,45.155],[6.459,45.054],[6.629,45.124],[6.603,45.103],[6.723,45.013],[6.745,44.908],[7.005,44.828],[7.055,44.685],[6.938,44.658],[6.684,44.541],[6.613,44.447],[6.467,44.459],[6.365,44.535],[6.259,44.468],[6.236,44.385],[6.135,44.472],[6.073,44.468],[5.909,44.337],[5.914,44.269],[5.835,44.3],[5.89,44.191],[5.679,44.191],[5.664,44.149],[5.604,44.181],[5.506,44.122],[5.371,44.206],[5.177,44.234],[5.167,44.308],[4.832,44.237],[4.744,44.326],[4.658,44.327],[4.658,44.282],[4.521,44.337],[4.418,44.29],[4.342,44.334],[4.251,44.282],[4.05,44.325],[4.05,44.404],[3.912,44.595],[3.872,44.751]],
  SAV: [[5.959,46.13],[6.108,46.139],[6.281,46.24],[6.214,46.315],[6.302,46.394],[6.547,46.457],[6.787,46.414],[6.75,46.346],[6.828,46.269],[6.766,46.152],[6.869,46.112],[6.851,46.05],[6.915,46.049],[7.022,45.925],[6.949,45.858],[6.801,45.826],[6.796,45.718],[6.963,45.641],[6.983,45.511],[7.16,45.398],[7.055,45.214],[6.959,45.21],[6.844,45.13],[6.736,45.157],[6.629,45.124],[6.459,45.054],[6.16,45.155],[6.131,45.261],[6.19,45.33],[6.169,45.4],[5.966,45.488],[5.915,45.476],[5.911,45.394],[5.756,45.439],[5.624,45.613],[5.6,45.656],[5.772,45.742],[5.841,45.933],[5.825,46.095],[5.959,46.13]],
  PRO: [[4.206,43.46],[4.453,43.591],[4.429,43.628],[4.477,43.693],[4.609,43.699],[4.641,43.871],[4.847,44.002],[4.726,44.089],[4.658,44.282],[4.658,44.327],[4.744,44.326],[4.832,44.237],[5.167,44.308],[5.177,44.234],[5.371,44.206],[5.506,44.122],[5.604,44.181],[5.664,44.149],[5.679,44.191],[5.89,44.191],[5.835,44.3],[5.914,44.269],[5.909,44.337],[6.073,44.468],[6.135,44.472],[6.236,44.385],[6.259,44.468],[6.365,44.535],[6.467,44.459],[6.613,44.447],[6.684,44.541],[6.938,44.658],[6.839,44.503],[6.918,44.436],[6.87,44.363],[6.983,44.242],[7.341,44.124],[7.656,44.176],[7.69,44.067],[7.478,43.866],[7.476,43.765],[7.152,43.655],[7.139,43.554],[6.962,43.54],[6.894,43.428],[6.731,43.408],[6.718,43.351],[6.591,43.269],[6.693,43.273],[6.66,43.19],[6.402,43.147],[6.375,43.091],[6.193,43.109],[6.154,43.034],[5.924,43.134],[5.879,43.12],[5.951,43.08],[5.857,43.045],[5.674,43.18],[5.347,43.216],[5.369,43.27],[5.294,43.355],[5.034,43.335],[5.026,43.409],[5.174,43.428],[5.226,43.48],[5.029,43.559],[5.051,43.429],[4.868,43.421],[4.901,43.367],[4.856,43.342],[4.758,43.422],[4.742,43.524],[4.695,43.579],[4.743,43.423],[4.82,43.346],[4.592,43.36],[4.58,43.43],[4.513,43.456],[4.206,43.46]],
  COR: [[9.403,41.953],[9.402,41.706],[9.347,41.62],[9.292,41.626],[9.279,41.598],[9.351,41.581],[9.211,41.448],[9.211,41.407],[9.25,41.428],[9.23,41.381],[9.096,41.404],[9.121,41.435],[9.08,41.482],[8.936,41.489],[8.792,41.561],[8.802,41.639],[8.923,41.695],[8.655,41.75],[8.785,41.824],[8.751,41.846],[8.805,41.907],[8.614,41.901],[8.586,41.969],[8.745,42.057],[8.56,42.154],[8.594,42.175],[8.545,42.233],[8.688,42.273],[8.549,42.377],[8.66,42.43],[8.709,42.579],[8.787,42.562],[8.805,42.606],[9.05,42.662],[9.118,42.732],[9.292,42.675],[9.343,42.749],[9.306,42.839],[9.36,42.929],[9.347,43.004],[9.422,43.017],[9.464,42.99],[9.484,42.832],[9.443,42.641],[9.528,42.564],[9.56,42.147],[9.403,41.953]],
};

function P(ids) {
  return ids.map((id) => {
    const r = FR_PIECES[id];
    if (!r) throw new Error(`france pack: missing piece ${id}`);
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
    if (!regions.length) throw new Error(`france pack: ${id} ${y} has no region`);
    return { year: y, label: s[1], approximation: 'simplified', confidence: s[3] || undefined, regions };
  }).map((o) => (o.confidence ? o : (({ confidence, ...rest }) => rest)(o)));
}

export const FR_STEPS = {};
function build(meta, steps) {
  FR_STEPS[meta.id] = steps;
  return { edgeGrace: 1, keyYears: steps.map(([y]) => y), type: 'state', ...meta, overlays: keyframes(meta.id, steps) };
}

const R = (name, pieces) => [name, pieces];
const ZONES = 'Outlines are Natural Earth metropolitan French départements grouped into historical provinces, drawn only inside modern France — not surveyed borders.';
const APR = (why) => conf('approximate', `${why} ${ZONES}`);

// ---- 1. Duchy of Brittany (844–1531) ------------------------------------------------------------
const brittany = build({
  id: 'duchy-of-brittany',
  name: 'Duchy of Brittany',
  nameAt: [[844, 'Kingdom of Brittany'], [939, 'Duchy of Brittany']],
  color: '#3b82f6',
  description: 'Independent Breton realm forged by Nominoe after the Battle of Ballon (845), enduring as the sovereign Duchy of Brittany centred on Rennes and Nantes under the Houses of Dreux and Montfort until Duchess Anne’s marriages led to the 1532 Edict of Union with France.',
  timelineItemIds: ['fr-brittany-union', 'capetian', 'valois-hundred-years'],
  confidence: APR('Brittany’s historic five départements (including Nantes) and 1532 union date are thoroughly documented.'),
  sources: [W('Duchy of Brittany'), W('Union of Brittany and France'), EURATLAS, NE],
}, [
  [844, 'Nominoe & the Kingdom of Brittany', { brittany: R('Brittany', ['BRE']) }, APR('Breton independence asserted against Charles the Bald after the Treaty of Verdun.')],
  [939, 'Duchy of Brittany (Alan II)', { brittany: R('Duchy of Brittany', ['BRE']) }, APR('Alan Barbetorte expels Viking raiders and establishes the medieval duchy.')],
  [1213, 'House of Dreux & Nantes', { brittany: R('Duchy of Brittany', ['BRE']) }, APR('Autonomous duchy balancing Capetian France and Plantagenet England.')],
  [1364, 'Montfort dynasty (Battle of Auray)', { brittany: R('Duchy of Brittany', ['BRE']) }, APR('John IV secures the Breton ducal crown during the Hundred Years’ War.')],
  [1488, 'Anne of Brittany', { brittany: R('Duchy of Brittany', ['BRE']) }, APR('Last sovereign Duchess of Brittany prior to dynastic union with France.')],
  [1531, 'Eve of the Edict of Union', { brittany: R('Duchy of Brittany', ['BRE']) }, APR('Final year before Brittany’s perpetual union with the French crown (1532).')],
]);

// ---- 2. Duchy of Normandy (911–1203) ------------------------------------------------------------
const normandy = build({
  id: 'duchy-of-normandy',
  name: 'Duchy of Normandy',
  color: '#0284c7',
  description: 'Norse-founded duchy granted to Rollo by Charles the Simple at the Treaty of Saint-Clair-sur-Epte (911). Centred on Rouen and Caen, Normandy launched the 1066 conquest of England and anchored the Anglo-Norman and Angevin realms until Philip II Augustus captured Château Gaillard and Rouen in 1204.',
  timelineItemIds: ['fr-normandy-rollo', 'capetian'],
  confidence: APR('The 911 grant of Rouen and 1204 Capetian conquest of Normandy are precisely dated.'),
  sources: [W('Duchy of Normandy'), W('Treaty of Saint-Clair-sur-Epte'), EURATLAS, NE],
}, [
  [911, 'Treaty of Saint-Clair-sur-Epte (Rollo)', { normandy: R('Duchy of Normandy', ['NOR']) }, APR('Charles the Simple grants lower Seine Normandy to Rollo.')],
  [1066, 'William the Conqueror (Anglo-Norman realm)', { normandy: R('Duchy of Normandy', ['NOR']) }, APR('Duke William rules Normandy in personal union with England.')],
  [1154, 'Angevin Normandy (Henry II)', { normandy: R('Duchy of Normandy', ['NOR']) }, APR('Normandy forms the northern hinge of the Angevin domains.')],
  [1203, 'Eve of Philip II’s conquest', { normandy: R('Duchy of Normandy', ['NOR']) }, APR('Final year before Château Gaillard and Rouen fall to Philip II Augustus (1204).')],
]);

// ---- 3. Duchy of Aquitaine / Angevin & English Guyenne (844–1452) -------------------------------
const aquitaine = build({
  id: 'angevin-aquitaine',
  name: 'Duchy of Aquitaine',
  nameAt: [
    [844, 'Duchy of Aquitaine'],
    [1154, 'Angevin France (Aquitaine & Anjou)'],
    [1204, 'English Aquitaine (Guyenne)'],
    [1419, 'English France (Normandy & Guyenne)'],
  ],
  color: '#e11d48',
  description: 'Great south-western duchy centred on Bordeaux and Poitiers, brought into the Angevin Empire by Eleanor of Aquitaine’s 1152 marriage to Henry Plantagenet alongside Anjou, Maine and Touraine. After Philip II took Anjou in 1204, English Guyenne (and Normandy from 1419–1449) endured until the Battle of Castillon in 1453.',
  timelineItemIds: ['fr-angevin-philip-ii', 'fr-hundred-years-joan', 'valois-hundred-years'],
  confidence: APR('Angevin domains (1154–1204), English Guyenne, Henry V’s Normandy (1419–1449), and the 1453 Battle of Castillon are thoroughly documented.'),
  sources: [W('Duchy of Aquitaine'), W('Angevin Empire'), W('Battle of Castillon'), EURATLAS, NE],
}, [
  [844, 'Carolingian & Ramnulfid Aquitaine', { aquitaine: R('Duchy of Aquitaine', ['AQU']) }, APR('Autonomous Duchy of Aquitaine and Poitou in south-western West Francia.')],
  [1050, 'William VIII & Ducal Aquitaine', { aquitaine: R('Duchy of Aquitaine', ['AQU']) }, APR('Aquitaine absorbs Gascony under the Counts of Poitiers.')],
  [1154, 'Angevin Empire in France (Henry II & Eleanor)', { aquitaine: R('Angevin Aquitaine & Anjou', ['AQU', 'LOI']) }, APR('Plantagenet crown holds Aquitaine, Poitou, Anjou, Maine and Touraine.')],
  [1203, 'Eve of Philip II’s Angevin conquest', { aquitaine: R('Angevin Aquitaine & Anjou', ['AQU', 'LOI']) }, APR('Final year before Philip II seizes Anjou, Maine and Touraine (1204).')],
  [1204, 'English Guyenne & Gascony', { aquitaine: R('English Guyenne', ['AQU']) }, APR('Plantagenet holdings in south-west France centred on Bordeaux.')],
  [1360, 'Treaty of Brétigny', { aquitaine: R('English Aquitaine', ['AQU']) }, APR('Edward III recognised as sovereign ruler of enlarged Aquitaine.')],
  [1418, 'Eve of Henry V’s conquest of Normandy', { aquitaine: R('English Guyenne', ['AQU']) }, APR('Final year before Rouen falls to Henry V.')],
  [1419, 'English Normandy & Guyenne (Treaty of Troyes)', { aquitaine: R('English Guyenne', ['AQU']), normandy: R('English Normandy', ['NOR']) }, APR('Henry V conquers Normandy while holding Bordeaux and Guyenne.')],
  [1448, 'Eve of Charles VII’s Norman campaign', { aquitaine: R('English Guyenne', ['AQU']), normandy: R('English Normandy', ['NOR']) }, APR('Final full year of English rule in Normandy before Rouen falls in October 1449.')],
  [1449, 'Final English foothold in Guyenne', { aquitaine: R('English Guyenne', ['AQU']) }, APR('Normandy lost as Charles VII enters Rouen; Bordeaux holds out until 1453.')],
  [1452, 'Eve of the Battle of Castillon', { aquitaine: R('English Guyenne', ['AQU']) }, APR('Final year before the Battle of Castillon (1453) ends English Aquitaine.')],
]);

// ---- 4. County of Toulouse & Occitania (844–1270) -----------------------------------------------
const toulouse = build({
  id: 'county-of-toulouse',
  name: 'County of Toulouse (Occitania)',
  color: '#f59e0b',
  description: 'Independent Occitan principality of the Raymondine Counts of Toulouse spanning Languedoc and Quercy, renowned for troubadour culture and Cathar communities until the Albigensian Crusade (1209–1229) and Treaty of Paris (1229) brought the county to the French royal domain in 1271.',
  timelineItemIds: ['fr-albigensian-toulouse', 'capetian'],
  confidence: APR('Raymondine Languedoc, the 1229 Treaty of Paris, and the 1271 royal escheat are precisely documented.'),
  sources: [W('County of Toulouse'), W('Albigensian Crusade'), EURATLAS, NE],
}, [
  [844, 'Early County of Toulouse', { occitania: R('County of Toulouse', ['OCC']) }, APR('Raymondine counts consolidate Languedoc after the Treaty of Verdun.')],
  [1095, 'Raymond IV & Occitan golden age', { occitania: R('County of Toulouse', ['OCC']) }, APR('Peak cultural and political autonomy of Languedoc.')],
  [1209, 'Albigensian Crusade', { occitania: R('County of Toulouse', ['OCC']) }, APR('Crusade against Cathar Languedoc breaks Raymondine independence.')],
  [1270, 'Eve of union with the French crown', { occitania: R('County of Toulouse', ['OCC']) }, APR('Final year before Languedoc escheats to Philip III in 1271.')],
]);

// ---- 5. County of Roussillon / Crown of Aragon (844–1658) ---------------------------------------
const roussillon = build({
  id: 'county-of-roussillon',
  name: 'County of Roussillon',
  nameAt: [
    [844, 'County of Roussillon'],
    [1172, 'Crown of Aragon (Roussillon)'],
    [1516, 'Spanish Catalonia (Roussillon)'],
  ],
  color: '#ea580c',
  description: 'Catalan county centred on Perpignan north of the Pyrenees, bequeathed to the Crown of Aragon in 1172 and ruled within Habsburg Spain until Louis XIV acquired Roussillon via the Treaty of the Pyrenees in 1659.',
  timelineItemIds: ['fr-louis-xiv-versailles', 'bourbon-monarchy'],
  confidence: APR('Roussillon’s modern Pyrénées-Orientales outline matches the historic county ceded in 1659.'),
  sources: [W('County of Roussillon'), W('Treaty of the Pyrenees'), EURATLAS, NE],
}, [
  [844, 'Carolingian County of Roussillon', { roussillon: R('Roussillon', ['ROU']) }, APR('Catalan march county centred on Perpignan.')],
  [1172, 'Crown of Aragon', { roussillon: R('Aragonese Roussillon', ['ROU']) }, APR('Count Girard II bequeaths Roussillon to Alfonso II of Aragon.')],
  [1516, 'Habsburg Spain (Catalonia)', { roussillon: R('Spanish Roussillon', ['ROU']) }, APR('Ruled by Habsburg Spain as part of Catalonia.')],
  [1658, 'Eve of the Treaty of the Pyrenees', { roussillon: R('Spanish Roussillon', ['ROU']) }, APR('Final year before cession to France in 1659.')],
]);

// ---- 6. Béarn & Kingdom of Navarre (844–1619) ---------------------------------------------------
const bearn = build({
  id: 'kingdom-of-navarre-bearn',
  name: 'Béarn & Lower Navarre',
  nameAt: [[844, 'Viscountcy of Béarn'], [1484, 'Kingdom of Navarre & Béarn']],
  color: '#d946ef',
  description: 'Pyrenean principality of Béarn (capital Pau) united with Lower Navarre under the Houses of Foix-Grailly and Albret. Held in personal union by King Henry IV of France from 1589 until Louis XIII’s 1620 Edict of Union formally merged Béarn and Navarre into France.',
  timelineItemIds: ['fr-wars-of-religion', 'bourbon-monarchy'],
  confidence: APR('Pyrénées-Atlantiques matches historic Béarn and Lower Navarre; the 1620 union edict is exact.'),
  sources: [W('Béarn'), W('Kingdom of Navarre'), EURATLAS, NE],
}, [
  [844, 'Viscountcy of Béarn', { bearn: R('Béarn', ['BEA']) }, APR('Autonomous Pyrenean viscountcy under Gascon and Foix rulers.')],
  [1290, 'House of Foix-Béarn', { bearn: R('Béarn', ['BEA']) }, APR('Gaston Fébus asserts sovereign autonomy in Béarn.')],
  [1484, 'Kingdom of Navarre & Béarn (Albret)', { bearn: R('Navarre & Béarn', ['BEA']) }, APR('Dynastic union of Lower Navarre and Béarn centred on Pau.')],
  [1589, 'Henry IV’s personal union', { bearn: R('Navarre & Béarn', ['BEA']) }, APR('Henry of Navarre becomes King of France while Béarn remains formally separate.')],
  [1619, 'Eve of the Edict of Union', { bearn: R('Navarre & Béarn', ['BEA']) }, APR('Final year before Louis XIII unites Béarn and Navarre with France (1620).')],
]);

// ---- 7. Duchy of Burgundy (880–1476) ------------------------------------------------------------
const burgundy = build({
  id: 'duchy-of-burgundy',
  name: 'Duchy of Burgundy',
  nameAt: [[880, 'Duchy of Burgundy'], [1384, 'Valois Burgundian State']],
  color: '#9f1239',
  description: 'Powerful eastern duchy centred on Dijon, founded by Richard the Justiciar (880) and elevated into a rival European power under the Valois Dukes (Philip the Bold, John the Fearless, Philip the Good and Charles the Bold) uniting Burgundy with Artois and Flanders until Charles’s death at Nancy in 1477.',
  timelineItemIds: ['fr-hundred-years-joan', 'valois-hundred-years'],
  confidence: APR('The 1384 Flanders marriage, Hundred Years’ War alliance, and 1477 partition after Nancy are thoroughly attested.'),
  sources: [W('Duchy of Burgundy'), W('Burgundian State'), EURATLAS, NE],
}, [
  [880, 'Richard the Justiciar’s Duchy of Burgundy', { burgundy: R('Duchy of Burgundy', ['BUR']) }, APR('Duchy of Burgundy formed in western Burgundy around Dijon and Autun.')],
  [1032, 'Capetian Dukes of Burgundy', { burgundy: R('Duchy of Burgundy', ['BUR']) }, APR('Capetian cadet branch rules Burgundy.')],
  [1383, 'Eve of the Flanders inheritance', { burgundy: R('Duchy of Burgundy', ['BUR']) }, APR('Final year before Philip the Bold inherits Flanders and Artois.')],
  [1384, 'Valois Burgundian State (Burgundy & Artois)', { burgundy: R('Duchy of Burgundy', ['BUR']), flanders: R('Burgundian Artois & Flanders', ['PIC']) }, APR('Valois Dukes unite Burgundy with Artois, Flanders and Picardy.')],
  [1435, 'Treaty of Arras (Philip the Good)', { burgundy: R('Duchy of Burgundy', ['BUR']), flanders: R('Burgundian Artois & Flanders', ['PIC']) }, APR('Peak power of the Burgundian state.')],
  [1476, 'Eve of the Battle of Nancy', { burgundy: R('Duchy of Burgundy', ['BUR']), flanders: R('Burgundian Artois & Flanders', ['PIC']) }, APR('Final year before Charles the Bold falls at Nancy (1477).')],
]);

// ---- 8. Franche-Comté / County of Burgundy (986–1677) -------------------------------------------
const francheComte = build({
  id: 'franche-comte',
  name: 'Franche-Comté (County of Burgundy)',
  nameAt: [
    [986, 'County of Burgundy (Imperial)'],
    [1384, 'Burgundian Franche-Comté'],
    [1493, 'Habsburg Franche-Comté'],
  ],
  color: '#be185d',
  description: 'Imperial Free County of Burgundy centred on Besançon and Dole, ruled successively by the Hohenstaufen, Valois Burgundy (1384), and Habsburg Spain (1493) until Louis XIV annexed Franche-Comté at the Treaty of Nijmegen in 1678.',
  timelineItemIds: ['fr-louis-xiv-versailles', 'bourbon-monarchy'],
  confidence: APR('Doubs, Jura and Haute-Saône match historic Franche-Comté; the 1678 Nijmegen cession is exact.'),
  sources: [W('County of Burgundy'), W('Treaties of Nijmegen'), EURATLAS, NE],
}, [
  [986, 'Imperial County of Burgundy', { comte: R('County of Burgundy', ['FRC']) }, APR('Otto-William establishes the Free County east of the Saône.')],
  [1156, 'Hohenstaufen Imperial fief', { comte: R('County of Burgundy', ['FRC']) }, APR('Frederick Barbarossa marries Beatrice of Burgundy.')],
  [1384, 'Valois Burgundian Franche-Comté', { comte: R('Franche-Comté', ['FRC']) }, APR('United with the Valois Duchy of Burgundy.')],
  [1493, 'Habsburg Franche-Comté (Treaty of Senlis)', { comte: R('Habsburg Franche-Comté', ['FRC']) }, APR('Passes to the Habsburgs and later Spanish crown.')],
  [1677, 'Eve of the Treaty of Nijmegen', { comte: R('Habsburg Franche-Comté', ['FRC']) }, APR('Final year before cession to Louis XIV (1678).')],
]);

// ---- 9. Habsburg Artois & French Flanders (1477–1677) -------------------------------------------
const spanishArtois = build({
  id: 'spanish-artois-flanders',
  name: 'Habsburg Artois & Flanders',
  nameAt: [[1477, 'Habsburg Artois & Flanders'], [1556, 'Spanish Netherlands (Artois & Flanders)']],
  color: '#b45309',
  description: 'Northern border provinces of Artois and Walloon Flanders (Arras, Lille, Dunkirk) that passed from Mary of Burgundy to the Habsburgs in 1477 and Spain in 1556, contested through the Thirty Years’ War until Louis XIV secured them at the Treaties of the Pyrenees (1659) and Nijmegen (1678).',
  timelineItemIds: ['fr-louis-xiv-versailles', 'bourbon-monarchy'],
  confidence: APR('Drawn inside modern Hauts-de-France; 1477 Habsburg inheritance and 1659/1678 French treaties are exact.'),
  sources: [W('County of Artois'), W('French Flanders'), W('Treaties of Nijmegen'), EURATLAS, NE],
}, [
  [1477, 'Habsburg inheritance of Artois & Flanders', { artois: R('Habsburg Artois & Flanders', ['PIC']) }, APR('Mary of Burgundy and Maximilian of Austria retain Artois and Flanders.')],
  [1556, 'Spanish Netherlands (Philip II)', { artois: R('Spanish Artois & Flanders', ['PIC']) }, APR('Northern borderlands under Spanish Habsburg rule.')],
  [1677, 'Eve of the Treaty of Nijmegen', { artois: R('Spanish Artois & Flanders', ['PIC']) }, APR('Final year before Louis XIV secures Artois, Lille and Cambrai (1678).')],
]);

// ---- 10. Duchy of Lorraine (844–1765) -----------------------------------------------------------
const lorraine = build({
  id: 'duchy-of-lorraine',
  name: 'Duchy of Lorraine',
  nameAt: [[844, 'Middle Francia (Lotharingia)'], [959, 'Duchy of Upper Lorraine'], [1431, 'Duchy of Lorraine']],
  color: '#7c3aed',
  description: 'Born from Lothair I’s Middle Francia (843) and the 959 division of Lotharingia, the sovereign Duchy of Lorraine centred on Nancy remained an Imperial fief until the 1738 Treaty of Vienna granted it to Stanisław Leszczyński for life, reverting to France on his death in 1766.',
  timelineItemIds: ['bourbon-monarchy'],
  confidence: APR('The four Lorraine départements match the historic duchy and Three Bishoprics; 1766 annexation is exact.'),
  sources: [W('Duchy of Lorraine'), W('Lotharingia'), EURATLAS, NE],
}, [
  [844, 'Lotharingia (Middle Francia)', { lorraine: R('Lotharingia', ['LOR']) }, APR('Middle Kingdom heartland after the Treaty of Verdun.')],
  [959, 'Duchy of Upper Lorraine', { lorraine: R('Upper Lorraine', ['LOR']) }, APR('Imperial duchy centred on Nancy and the Moselle.')],
  [1431, 'Duchy of Lorraine (René of Anjou)', { lorraine: R('Duchy of Lorraine', ['LOR']) }, APR('Independent duchy bridging France and the Holy Roman Empire.')],
  [1737, 'Stanisław Leszczyński’s Duchy of Lorraine', { lorraine: R('Duchy of Lorraine', ['LOR']) }, APR('Reversion to France agreed by the Treaty of Vienna (1738).')],
  [1765, 'Eve of annexation by France', { lorraine: R('Duchy of Lorraine', ['LOR']) }, APR('Final year before Lorraine joins the Kingdom of France (1766).')],
]);

// ---- 11. Imperial Alsace (844–1647) -------------------------------------------------------------
const alsace = build({
  id: 'imperial-alsace',
  name: 'Imperial Alsace',
  nameAt: [[844, 'Middle Francia (Alsace)'], [962, 'Imperial Alsace & Strasbourg']],
  color: '#6d28d9',
  description: 'Rhine plain of Alsace — home to the Free Imperial City of Strasbourg, the Décapole league of ten imperial towns, and Habsburg Sundgau — within Middle Francia and the Holy Roman Empire until the Peace of Westphalia (1648) transferred Habsburg Alsace to France.',
  timelineItemIds: ['fr-richelieu-westphalia', 'bourbon-monarchy'],
  confidence: APR('Bas-Rhin, Haut-Rhin and Belfort match historic Alsace; the 1648 Peace of Westphalia is exact.'),
  sources: [W('Alsace'), W('Décapole'), W('Peace of Westphalia'), EURATLAS, NE],
}, [
  [844, 'Middle Francia (Alsace)', { alsace: R('Alsace', ['ALS']) }, APR('Upper Rhine corridor under Lothair I.')],
  [962, 'Imperial Alsace & Strasbourg', { alsace: R('Imperial Alsace', ['ALS']) }, APR('Imperial cities and Habsburg landgraviate within the Holy Roman Empire.')],
  [1354, 'Décapole league of ten cities', { alsace: R('Imperial Alsace', ['ALS']) }, APR('Colmar, Haguenau and ten imperial towns form the Décapole.')],
  [1647, 'Eve of the Peace of Westphalia', { alsace: R('Imperial Alsace', ['ALS']) }, APR('Final year before the 1648 treaties transfer Alsace to France.')],
]);

// ---- 12. Kingdom of Arles, Provence & Dauphiné (844–1480) ---------------------------------------
const provence = build({
  id: 'kingdom-of-arles-provence',
  name: 'Kingdom of Arles & Provence',
  nameAt: [
    [844, 'Middle Francia & Provence'],
    [933, 'Kingdom of Arles (Provence & Dauphiné)'],
    [1246, 'Angevin Provence & Dauphiné'],
    [1349, 'County of Provence'],
  ],
  color: '#0d9488',
  description: 'Rhône-valley realms of Lothair’s Middle Kingdom and the Imperial Kingdom of Arles — comprising Franche-Comté (until 986), Dauphiné (sold to the French crown in 1349), and the County of Provence (ruled by the Angevin kings of Naples alongside Papal Avignon) until Provence passed to France in 1481.',
  timelineItemIds: ['valois-hundred-years'],
  confidence: APR('The 933 Arles union, 1349 Dauphiné transport, and 1481 Provençal inheritance are precisely documented.'),
  sources: [W('Kingdom of Arles'), W('County of Provence'), W('Dauphiné'), EURATLAS, NE],
}, [
  [844, 'Middle Francia (Provence & Upper Burgundy)', { arles: R('Provence & Burgundy', ['PRO', 'DAU', 'FRC']) }, APR('Rhône and Jura lands allocated to Lothair I at Verdun.')],
  [933, 'Kingdom of Arles (Burgundy-Provence)', { arles: R('Kingdom of Arles', ['PRO', 'DAU', 'FRC']) }, APR('Union of Upper and Lower Burgundy under Rudolf II.')],
  [985, 'Eve of separate County of Burgundy', { arles: R('Kingdom of Arles', ['PRO', 'DAU', 'FRC']) }, APR('Final year before Franche-Comté separates under Otto-William.')],
  [986, 'Kingdom of Arles (Provence & Dauphiné)', { arles: R('Provence & Dauphiné', ['PRO', 'DAU']) }, APR('Imperial Kingdom of Arles along the Rhône.')],
  [1246, 'Angevin County of Provence & Dauphiné', { arles: R('Provence & Dauphiné', ['PRO', 'DAU']) }, APR('Charles of Anjou acquires Provence; Avignon hosts the Papacy (1309–1377).')],
  [1348, 'Eve of the Treaty of Romans (Dauphiné)', { arles: R('Provence & Dauphiné', ['PRO', 'DAU']) }, APR('Final year before Humbert II sells Dauphiné to France (1349).')],
  [1349, 'County of Provence (Angevin Naples)', { arles: R('County of Provence', ['PRO']) }, APR('Marseille, Aix and Avignon under the Counts of Provence.')],
  [1480, 'Death of Good King René', { arles: R('County of Provence', ['PRO']) }, APR('Final year before Provence passes to Louis XI of France (1481).')],
]);

// ---- 13. County & Duchy of Savoy (844–1791) -----------------------------------------------------
const savoy = build({
  id: 'duchy-of-savoy',
  name: 'Duchy of Savoy',
  nameAt: [
    [844, 'Kingdom of Burgundy (Savoy)'],
    [1032, 'County of Savoy'],
    [1416, 'Duchy of Savoy'],
    [1720, 'Kingdom of Sardinia (Savoy)'],
  ],
  color: '#059669',
  description: 'Alpine principality guarding the Mont Cenis passes, centred on Chambéry under the House of Savoy from 1032 (elevated to a Duchy in 1416 and Kingdom of Sardinia from 1720). Annexed by the French First Republic in 1792 and held through the First Empire.',
  timelineItemIds: ['revolution-republic', 'napoleon-empire'],
  confidence: APR('Savoie and Haute-Savoie match historic Alpine Savoy; the 1792 Revolutionary annexation is exact.'),
  sources: [W('Duchy of Savoy'), W('County of Savoy'), EURATLAS, NE],
}, [
  [844, 'Transjurane Burgundy (Savoy)', { savoy: R('Savoy', ['SAV']) }, APR('Alpine valleys within Middle Francia and Upper Burgundy.')],
  [1032, 'County of Savoy (Humbert Whitehands)', { savoy: R('County of Savoy', ['SAV']) }, APR('House of Savoy controls the Alpine passes around Chambéry.')],
  [1416, 'Duchy of Savoy (Amadeus VIII)', { savoy: R('Duchy of Savoy', ['SAV']) }, APR('Emperor Sigismund elevates Savoy to a sovereign duchy.')],
  [1720, 'Kingdom of Sardinia (Savoy)', { savoy: R('Savoy', ['SAV']) }, APR('House of Savoy rules Savoy and Piedmont from Turin.')],
  [1791, 'Eve of Revolutionary annexation', { savoy: R('Savoy', ['SAV']) }, APR('Final year before French Revolutionary armies annex Savoy (1792).')],
]);

// ---- 14. Genoese Corsica & Corsican Republic (844–1767) -----------------------------------------
const corsica = build({
  id: 'genoese-corsica',
  name: 'Corsica (Genoa & Paoli’s Republic)',
  nameAt: [
    [844, 'Medieval & Pisan Corsica'],
    [1284, 'Republic of Genoa (Corsica)'],
    [1755, 'Corsican Republic (Pasquale Paoli)'],
  ],
  color: '#0891b2',
  description: 'Mediterranean island ruled by Pisa and then the Republic of Genoa (from 1284), which proclaimed the Enlightenment’s first written-constitution Corsican Republic under Pasquale Paoli in 1755 before Genoa ceded Corsica to France in the 1768 Treaty of Versailles.',
  timelineItemIds: ['napoleon-empire', 'bourbon-monarchy'],
  confidence: APR('Corsica’s island outline is exact; the 1284, 1755 and 1768 dates are precisely documented.'),
  sources: [W('Corsican Republic'), W('History of Corsica'), EURATLAS, NE],
}, [
  [844, 'Early Medieval & Pisan Corsica', { corsica: R('Corsica', ['COR']) }, APR('Maritime Tuscia and Pisan rule over Corsica.')],
  [1284, 'Republic of Genoa (Battle of Meloria)', { corsica: R('Genoese Corsica', ['COR']) }, APR('Genoa defeats Pisa and takes control of Corsica.')],
  [1755, 'Corsican Republic (Pasquale Paoli)', { corsica: R('Corsican Republic', ['COR']) }, APR('Paoli’s constitutional republic governs Corsica from Corte.')],
  [1767, 'Eve of the Treaty of Versailles', { corsica: R('Corsican Republic', ['COR']) }, APR('Final year before Genoa transfers Corsica to France (1768).')],
]);

// ---- 15. West Francia → Kingdom of France → Republic → First Empire (844–1813) ------------------
const france = build({
  id: 'kingdom-of-france',
  name: 'Kingdom of France',
  nameAt: [
    [844, 'West Francia'],
    [987, 'Kingdom of France (Capetian)'],
    [1328, 'Kingdom of France (Valois)'],
    [1589, 'Kingdom of France (Bourbon)'],
    [1792, 'French First Republic'],
    [1804, 'First French Empire (Napoleon)'],
  ],
  color: '#1d4ed8',
  description: 'Born as West Francia in the 843 Treaty of Verdun and crowned under Hugh Capet in 987, the French monarchy expanded from the Île-de-France across Normandy and Anjou (1204), Languedoc (1271), Dauphiné (1349), Aquitaine (1453), Burgundy (1477), Provence (1481), Brittany (1532), Alsace (1648), Roussillon (1659), Franche-Comté & Artois (1678), Lorraine (1766), Corsica (1768) and Savoy (1792), through the French Revolution and Napoleon’s First Empire. Drawn inside metropolitan France through 1813.',
  timelineItemIds: ['frankish-kingdoms', 'capetian', 'valois-hundred-years', 'bourbon-monarchy', 'revolution-republic', 'napoleon-empire', 'fr-verdun-843', 'fr-hugh-capet-987', 'fr-angevin-philip-ii', 'fr-hundred-years-joan', 'fr-louis-xiv-versailles', 'fr-revolution-1789', 'fr-napoleon-code'],
  confidence: APR('Royal domain expansions, provincial unions, and Revolutionary/Napoleonic borders from 844 through 1813 are thoroughly documented.'),
  sources: [W('Kingdom of France'), W('West Francia'), W('French First Republic'), W('First French Empire'), PRICE, EURATLAS, NE],
}, [
  [844, 'West Francia (Charles the Bald)', { france: R('West Francia', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV']) }, APR('Western Carolingian realm established by the Treaty of Verdun (843).')],
  [879, 'Eve of separate Duchy of Burgundy', { france: R('West Francia', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV']) }, APR('Final year before Richard the Justiciar forms the Duchy of Burgundy.')],
  [880, 'West Francia without Burgundy', { france: R('West Francia', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV']) }, APR('West Francia centred on Paris, Reims, Orléans and Picardy.')],
  [910, 'Eve of the Treaty of Saint-Clair-sur-Epte', { france: R('West Francia', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV']) }, APR('Final year before Normandy is granted to Rollo (911).')],
  [911, 'West Francia after grant of Normandy', { france: R('West Francia', ['IDF', 'PIC', 'LOI', 'CHA', 'AUV']) }, APR('Carolingian West Francia without Normandy or Burgundy.')],
  [987, 'Hugh Capet & the Capetian Kingdom', { france: R('Kingdom of France', ['IDF', 'PIC', 'LOI', 'CHA', 'AUV']) }, APR('Hugh Capet crowned King of the Franks at Noyon.')],
  [1153, 'Eve of the Angevin Empire', { france: R('Kingdom of France', ['IDF', 'PIC', 'LOI', 'CHA', 'AUV']) }, APR('Final year before Henry Plantagenet’s accession unites Anjou with England.')],
  [1154, 'Capetian Royal Domain vs Angevin Empire', { france: R('Royal Domain & Champagne', ['IDF', 'PIC', 'CHA']), auvergne: R('Auvergne & Lyonnais', ['AUV']) }, APR('Louis VII holds the Île-de-France, Picardy, Champagne and Auvergne.')],
  [1203, 'Eve of Philip II Augustus’s conquests', { france: R('Royal Domain & Champagne', ['IDF', 'PIC', 'CHA']), auvergne: R('Auvergne & Lyonnais', ['AUV']) }, APR('Final year before Philip II breaks the Angevin Empire in France.')],
  [1204, 'Philip II conquers Normandy & Anjou', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV']) }, APR('Capetian crown annexes Normandy, Anjou, Maine and Touraine (confirmed at Bouvines 1214).')],
  [1270, 'Eve of Languedoc royal union', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV']) }, APR('Final year before County of Toulouse escheats to the crown.')],
  [1271, 'Languedoc joins the Royal Domain', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC']) }, APR('France reaches the Mediterranean coast across Languedoc.')],
  [1348, 'Eve of Dauphiné acquisition', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC']) }, APR('Valois France during the early Hundred Years’ War.')],
  [1349, 'Dauphiné acquired (Treaty of Romans)', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Dauphiné becomes the apanage of the French heir (the Dauphin).')],
  [1383, 'Eve of Burgundian Flanders', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Final year before Valois Burgundy absorbs Flanders and Artois.')],
  [1384, 'Valois France & Burgundian rivalry', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Armagnac–Burgundian rift weakens the Valois crown.')],
  [1418, 'Eve of Henry V’s conquest of Normandy', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Final year before English forces take Rouen.')],
  [1419, 'Kingdom of Bourges & Joan of Arc', { france: R('Kingdom of France', ['IDF', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Charles VII rallied by Joan of Arc at Orléans (1429) and crowned at Reims.')],
  [1449, 'Eve of the recovery of Normandy', { france: R('Kingdom of France', ['IDF', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Charles VII launches the campaign to expel English forces from Normandy.')],
  [1450, 'Normandy recovered (Battle of Formigny)', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Normandy restored to the French crown.')],
  [1452, 'Eve of the Battle of Castillon', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU']) }, APR('Final year before Bordeaux falls to Charles VII.')],
  [1453, 'End of the Hundred Years’ War (Aquitaine recovered)', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU', 'AQU']) }, APR('Battle of Castillon brings Bordeaux and Guyenne into France.')],
  [1476, 'Eve of Burgundian inheritance', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'AUV', 'OCC', 'DAU', 'AQU']) }, APR('Louis XI prepares to reclaim the Duchy of Burgundy.')],
  [1477, 'Duchy of Burgundy reclaimed', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU']) }, APR('Louis XI annexes Dijon and the Duchy of Burgundy after Nancy.')],
  [1480, 'Eve of Provençal union', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU']) }, APR('Final year before Provence passes to the French crown.')],
  [1481, 'Provence united with France', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO']) }, APR('Marseille and Provence join the Kingdom of France.')],
  [1531, 'Eve of the Union of Brittany', { france: R('Kingdom of France', ['IDF', 'NOR', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO']) }, APR('Renaissance France under Francis I.')],
  [1532, 'Brittany united (Edict of Union)', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO']) }, APR('Brittany permanently united with the French crown.')],
  [1589, 'Bourbon dynasty (Henry IV)', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO']) }, APR('Henry IV ends the Wars of Religion with the Edict of Nantes (1598).')],
  [1619, 'Eve of Béarn & Navarre union', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO']) }, APR('Final year before Louis XIII unites Béarn with France.')],
  [1620, 'Béarn & Lower Navarre united', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA']) }, APR('Pyrenean frontier consolidated under Louis XIII.')],
  [1647, 'Eve of the Peace of Westphalia', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA']) }, APR('Final year of the Thirty Years’ War.')],
  [1648, 'Alsace acquired (Peace of Westphalia)', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA']), alsace: R('French Alsace', ['ALS']) }, APR('France reaches the Upper Rhine in Alsace.')],
  [1658, 'Eve of the Treaty of the Pyrenees', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA']), alsace: R('French Alsace', ['ALS']) }, APR('Final year of the Franco-Spanish War.')],
  [1659, 'Roussillon acquired (Treaty of the Pyrenees)', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ROU']), alsace: R('French Alsace', ['ALS']) }, APR('Pyrenees established as the Franco-Spanish border.')],
  [1677, 'Eve of the Treaty of Nijmegen', { france: R('Kingdom of France', ['IDF', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ROU']), alsace: R('French Alsace', ['ALS']) }, APR('Final year before Louis XIV secures Franche-Comté and Artois.')],
  [1678, 'Louis XIV: Franche-Comté & Artois added', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']) }, APR('Treaty of Nijmegen brings Franche-Comté and French Flanders into France.')],
  [1765, 'Eve of Lorraine annexation', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']) }, APR('Enlightenment France under Louis XV.')],
  [1766, 'Lorraine annexed', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']) }, APR('Duchy of Lorraine formally incorporated on Stanisław’s death.')],
  [1767, 'Eve of Corsica transfer', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']) }, APR('Final year before Genoa cedes Corsica.')],
  [1768, 'Corsica acquired (Treaty of Versailles)', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']), corsica: R('Corsica', ['COR']) }, APR('Corsica incorporated into the Kingdom of France.')],
  [1791, 'Constitutional Monarchy & eve of First Republic', { france: R('Kingdom of France', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']), corsica: R('Corsica', ['COR']) }, APR('French Revolution abolishes feudal provinces in favour of départements.')],
  [1792, 'French First Republic & Savoy annexed', { france: R('French First Republic', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'SAV', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']), corsica: R('Corsica', ['COR']) }, APR('Republic proclaimed after Valmy; Savoy annexed.')],
  [1804, 'First French Empire (Napoleon Bonaparte)', { france: R('First French Empire', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'SAV', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']), corsica: R('Corsica', ['COR']) }, APR('Napoleon crowned Emperor of the French; Napoleonic Code promulgated.')],
  [1813, 'Napoleonic Wars (nations hand-off 1815)', { france: R('First French Empire', ['IDF', 'PIC', 'NOR', 'BRE', 'LOI', 'CHA', 'LOR', 'BUR', 'FRC', 'AUV', 'OCC', 'DAU', 'SAV', 'AQU', 'PRO', 'BEA', 'ALS', 'ROU']), corsica: R('Corsica', ['COR']) }, APR('Final pre-1815 keyframe before the 1815 nations layer takes over.')],
]);

export const francePolities = [
  brittany,
  normandy,
  aquitaine,
  toulouse,
  roussillon,
  bearn,
  burgundy,
  francheComte,
  spanishArtois,
  lorraine,
  alsace,
  provence,
  savoy,
  corsica,
  france,
];

export const franceShapeFixes = {};

const FR_TRIM_RINGS = [
  [[14.378,53.176],[14.389,53.132],[14.343,53.049],[14.145,52.96],[14.161,52.877],[14.124,52.851],[14.382,52.738],[14.49,52.651],[14.645,52.577],[14.609,52.518],[14.632,52.497],[14.54,52.422],[14.545,52.382],[14.607,52.276],[14.697,52.254],[14.686,52.121],[14.761,52.077],[14.699,51.992],[14.696,51.931],[14.596,51.842],[14.586,51.804],[14.634,51.769],[14.648,51.717],[14.72,51.676],[14.744,51.607],[14.713,51.567],[14.732,51.516],[14.911,51.469],[14.951,51.397],[14.964,51.328],[15.022,51.237],[14.955,51.064],[14.81,50.858],[14.982,50.859],[14.997,50.959],[14.961,50.993],[15.074,51.003],[15.108,50.981],[15.156,51.008],[15.17,50.978],[15.27,50.953],[15.253,50.914],[15.288,50.855],[15.341,50.832],[15.35,50.784],[15.442,50.8],[15.62,50.761],[16,50],[14,47],[10,46],[6.468,46.883],[6.675,46.993],[7.056,47.307],[7.027,47.388],[6.947,47.392],[7.022,47.468],[7.142,47.46],[7.227,47.389],[7.382,47.401],[7.604,47.561],[7.546,47.71],[7.649,47.96],[7.618,48.123],[7.775,48.323],[7.837,48.597],[8.107,48.783],[8.224,48.941],[7.94,49.064],[7.653,49.066],[7.425,49.195],[7.27,49.136],[7.086,49.171],[7.033,49.2],[6.922,49.236],[6.834,49.239],[6.797,49.18],[6.732,49.196],[8,53],[14,54],[14.399,53.202],[14.378,53.176]],
  [[14.782,54.035],[14.367,53.917],[14.21,53.938],[14.175,53.907],[14.275,53.831],[14.416,53.853],[14.363,53.879],[14.438,53.899],[14.441,53.87],[14.631,53.852],[14.624,53.77],[14.576,53.77],[14.545,53.704],[14.576,53.66],[14.624,53.653],[14.596,53.601],[14.512,53.666],[14.415,53.682],[14.294,53.749],[14.261,53.656],[14.297,53.598],[14.304,53.508],[14.36,53.444],[14.4,53.3],[14.442,53.252],[14.378,53.176],[14.389,53.132],[14.343,53.049],[14.145,52.96],[14.161,52.877],[14.124,52.851],[14.382,52.738],[14.49,52.651],[14.645,52.577],[14.609,52.518],[14.632,52.497],[14.54,52.422],[14.545,52.382],[14.607,52.276],[14.697,52.254],[14.686,52.121],[14.761,52.077],[14.699,51.992],[14.696,51.931],[14.596,51.842],[14.586,51.804],[14.634,51.769],[14.648,51.717],[14.72,51.676],[14.744,51.607],[14.713,51.567],[14.732,51.516],[14.911,51.469],[14.951,51.397],[14.964,51.328],[15.022,51.237],[14.955,51.064],[14.81,50.858],[14.982,50.859],[14.997,50.959],[14.961,50.993],[15.074,51.003],[15.108,50.981],[15.156,51.008],[15.17,50.978],[15.27,50.953],[15.253,50.914],[15.288,50.855],[15.341,50.832],[15.35,50.784],[15.442,50.8],[15.642,50.756],[15.684,50.731],[15.767,50.744],[15.848,50.675],[15.941,50.688],[15.993,50.649],[15.982,50.604],[16.087,50.647],[16.175,50.624],[16.219,50.659],[16.332,50.644],[16.417,50.587],[16.383,50.514],[16.303,50.496],[16.19,50.424],[16.262,50.364],[16.334,50.372],[16.371,50.318],[16.438,50.298],[16.535,50.208],[16.584,50.127],[16.701,50.095],[16.818,50.187],[16.881,50.192],[16.96,50.232],[17.008,50.21],[16.988,50.285],[16.927,50.319],[16.866,50.408],[16.944,50.42],[17.176,50.381],[17.211,50.336],[17.317,50.319],[17.335,50.27],[17.44,50.243],[17.469,50.266],[17.606,50.258],[17.684,50.312],[17.735,50.289],[17.738,50.202],[17.589,50.163],[17.633,50.106],[17.732,50.095],[17.763,50.025],[17.839,49.974],[18,50],[16,46],[10,45],[7,45.6],[6.987,45.659],[6.827,45.737],[6.83,45.802],[6.955,45.829],[7.042,45.903],[6.938,46.069],[6.899,46.115],[6.808,46.168],[6.855,46.255],[6.787,46.351],[6.816,46.405],[6.552,46.487],[6.295,46.423],[6.194,46.337],[6.234,46.247],[6.099,46.169],[5.989,46.162],[6.098,46.217],[6.164,46.348],[6.099,46.424],[6.171,46.536],[6.444,46.735],[6.471,46.922],[6.675,46.993],[7.056,47.307],[7.027,47.388],[6.947,47.392],[7.022,47.468],[7.142,47.46],[7.227,47.389],[7.382,47.401],[7.604,47.561],[7.546,47.71],[7.649,47.96],[7.618,48.123],[7.775,48.323],[7.837,48.597],[8.107,48.783],[8.224,48.941],[7.94,49.064],[7.653,49.066],[7.425,49.195],[7.27,49.136],[7.086,49.171],[7.033,49.2],[6.922,49.236],[6.834,49.239],[6.797,49.18],[6.518,49.455],[6.2,49.528],[5.965,49.473],[5.879,49.516],[7,54],[15,55],[15.497,54.172],[14.782,54.035]],
  [[14.576,53.77],[14.545,53.704],[14.576,53.66],[14.624,53.653],[14.596,53.601],[14.512,53.666],[14.415,53.682],[14.294,53.749],[14.261,53.656],[14.297,53.598],[14.304,53.508],[14.36,53.444],[14.4,53.3],[14.442,53.252],[14.378,53.176],[14.389,53.132],[14.343,53.049],[14.145,52.96],[14.161,52.877],[14.124,52.851],[14.382,52.738],[14.49,52.651],[14.645,52.577],[14.609,52.518],[14.632,52.497],[14.54,52.422],[14.545,52.382],[14.607,52.276],[14.697,52.254],[14.686,52.121],[14.761,52.077],[14.699,51.992],[14.696,51.931],[14.596,51.842],[14.586,51.804],[14.634,51.769],[14.648,51.717],[14.72,51.676],[14.744,51.607],[14.713,51.567],[14.732,51.516],[14.911,51.469],[14.951,51.397],[14.964,51.328],[15.022,51.237],[14.955,51.064],[14.81,50.858],[14.982,50.859],[14.997,50.959],[14.961,50.993],[15.074,51.003],[15.108,50.981],[15.156,51.008],[15.17,50.978],[15.27,50.953],[15.253,50.914],[15.288,50.855],[15.341,50.832],[15.35,50.784],[15.442,50.8],[15.642,50.756],[15.684,50.731],[15.767,50.744],[15.848,50.675],[15.941,50.688],[15.993,50.649],[15.982,50.604],[16.087,50.647],[16.175,50.624],[16.219,50.659],[16.332,50.644],[16.417,50.587],[16.383,50.514],[16.303,50.496],[16.19,50.424],[16.262,50.364],[16.334,50.372],[16.371,50.318],[16.438,50.298],[16.535,50.208],[16.584,50.127],[16.701,50.095],[16.818,50.187],[16.881,50.192],[16.96,50.232],[17.008,50.21],[16.988,50.285],[16.927,50.319],[16.866,50.408],[16.944,50.42],[17.176,50.381],[17.211,50.336],[17.317,50.319],[17.335,50.27],[17.44,50.243],[17.469,50.266],[17.606,50.258],[17.684,50.312],[17.735,50.289],[17.738,50.202],[17.589,50.163],[17.633,50.106],[17.732,50.095],[17.763,50.025],[17.839,49.974],[18,50],[14,46],[8,45],[7.132,45.289],[7.186,45.383],[7.011,45.529],[6.993,45.646],[6.827,45.737],[6.83,45.802],[6.955,45.829],[7.042,45.903],[6.938,46.069],[6.899,46.115],[6.808,46.168],[6.855,46.255],[6.787,46.351],[6.816,46.405],[6.552,46.487],[6.295,46.423],[6.194,46.337],[6.234,46.247],[6.099,46.169],[5.989,46.162],[6.098,46.217],[6.164,46.348],[6.099,46.424],[6.171,46.536],[6.444,46.735],[6.471,46.922],[6.675,46.993],[7.056,47.307],[7.027,47.388],[6.947,47.392],[7.022,47.468],[7.142,47.46],[7.227,47.389],[7.382,47.401],[7.604,47.561],[7.546,47.71],[7.649,47.96],[7.618,48.123],[7.775,48.323],[7.837,48.597],[8.107,48.783],[8.224,48.941],[7.94,49.064],[7.653,49.066],[7.425,49.195],[7.27,49.136],[7.086,49.171],[7.033,49.2],[6.922,49.236],[6.834,49.239],[6.797,49.18],[6.518,49.455],[8,53],[14.629,53.829],[14.624,53.77],[14.576,53.77]],
  [[-6.5,43.8],[-2,43.5],[-1.779,43.418],[-1.827,43.343],[-1.636,43.221],[-1.555,43.252],[-1.439,43.221],[-1.453,43.151],[-1.507,43.105],[-1.48,43.026],[-1.37,43.003],[-1.324,43.068],[-1.16,42.978],[-0.783,42.92],[-0.761,42.864],[-0.585,42.748],[-0.305,42.8],[-0.181,42.769],[-0.145,42.703],[-0.05,42.657],[0.164,42.694],[0.261,42.643],[1.5,42.2],[3,41.5],[2.5,38.5],[-0.5,36.8],[-5,36],[-8.5,36.2],[-9.5,36.5],[-9.2,42.5],[-6.5,43.8]],
  [[5.5,53.8],[7.2,53.5],[7.5,51],[5.5,50.2],[3.66,50.44],[3.632,50.495],[3.296,50.554],[3.261,50.703],[3.5,53.5],[5.5,53.8]],
];
export const FR_TRIMS = {"holy-roman-empire":{"central-europe-hre":{"980":{"sum":42414.2095,"ring":0},"1049":{"sum":42414.2095,"ring":0},"1050":{"sum":96429.9452,"ring":1},"1249":{"sum":96429.9452,"ring":1},"1250":{"sum":96429.9452,"ring":1}},"frankish-east":{"1250":{"sum":87532.1524,"ring":2}}},"spanish-empire":{"iberia":{"1492":{"sum":5336.1,"ring":3},"1518":{"sum":5336.1,"ring":3},"1519":{"sum":5336.1,"ring":3},"1521":{"sum":5336.1,"ring":3},"1530":{"sum":5336.1,"ring":3},"1535":{"sum":5336.1,"ring":3},"1550":{"sum":5336.1,"ring":3},"1700":{"sum":5336.1,"ring":3},"1800":{"sum":5336.1,"ring":3},"1815":{"sum":5336.1,"ring":3}}},"dutch-republic":{"low-countries":{"1600":{"sum":4968.2,"ring":4},"1650":{"sum":4968.2,"ring":4},"1700":{"sum":4968.2,"ring":4}}}};
// Drop viking-age::normandy (900-1059) and french-colonial::frankish-west (1700-1814; overseas
// regions caribbean + west-africa-coast stay completely untouched).
export const FR_DROPPED = [
  ['viking-age', 'normandy', 900, 1059],
  ['french-colonial', 'frankish-west', 1700, 1814],
];
const FR_HOLDS = {};
// Tight edgeGrace on frankish-empire so 843 hands off cleanly to 844 West Francia with 0 overlap.
const FR_GRACE = { 'frankish-empire': 1 };
const checksum = (ring) => ring.reduce((s, [x, y]) => s + x * 7 + y * 13, 0);
const copyRegion = (r) => (typeof r === 'string' ? r : { ...r, ring: r.ring && r.ring.map((q) => [...q]) });
const rid = (q) => (typeof q === 'string' ? q : q.id);

export function applyFranceShapeFixes(entities, resolveRegionRing) {
  for (const [id, g] of Object.entries(FR_GRACE)) {
    const ent = entities.find((x) => x.id === id);
    if (!ent) throw new Error(`france fixes: no entity ${id}`);
    ent.edgeGrace = g;
  }
  for (const [id, region, from, to] of FR_DROPPED) {
    const ent = entities.find((x) => x.id === id);
    if (!ent || !ent.overlays.some((o) => o.regions.some((q) => rid(q) === region))) throw new Error(`france fixes: ${id} has no ${region} region`);
    for (const o of ent.overlays) {
      if (o.year < from || o.year > to) continue;
      o.regions = o.regions.filter((q) => rid(q) !== region);
      if (!o.regions.length) throw new Error(`france fixes: ${id} ${o.year} would have no region`);
    }
  }
  for (const [id, regions] of Object.entries(FR_TRIMS)) {
    const ent = entities.find((x) => x.id === id);
    if (!ent) throw new Error(`france fixes: no entity ${id}`);
    for (const [region, rings] of Object.entries(regions)) {
      for (const [y, { sum, ring }] of Object.entries(rings)) {
        const kf = ent.overlays.find((o) => o.year === Number(y));
        const r = kf?.regions.find((q) => rid(q) === region);
        const old = r ? resolveRegionRing(r) : null;
        if (!old || Math.abs(checksum(old) - sum) > 1e-3) throw new Error(`france fixes: ${id} ${region} ${y} changed — regenerate the trim`);
        const named = typeof r === 'string' ? { id: r, name: r.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) } : r;
        kf.regions = kf.regions.map((q) => (q === r ? { ...named, ring: ensureClockwise(FR_TRIM_RINGS[ring]) } : q));
      }
    }
  }
  for (const [id, years] of Object.entries(FR_HOLDS)) {
    const ent = entities.find((x) => x.id === id);
    for (const [y, from] of Object.entries(years)) {
      const src = ent?.overlays.find((o) => o.year === from);
      if (!src || ent.overlays.some((o) => o.year === Number(y))) throw new Error(`france fixes: ${id} cannot hold ${from} to ${y}`);
      ent.overlays.push({ ...src, year: Number(y), regions: src.regions.map(copyRegion) });
    }
    ent.overlays.sort((a, b) => a.year - b.year);
  }
}
