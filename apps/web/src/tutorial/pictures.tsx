import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActionHex, AtomicIcon } from '../components/Card';
import {
  Arrow,
  CubeIcon,
  Diagram,
  Dots,
  DieFace,
  DieIcon,
  Glow,
  Note,
  Path,
  ObjectiveIcon,
  ObjectiveMarks,
  Mech,
  Tile,
  around,
  flower,
  within,
  type At,
} from '../rulebook/diagrams';
import { GoalAnimation, MechKey, MechKeys, MechProfile } from '../rulebook/concepts';
import { reading } from './reading';

/**
 * The tutorial's pictures: one idea per screen, drawn with the game's own artwork and played once through, a
 * step at a time, with a line of words under each step. A picture is its steps (how long each is held and
 * what it says) and a drawing of each step, kept together here so changing one means looking in one place.
 * Every step is held at least as long as its words take to read (reading.ts). Without motion the steps still
 * follow one another, each drawn still (the animations are off: rulebook.css).
 *
 * To add one: write its `Picture` below and list it in `PICTURES`; a lesson then shows it as `{ picture: name }`.
 */

interface Step {
  /** How long the step is held at least, in ms: the drawing's pace. Words are always given time to be read. */
  hold: number;
  /** What it says, under the drawing; `**bold**` is what to take away. Empty for a drawing that says it all. */
  say: string;
}

interface Picture {
  steps: readonly Step[];
  /** The drawing at step `s`, counted from 0. */
  draw: (s: number) => ReactNode;
}

/**
 * The steps, held long enough to read: steps in a row under the same words share their time, and the last of
 * them is held on until those words have had the time they need.
 */
function readable(steps: readonly Step[]): Step[] {
  const out = steps.map((s) => ({ ...s }));
  for (let i = 0; i < out.length;) {
    let j = i;
    let held = 0;
    while (j < out.length && out[j].say === out[i].say) held += out[j++].hold;
    if (out[i].say) out[j - 1].hold += Math.max(0, reading(out[i].say) - held);
    i = j;
  }
  return out;
}

const picture = (steps: readonly Step[], draw: Picture['draw']): Picture => ({ steps: readable(steps), draw });

/** Steps under the same words, held `holds` ms each: the drawing moves on while the words stay. */
const under = (say: string, holds: readonly number[]): Step[] => holds.map((hold) => ({ hold, say }));

/** The step a picture is at: on to the next after the time held, while playing; `onEnd` once the last has been held. */
function useStep(steps: readonly Step[], playing: boolean, onEnd?: () => void): number {
  const [step, setStep] = useState(0);
  const end = useRef(onEnd);
  useEffect(() => {
    end.current = onEnd;
  });
  const last = steps.length - 1;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => (step === last ? end.current?.() : setStep(step + 1)), steps[step].hold);
    return () => window.clearTimeout(t);
  }, [step, playing, steps, last]);
  return step;
}

/** Words with `**bold**` set in bold. */
export function Words({ text }: { text: string }) {
  return (
    <>
      {text.split('**').map((part, i) => (
        <Fragment key={i}>{i % 2 ? <b>{part}</b> : part}</Fragment>
      ))}
    </>
  );
}

const at = (r: number, c: number): At => [r, c];
/** The tile's middle, as in the manual's diagrams. */
const HERE = at(0, 0);

// ------------------------------------------------------------------ the mechs

const LINEUP = picture([{ hold: 0, say: 'Your **mechs** are dice. Each number, **1 to 6**, is a different kind.' }], () => <MechKeys />);

// ------------------------------------------------------------------ the map

/** The objectives lit at each step: the 7, then the bigger ones one at a time, then all four. */
const ROOM_LIT = [7, 8, 9, 10, 10];

const ROOM = picture(
  [
    { hold: 0, say: 'A **7** holds **one** cube: claim it first, and nobody else can.' },
    ...under('Bigger ones hold more, up to **4** on a **10**.', [700, 700, 1500]),
    { hold: 0, say: 'But each holds only **one** of yours, so you need **several** objectives.' },
  ],
  (s) => (
    <div
      className="mn-sizes mn-sizes-big"
      role="img"
      aria-label="A 7 holds 1 cube, an 8 holds 2, a 9 holds 3 and a 10 holds 4, at most one of each player's."
    >
      {[7, 8, 9, 10].map((n) => (
        <div key={n} className={n <= ROOM_LIT[s] ? 'on' : 'off'}>
          <ObjectiveIcon n={n} size={80} />
          <span className="mn-spaces">
            {Array.from({ length: n - 6 }, (_, i) => (
              <CubeIcon key={i} size={18} empty />
            ))}
          </span>
          <small>{`holds ${n - 6}`}</small>
        </div>
      ))}
    </div>
  ),
);

