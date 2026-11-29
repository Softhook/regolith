import type { Rng } from './rng';

/** Syllables for objectives' made-up names, e.g. "Thalassa Prime". Plain ASCII, so any font can set them. */
const START = [
  'Ka',
  'Ve',
  'Tha',
  'Or',
  'Ny',
  'Hal',
  'Mer',
  'Se',
  'Au',
  'Te',
  'Ca',
  'Ix',
  'Zo',
  'El',
  'Ry',
  'Vo',
  'Sol',
  'Ar',
  'Ely',
  'Que',
  'Dra',
  'Pho',
  'Ker',
  'Lu',
];
const MIDDLE = ['', '', 'la', 'ri', 'the', 'no', 'va', 'lo', 'dra', 'si', 'ne', 'ro', 'ca', 'phe'];
const END = ['ssa', 'x', 'on', 'is', 'ar', 'ia', 'os', 'um', 'eth', 'yn', 'ara', 'or', 'ion', 'ae', 'ix'];
const SUFFIX = ['', '', '', '', ' Prime', ' II', ' III', ' IV', ' VI', ' Minor', ' Major'];
/** A made-up name for an objective: the game names each objective by its tile's. */
export const objectiveName = (r: Rng): string => r.pick(START) + r.pick(MIDDLE) + r.pick(END) + r.pick(SUFFIX);
