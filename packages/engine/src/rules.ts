import { addCards, type CardDef, type GameMode, type MechDef, type BuiltInAbility, type MechTable } from './data';
import type { MechHooks } from './mechs';
import type { Die, GameState } from './types';

/** Actions on each regular turn. */
export const ACTIONS_PER_TURN = 3;
/** The top of the Research track. */
export const RESEARCH_LIMIT = 6;

/**
 * Everything that differs between rule sets lives here. The engine and the UI ask the rule set
 * ("does this mode have cards?") instead of checking the mode's name, so adding a mode means
 * adding one entry to RULESETS (rulesets.ts).
 */
export interface RuleSet {
  id: GameMode;
  /** Short name for menus. */
  name: string;
  /** Full name for the game log. */
  title: string;
  summary: string;
  /** The mode's cards; null means the mode has no cards, and so no research either. */
  cards: CardRules | null;
  /** Each die value's mech: its name and ability (built in, or hooks). */
  mechs: MechTable;
  /** A fully occupied objective can still be claimed by a perimeter summing to 12, displacing an opponent's cube (PROTOTYPING.md §6.10). */
  overClaim?: boolean;
  /** Mechs may destroy barriers, on trial in self-play (breakBarriers.ts); off in every mode. */
  breakBarriers?: BarrierBreakRule;
}

/** How mechs break barriers (breakBarriers.ts): from where they stand, or like an attack. */
export type BarrierBreakRule = 'smash' | 'attack';

/**
 * A mode's cards. With them come a starting skill (draw 2, keep 1), peeking at a deck when taking the oldest
 * face-up card, and a face-up pile of players + 1 Reinforcements cards.
 */
export interface CardRules {
  /** Permanent cards (Skills). */
  skills: CardDef[];
  /** One-shot cards (Tactics). */
  tactics: CardDef[];
  /** The Reinforcements pile's card; see reinforcementCard. */
  reinforcement: CardDef;
}

/**
 * The rule sets by mode: rulesets.ts builds them (it needs the modes, which use the whole engine) and sets
 * them here. Importing rulesets.ts from this file would bring back an import cycle (rules → regolith →
 * the whole engine → rules) that crashed the engine when some modules were loaded first, so each module
 * that takes a state from outside (setup, engine, legal through engine, invariants) loads rulesets.ts
 * itself; load-order.test.ts checks each one alone.
 */
let ruleSets: Record<GameMode, RuleSet> | undefined;

export function defineRuleSets(table: Record<GameMode, RuleSet>) {
  ruleSets = table;
  // A mode's decks become cards the engine knows, by id.
  for (const { cards } of Object.values(table)) {
    if (!cards) continue;
    addCards(cards.skills, 'skill');
    addCards(cards.tactics, 'tactic');
    addCards([cards.reinforcement], 'reinforcement');
  }
}

/** The Reinforcements card of this game's rules (Regolith's Reinforcements). */
export function reinforcementCard(state: GameState): CardDef {
  const cards = rulesOf(state).cards;
  if (!cards) throw new Error(`${rulesOf(state).name} has no cards`);
  return cards.reinforcement;
}

/** The rule set a game is played with. */
export function rulesOf(state: GameState): RuleSet {
  if (!ruleSets) throw new Error('No rule sets yet: load the engine through src/index.ts');
  if (!Object.hasOwn(ruleSets, state.mode)) throw new Error(`Unknown mode ${state.mode}`);
  return ruleSets[state.mode];
}

/** The mech a die value is in this game's rules. */
export function mechOf(state: GameState, value: number): MechDef {
  return rulesOf(state).mechs[value];
}

/** Whether a mech has this ability in this game's rules. */
export function hasAbility(state: GameState, d: Die, ability: BuiltInAbility): boolean {
  return rulesOf(state).mechs[d.value]?.builtIn === ability;
}

/** A mech's ability hooks in this game's rules (none for the 1 to 4's built-in abilities). */
export function hooksOf(state: GameState, d: Die): MechHooks | undefined {
  return rulesOf(state).mechs[d.value]?.hooks;
}