const RING = around(HERE);

// ------------------------------------------------------------------ the turn

const MOVES = [
  ['Move', 1],
  ['Attack', 1],
  ['Drop', 1],
  ['Refit', 1],
  ['Claim', 2],
] as const;

/** A turn's 3 actions, and what each action costs: Claim lit up, the one that costs 2. */
const TURN = picture(
  [
    { hold: 0, say: 'Each turn you have **3 actions**.' },
    { hold: 0, say: 'A **claim** costs **2**. Everything else costs **1**.' },
  ],
  (s) => {
    const [name, cost] = s ? MOVES[MOVES.length - 1] : [undefined, 3];
    return (
      <div className="mn-turn">
        <div className="mn-actionbar mn-spend" role="img" aria-label={name ? `${name} costs ${cost}` : '3 actions'}>
          {Array.from({ length: cost }, (_, i) => (
            <ActionHex key={`${name}${i}`} size={56} />
          ))}
        </div>
        <div className="mn-chips">
          {MOVES.map(([n, c]) => (
            <span key={n} className={n === name ? 'mn-chip on' : name ? 'mn-chip off' : 'mn-chip'}>
              <b>{n}</b>
              <i>
                {Array.from({ length: c }, (_, i) => (
                  <ActionHex key={i} size={14} />
                ))}
              </i>
            </span>
          ))}
        </div>
      </div>
    );
  },
);

/** Open ground three steps all round a lone mech: nothing in its way, so only the steps are on show. */
const FIELD = within(3);
const WALK = [HERE, at(0, 1), at(0, 2), at(0, 3)];

const REACH = picture(
  [
    { hold: 0, say: 'A mech **moves** up to **3** spaces.' },
    { hold: 0, say: 'The **1** moves just **1**.' },
    ...under('Each mech moves **once** a turn.', [900, 900, 1500]),
  ],
  (s) => {
    // A 2 reaches 3 and a 1 reaches 1; then the 2 walks along WALK, one space a step.
    const v = s === 1 ? 1 : 2;
    const walked = Math.max(0, s - 1);
    return (
      <Diagram cells={FIELD} scale={1.9} label="A 2 reaches 3 spaces; a 1 reaches only 1.">
        <Glow cells={FIELD} tone="plain" />
        {s < 2 && <Dots cells={within(s === 0 ? 3 : 1).filter((p) => p[0] || p[1])} />}
        {walked > 0 && (
          <>
            <Mech at={HERE} v={v} ghost />
            <Dots cells={WALK.slice(walked + 1)} />
            <Path cells={WALK.slice(0, walked + 1)} />
          </>
        )}
        <Mech at={WALK[walked]} v={v} />
      </Diagram>
    );
  },
);

// ------------------------------------------------------------------ claiming

interface Sum {
  mine: readonly (readonly [At, number])[];
  /** What the sum is and whether it counts. */
  result?: { ok: boolean; text: string };
  claimed?: boolean;
}

const SIX: readonly [At, number] = [at(-1, 0), 6];
const THREE: readonly [At, number] = [at(0, 1), 3];
const TWO: readonly [At, number] = [at(1, 0), 2];

/** The perimeter's six spaces light up one at a time, before any mech arrives. */
const RING_STEPS = 6;

const SUMS: Sum[] = [
  ...Array.from({ length: RING_STEPS }, (): Sum => ({ mine: [] })),
  { mine: [] },
  { mine: [SIX], result: { ok: false, text: 'not enough' } },
  { mine: [SIX, THREE, TWO], result: { ok: false, text: 'too many: no claim' } },
  { mine: [SIX, THREE], result: { ok: true, text: 'exactly 9' } },
  { mine: [SIX, THREE], result: { ok: true, text: 'claimed' }, claimed: true },
];

