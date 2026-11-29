import type { Pending } from '@regolith/engine';

/**
 * Where a human answers each decision, so that a decision added to the engine doesn't compile until the screen
 * can answer it (one with nowhere to be answered would leave the player stuck):
 * - `dialog`: a dialog of its own (DecisionOverlay, components/Overlays.tsx);
 * - `board`: on the map, lit by highlightsFor (highlights.ts) and explained by hintFor (hints.ts);
 * - `market`: in the market (components/Market.tsx), explained by hintFor;
 * - `battle`: the battle screen (components/CombatOverlay.tsx).
 */
const ANSWERED_IN = {
  setupRoll: 'dialog',
  skillDraft: 'dialog',
  peek: 'dialog',
  discardSkill: 'dialog',
  headhunter: 'dialog',
  unstableReactor: 'dialog',
  engineering: 'dialog',
  stolenFlag: 'dialog',
  signalJammer: 'dialog',
  placeStart: 'board',
  placeMechs: 'board',
  takeOver: 'board',
  reinforcements: 'board',
  orbitalCannon: 'board',
  advance: 'board',
  iceTunnel: 'board',
  barricade: 'board',
  kineticShunt: 'board',
  invasion: 'board',
  takeCard: 'market',
  strategicPlanTactic: 'market',
  combat: 'battle',
} as const satisfies Record<Pending['kind'], 'dialog' | 'board' | 'market' | 'battle'>;

type Place = (typeof ANSWERED_IN)[Pending['kind']];
type AnsweredIn<P extends Place> = { [K in Pending['kind']]: (typeof ANSWERED_IN)[K] extends P ? K : never }[Pending['kind']];

/**
 * Ends a switch over the decisions answered in `places`, with the decision kinds no case took: it doesn't compile
 * while one of them is answered there.
 */
export function answeredElsewhere<P extends Place>(places: readonly P[], kind: Exclude<Pending['kind'], AnsweredIn<P>>) {
  // Only a cast gets one here: the compiler sees to the rest.
  if (import.meta.env.DEV && (places as readonly Place[]).includes(ANSWERED_IN[kind]))
    console.error(`[game] nothing answers a ${kind} decision`);
}
