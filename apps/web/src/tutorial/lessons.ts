import type { Action } from '@regolith/engine';
import { buildLesson, type Fight, type Lesson, type LessonDef } from './script';
import { HOME, mech, REFINERY } from './stage';

/**
 * The demo's lessons, in the order a newcomer needs them: what wins, how a cube is placed, what a turn is, then
 * what gets in the way and how to deal with it, and the mechs' abilities last, once the words they use (attack,
 * refit, move) have been taught. Each starts from its own laid-out position on the training ground (stage.ts) and
 * plays real actions through the engine (script.ts): the board is the game's own, so what is taught here is what
 * the game does. Positions are `[row, column]` on that board; see stage.ts for the objectives and `RULES.md` for
 * the rules a caption states.
 *
 * Each thing is said once. A rule is taught by a picture (pictures.tsx), which carries its own words; a board beat
 * after it shows something the picture can't (the game's own screen, or the rule meeting another one), never the
 * same thing again. `**bold**` is what to take away.
 */

const at = (r: number, c: number) => ({ r, c });
const move = (die: string, r: number, c: number): Action => ({ type: 'move', die, to: at(r, c) });
const attack = (die: string, target: string, wins: Fight['wins']): Fight => ({ act: { type: 'attack', die, target }, wins });
const resolve: Action = { type: 'resolveCombat' };
const advance: Action = { type: 'advance', move: true };
const claim: Action = { type: 'claim', objective: REFINERY };

const you = (i: number) => mech('you', i);
const foe = (i: number) => mech('foe', i);

const goal: LessonDef = {
  id: 'goal',
  title: 'The goal',
  blurb: 'What wins the game',
  beats: [{ picture: 'goal' }],
};

const claiming: LessonDef = {
  id: 'claim',
  title: 'Claiming',
  blurb: 'Mechs that add up place a cube',
  beats: [{ picture: 'lineup' }, { picture: 'sum' }, { picture: 'room' }],
};

/** A turn on the practice map: the 3 walks up to the 5, and the two claim the Refinery. Every action spent. */
const turn: LessonDef = {
  id: 'turn',
  title: 'Your turn',
  blurb: 'Three actions to move and claim',
  setup: {
    you: [
      [3, 2, 5],
      [2, 2, 3],
    ],
  },
  hud: ['actions', 'cubes'],
  beats: [
    { picture: 'turn' },
    { picture: 'reach' },
    {
      say: 'On the board, the **dots** show where our 3 can go: never through objectives or mechs.',
      show: { pick: you(1), objectives: { [HOME.you]: 'Your home', [HOME.foe]: 'Rival’s home', [REFINERY]: 'Needs 8' } },
    },
    {
      say: 'One move puts it beside the 5: **5 + 3 = 8**.',
      show: { objectives: { [REFINERY]: 'Needs 8' }, look: [you(0), you(1)] },
      play: [move(you(1), 3, 3)],
      then: { claim: REFINERY, look: [you(0), you(1)] },
    },
    {
      say: 'Then **claim**: all **3** actions spent.',
      show: { claim: REFINERY },
      play: [claim],
      then: { objectives: { [REFINERY]: 'Our cube' } },
    },
  ],
};

const fight: LessonDef = {
  id: 'fight',
  title: 'Fighting',
  blurb: 'Lower totals win',
  beats: [{ picture: 'fight' }, { picture: 'outcome' }],
};

/** Zones in a picture; then, on the board, a contested Refinery cleared by a fight and claimed in the same turn. */
const blocking: LessonDef = {
  id: 'blocking',
  title: 'Blocking',
  blurb: 'Enemy mechs get in the way',
  setup: {
    you: [
      [3, 2, 5],
      [4, 3, 3],
    ],
    foe: [[3, 3, 6]],
  },
  hud: ['actions', 'cubes'],
  beats: [
    { picture: 'zone' },
    {
      say: 'The same **8** again, but their 6 on the perimeter **contests** it: no claim while it’s there.',
      show: { objectives: { [REFINERY]: 'Contested' }, look: [foe(0)] },
    },
    {
      say: 'So our 3 attacks it…',
      show: { pick: you(1), objectives: { [REFINERY]: 'Contested' } },
      play: [attack(you(1), foe(0), 'attacker')],
    },
    {
      say: '…wins, and steps in: still **8**, and now we can claim.',
      play: [resolve, advance, claim],
      then: { objectives: { [REFINERY]: 'Our cube' } },
    },
  ],
};

/** Power in a picture; then, on the board, the win that makes 6, and a cube placed where a claim couldn't go. */
const takeover: LessonDef = {
  id: 'takeover',
  title: 'Take Over',
  blurb: 'Power places a cube for free',
  setup: {
    you: [[2, 2, 2]],
    foe: [
      [2, 3, 5],
      [4, 3, 4],
    ],
    power: { you: 5 },
  },
  hud: ['power', 'cubes'],
  beats: [
    { picture: 'power' },
    {
      say: 'Our Power is **5**. One more win…',
      show: { look: [you(0), foe(0)], objectives: { [REFINERY]: 'Contested' } },
      play: [attack(you(0), foe(0), 'attacker')],
      then: { look: [you(0), foe(0)], objectives: { [REFINERY]: 'Contested' } },
    },
    {
      say: '…makes **6**: a cube on **any** objective with room, even a **contested** one. Power resets to **1**.',
      show: { objectives: { [REFINERY]: 'Contested' } },
      play: [resolve, advance, { type: 'takeOver', objective: REFINERY }],
      then: { objectives: { [REFINERY]: 'Our cube, though contested' } },
    },
  ],
};

const salvage: LessonDef = {
  id: 'salvage',
  title: 'Drop and Refit',
  blurb: 'Bringing mechs back, changing their number',
  beats: [{ picture: 'drop' }, { picture: 'refit' }],
};

const abilities: LessonDef = {
  id: 'abilities',
  title: 'Abilities',
  blurb: 'What each kind of mech can do',
  beats: [
    { picture: 'mech1' },
    { picture: 'mech2' },
    { picture: 'mech3' },
    { picture: 'mech4' },
    { picture: 'mech5' },
    { picture: 'mech6' },
  ],
};

const defs: LessonDef[] = [goal, claiming, turn, fight, blocking, takeover, salvage, abilities];

let built: Lesson[] | undefined;

/** The lessons, played through the engine on first use. */
export function lessons(): Lesson[] {
  return (built ??= defs.map(buildLesson));
}