const SUM = picture(
  [
    ...under('The six spaces round an objective are its **perimeter**.', [450, 450, 450, 450, 450, 1500]),
    { hold: 0, say: 'To **claim** it, your mechs there must total **exactly** its number.' },
    { hold: 0, say: 'This is a **9**. One 6: not enough.' },
    { hold: 0, say: 'A 3 and a 2 join: 11, too many. **Every** mech there counts.' },
    { hold: 0, say: 'Move the 2 off: 6 + 3 = **9**.' },
    { hold: 0, say: '**Claim** it: one of your cubes goes on.' },
  ],
  (s) => {
    const { mine, result, claimed } = SUMS[s];
    const total = mine.reduce((n, [, v]) => n + v, 0);
    const ring = s < RING_STEPS;
    return (
      <div className="mn-sumscene">
        <Diagram cells={flower(HERE)} scale={2.3} label="A 9 and the mechs on its perimeter.">
          <Tile id="p9-01" at={HERE} />
          <Glow cells={ring ? RING.slice(0, s + 1) : RING} />
          <ObjectiveMarks at={HERE} n={9} cubes={claimed ? ['you'] : []} />
          {mine.map(([p, v]) => (
            <Mech key={p.join()} at={p} v={v} />
          ))}
        </Diagram>
        {/* The sum waits until there is a claim to talk about, holding its place so the drawing doesn't jump. */}
        <div className="mn-sum-eq" style={ring ? { visibility: 'hidden' } : undefined}>
          <div className="mn-eq" aria-label={`${total}`}>
            {mine.length === 0 && <span className="mn-eq-none">no mechs yet</span>}
            {mine.map(([p, v], i) => (
              <Fragment key={p.join()}>
                {i > 0 && <b>+</b>}
                <DieIcon v={v} size={40} />
              </Fragment>
            ))}
            <b>=</b>
            <span className={result ? (result.ok ? 'mn-total win' : 'mn-total no') : 'mn-total'}>{total}</span>
            <b>needs</b>
            <ObjectiveIcon n={9} size={34} />
          </div>
          <div className={result ? (result.ok ? 'mn-eq-result mn-ok' : 'mn-eq-result mn-no') : 'mn-eq-result'}>{result?.text ?? ' '}</div>
        </div>
      </div>
    );
  },
);

// ------------------------------------------------------------------ fighting

interface Roll {
  mech: number;
  die?: number;
}
interface Fight {
  a: Roll;
  d: Roll;
  win?: 'a' | 'd';
  atomic?: boolean;
}
/** One fight, our 2 against their 4, rolled and then rolled again to show a tie and an atomic. */
const FIGHTS: Fight[] = [
  { a: { mech: 2 }, d: { mech: 4 } },
  { a: { mech: 2 }, d: { mech: 4 } },
  { a: { mech: 2, die: 3 }, d: { mech: 4 } },
  { a: { mech: 2, die: 3 }, d: { mech: 4, die: 2 } },
  { a: { mech: 2, die: 3 }, d: { mech: 4, die: 2 }, win: 'a' },
  { a: { mech: 2, die: 3 }, d: { mech: 4, die: 1 }, win: 'a' },
  { a: { mech: 2, die: 5 }, d: { mech: 4, die: 2 }, win: 'd', atomic: true },
  { a: { mech: 2, die: 1 }, d: { mech: 4, die: 2 }, win: 'a', atomic: true },
];

function FightSide({ role, roll, win, lose }: { role: 'Attacker' | 'Defender'; roll: Roll; win: boolean; lose: boolean }) {
  const atk = role === 'Attacker';
  const total = roll.die === undefined ? undefined : roll.mech + roll.die;
  return (
    <div className={`${atk ? 'mn-side mn-you-side' : 'mn-side mn-foe-side'}${lose ? ' lose' : ''}`}>
      <small>{role}</small>
      <div className="mn-eq">
        <span className="mn-eq-part">
          <DieIcon v={roll.mech} kind={atk ? 'you' : 'foe'} size={46} />
          <i>mech</i>
        </span>
        <b>+</b>
        <span className="mn-eq-part">
          {roll.die === undefined ? (
            <span className="mn-slot">?</span>
          ) : (
            <span className="mn-roll" key={roll.die}>
              <DieIcon v={roll.die} kind={atk ? 'atk' : 'def'} size={46} />
            </span>
          )}
          <i>{atk ? 'attack' : 'defence'} die</i>
        </span>
        <b>=</b>
        <span className={win ? 'mn-total win' : 'mn-total'}>{total ?? ''}</span>
      </div>
    </div>
  );
}

