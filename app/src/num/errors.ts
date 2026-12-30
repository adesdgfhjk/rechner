// Fehlercodes mit Anzeigetexten wörtlich nach HB S. 74–78 (Spezifikation 02, 2.7)
export const ERR_TEXT = {
  ARGUMENT: ['Argument'],
  BAD_GUESS: ['Bad Guess'],
  HIGHEST_DEG: ['Highest degree', 'coefficient', 'cannot be zero.'], // HB S. 69
  NO_SOLUTION: ['No sign change', 'found.', 'Try new guess.'], // IMG_6157
  MAX_ITER: ['Max iterations', 'reached.', 'Try new guess.'], // HB S. 77
  SINGULARITY: ['Singularity'], // HB S. 78 nennt nur das deutsche Wort „Singularität“; englischer Text angenommen
  INVALID_EQ: ['Invalid', 'equation'], // HB S. 76
  CHANGE_MODE: ['Change mode', 'to DEC.'], // HB S. 74–75
  FREQUENCY: ['Frequency:', 'Enter FREQ≥0'], // HB S. 76
  PROBABILITY: ['Probability:', 'Enter 0≤p≤1'], // HB S. 77
  MEAN: ['Mean:', 'Enter mu>0'], // HB S. 77
  STEP0: ['Step size must', 'not be 0.'], // HB S. 78
  BREAK: ['Break'],
  DIM_MISMATCH: ['Dimension', 'mismatch'],
  DIV0: ['Division', 'by 0'],
  DOMAIN: ['Domain'],
  TOO_LONG: ['Expression', 'is too long'],
  STATISTICS: ['Statistics'], // Statistik mit leerer oder unpassender Liste (IMG_5210)
  FORMULA: ['Formula'], // Listenformel verweist auf die eigene Liste (IMG_5201)
  INPUT_NNINT: ['Input must be', 'non-negative', 'Integer'], // HB S. 68, 76
  TRIALS: ['TRIALS:', 'Enter 0≤n≤49'], // HB S. 70
  BOUNDS: ['Bounds:', 'Enter', 'LOWER≤UPPER'], // HB S. 66, 74
  AREA: ['Enter 0≤area≤1'], // HB S. 67
  SIGMA: ['Enter sigma>0'], // HB S. 67
  INPUT_REAL: ['Input', 'must be Real'],
  DATA_TYPE: ['Invalid', 'data type'],
  INVALID_DIM: ['Invalid', 'dimension'], // IMG_6156
  INVALID_FUNC: ['Invalid', 'function'],
  LIST_DIM: ['List Dimension', '1≤dim(list)≤50'], // IMG_5200
  MEMORY: ['Memory limit', 'reached'],
  OP_UNDEFINED: ['[2nd] [set op]:', 'Operation', 'is not defined.'],
  OVERFLOW: ['Overflow'],
  SINGULAR: ['Singular', 'matrix'],
  SYNTAX: ['Syntax'],
  TOLERANCE: ['Tolerance', 'not met'],
  UNDEFINED: ['Undefined'],
} as const;
export type ErrCode = keyof typeof ERR_TEXT;

export class CalcError extends Error {
  constructor(readonly code: ErrCode, readonly pos?: number) { super(code); }
}
