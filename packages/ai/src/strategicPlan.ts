import { cardKind, reserve, type GameState, type PlayerId } from '@regolith/engine';
import { storedTacticValue } from './cardValues';

/**
 * Tactics the player holds with Strategic Plan, for the evaluations. The one played this turn still counts
 * until the turn ends, so playing it is judged by its effect alone (ties go to playing it).
 */
export function storedTactics(s: GameState, p: PlayerId): number {
  const playedNow = s.turn.player === p && s.turn.storedTacticPlayed ? 1.01 : 0;
  return s.players[p].storedTactics.length + playedNow;
}

/**
 * What the player's stored Tactics are worth, card by card; like storedTactics, the one played this turn still counts.
 * A stored Reinforcements card with no reserve mech left for it would do nothing.
 */
export function storedTacticsValue(s: GameState, p: PlayerId): number {
  let mechs = reserve(s, p).length;
  let v = 0;
  for (const id of s.players[p].storedTactics) {
    if (cardKind(id) === 'reinforcement' && mechs-- <= 0) continue;
    v += storedTacticValue(id);
  }
  const played = s.turn.player === p ? s.turn.storedTacticPlayed : null;
  if (played) v += 1.01 * storedTacticValue(played);
  return v;
}