const FIGHT = picture(
  [
    { hold: 0, say: 'A mech **attacks** by moving into an enemy, using its move.' },
    { hold: 0, say: 'Each side rolls a die and adds its mech’s number.' },
    { hold: 0, say: 'Our 2 rolls a 3: **5**.' },
    { hold: 0, say: 'Their 4 rolls a 2: **6**.' },
    { hold: 0, say: 'The **lower** total wins: 5 beats 6.' },
    { hold: 0, say: 'A tie, 5 against 5, goes to the **attacker**.' },
    { hold: 0, say: 'Rolled a 5? 7 loses. Fire your **atomic**: your die becomes a **1**.' },
    { hold: 0, say: '2 + 1 = **3**: a win. You get **one** atomic a game.' },
  ],
  (s) => {
    const f = FIGHTS[s];
    return (
      <div className="mn-fightscene">
        <div className="mn-fight">
          <FightSide role="Attacker" roll={f.a} win={f.win === 'a'} lose={f.win === 'd'} />
          <div className="mn-vs">vs</div>
          <FightSide role="Defender" roll={f.d} win={f.win === 'd'} lose={f.win === 'a'} />
        </div>
        <div className={f.atomic ? 'mn-atomic on' : 'mn-atomic'}>
          <AtomicIcon size={26} /> <span>Atomic</span>
        </div>
      </div>
    );
  },
);

const OUT_YARD = (
  <>
    <rect className="mn-yard" x={-128} y={-34} width={62} height={68} rx={8} />
    <Note x={-97} y={-25}>
      SALVAGE
    </Note>
  </>
);

/** Where our 2 attacks from, then where the next enemy stands. */
const FROM = at(0, -1);
const NEXT = at(0, 1);

const OUTCOME = picture(
  [
    { hold: 0, say: 'If the **attacker** wins…' },
    { hold: 0, say: '…the defender is **destroyed**: re-rolled into its owner’s **salvage yard**…' },
    { hold: 0, say: '…and the attacker may **step in**.' },
    { hold: 0, say: 'If the **defender** wins…' },
    { hold: 0, say: '…the attacker goes back, unharmed.' },
  ],
  (s) => (
    <Diagram cells={flower(HERE)} left={78} scale={2.1} label="An attack that wins destroys the defender, and one that loses goes back.">
      {OUT_YARD}
      <Tile id="blank-01" at={HERE} />
      {/* The destroyed 4, re-rolled: it waits in the yard as a 1. */}
      {s >= 1 && <DieFace x={-97} y={6} v={1} kind="foe" />}
      {s === 0 && <Mech at={HERE} v={4} who="foe" />}
      {s === 0 && <Path cells={[FROM, HERE]} attack />}
      {s >= 3 && <Mech at={NEXT} v={6} who="foe" />}
      {s === 3 && <Path cells={[HERE, NEXT]} attack />}
      <Mech at={s >= 2 ? HERE : FROM} v={2} />
    </Diagram>
  ),
);

// ------------------------------------------------------------------ holding ground

/** Open ground round an enemy 4: its zone, and the walk past it that our 3 wants. */
const GROUND = within(2);
const ZONE_ROUTE = [at(2, -1), at(1, -1), at(0, -1), at(-1, -1)];

const ZONE_SCENE = picture(
  [
    { hold: 0, say: 'The spaces next to an enemy mech are its **zone**.' },
    { hold: 0, say: 'Our 3 wants to walk past it…' },
    { hold: 0, say: '…but entering the zone, it **must stop**, even with steps to spare.' },
    { hold: 0, say: 'If it has steps left, that same move can still **attack** it.' },
  ],
  (s) => (
    <Diagram cells={GROUND} scale={2.1} label="A mech that moves next to an enemy must stop there, and can still attack it.">
      <Glow cells={GROUND} tone="plain" />
      <Glow cells={RING} tone="zone" />
      <Mech at={HERE} v={4} who="foe" />
      {s === 1 && <Path cells={ZONE_ROUTE} />}
      {s === 3 && <Path cells={[ZONE_ROUTE[1], HERE]} attack />}
      <Mech at={s >= 2 ? ZONE_ROUTE[1] : ZONE_ROUTE[0]} v={3} />
    </Diagram>
  ),
);

// ------------------------------------------------------------------ bringing mechs back

const DROP = picture(
  [
    { hold: 0, say: '**Drop** a mech from your **salvage yard**…' },
    { hold: 0, say: '…onto an empty perimeter space of an objective with **your cube**.' },
    { hold: 0, say: 'Each claim is another place to drop, unless **contested**. Your **home** is always open.' },
  ],
  (s) => (
    <Diagram
      cells={flower(HERE)}
      left={78}
      scale={2.1}
      label="A mech goes from your salvage yard onto the perimeter of an objective holding your cube."
    >
      {OUT_YARD}
      <Tile id="p8-02" at={HERE} />
      <Glow cells={s === 1 ? RING : []} />
      <ObjectiveMarks at={HERE} n={8} cubes={['you']} />
      {s < 2 && <DieFace x={-97} y={6} v={4} />}
      {s === 1 && (
        <>
          <Mech at={at(0, -1)} v={4} ghost />
          <Arrow x1={-78} y1={-4} x2={-46} y2={-16} curve={14} />
        </>
      )}
      {s >= 2 && <Mech at={at(0, -1)} v={4} />}
    </Diagram>
  ),
);

const REFIT = picture(
  [
    { hold: 0, say: 'This **6** doesn’t fit your claim…' },
    { hold: 1200, say: '…so **Refit** it: re-roll the die…' },
    { hold: 0, say: '…until it shows a number it hasn’t shown this turn.' },
    { hold: 0, say: 'You can refit in your **salvage yard** too, before dropping.' },
  ],
  (s) => (
    <div className="mn-refit">
      <MechKey v={s < 2 ? 6 : 2} />
      <span className={s === 1 ? 'mn-refit-arrow spin' : 'mn-refit-arrow'} aria-hidden="true">
        ↻
      </span>
    </div>
  ),
);

// ------------------------------------------------------------------ power

/** Power, step by step: a win as the attacker raises it, a loss as the defender lowers it, then up to 6. */
const POWERS = [1, 2, 1, 2, 3, 4, 5, 6];
const POWER = picture(
  [
    { hold: 0, say: 'Your **Power** starts at **1**.' },
    { hold: 0, say: 'Win a fight as the **attacker**: **+1**.' },
    { hold: 0, say: 'Lose one as the **defender**: **−1**. No other fight changes it.' },
    ...under('Reach **6** to **Take Over**: place a cube for free.', [450, 450, 450, 450, 1500]),
  ],
  (s) => {
    const power = POWERS[s];
    return (
      <div className="mn-powerscene">
        <small>Power</small>
        <div className="mn-track mn-track-power" role="img" aria-label={`Power ${power} of 6`}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <span key={n} className={n <= power ? 'on' : ''}>
              {n}
            </span>
          ))}
          <span className="mn-track-end">
            → <CubeIcon size={26} />
          </span>
        </div>
      </div>
    );
  },
);

// ------------------------------------------------------------------ screens with one step

/** A picture with nothing to play: one drawing, held for `hold` ms with `say` under it. */
const single = (hold: number, say: string, drawing: ReactNode) => picture([{ hold, say }], () => drawing);

/** One mech on a screen of its own: its die, its name and its ability, acted out. The first says what an ability is. */
const mech = (v: number, say = ''): Picture => single(7000, say, <MechProfile v={v} />);

const PICTURES = {
  // Long enough for the animation to place its last cube and say you win.
  goal: single(8000, 'Be the first to place **all your cubes** on **objectives**.', <GoalAnimation />),
  lineup: LINEUP,
  sum: SUM,
  room: ROOM,
  turn: TURN,
  reach: REACH,
  fight: FIGHT,
  outcome: OUTCOME,
  zone: ZONE_SCENE,
  power: POWER,
  drop: DROP,
  refit: REFIT,
  mech1: mech(1, 'Each mech has its own special **ability**, usable once a turn.'),
  mech2: mech(2),
  mech3: mech(3),
  mech4: mech(4),
  mech5: mech(5),
  mech6: mech(6),
} satisfies Record<string, Picture>;

export type PictureName = keyof typeof PICTURES;

/** A picture, played once through from its first step while `playing`, then `onEnd`. */
export function PictureView({ name, playing, onEnd }: { name: PictureName; playing: boolean; onEnd: () => void }) {
  const { steps, draw } = PICTURES[name];
  const step = useStep(steps, playing, onEnd);
  const { say } = steps[step];
  return (
    <div className="mn-scene">
      <div className="mn-scene-art">{draw(step)}</div>
      {say && (
        <p className="mn-scene-note" key={say} aria-live="polite">
          <Words text={say} />
        </p>
      )}
    </div>
  );
}
