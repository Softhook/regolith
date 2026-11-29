/** What a tap on an objective does about claiming it (claimAction): claim it, or nothing. */
import { describe, expect, it } from 'vitest';
import { perimeterSpaces, type GameState } from '@regolith/engine';
import { arrange, quickStart } from '../../../packages/engine/test/helpers';
import { claimAction, legalFor } from '../src/game/legal';

/**
 * The player to move has two mechs on the perimeter of an empty, non-starting objective, their numbers
 * summing to `sum`; with `full`, opponents' cubes then take every place on it.
 */
function position(sum: (objectiveNumber: number) => number, full = false) {
  let s: GameState = quickStart(3, 1, 'basic');
  const me = s.turn.player;
  const objective = s.board.objectives.find((p) => !p.cubes.length && p.capacity >= 2)!;
  const [a, b] = perimeterSpaces(s.board, objective);
  s = arrange(s, { [`p${me}d0`]: [a.r, a.c, 6], [`p${me}d1`]: [b.r, b.c, sum(objective.number) - 6] });
  const other = (me + 1) % 3;
  if (full) {
    s.board.objectives[objective.id].cubes = Array.from({ length: objective.capacity }, () => other);
    s.players[other].cubesLeft -= objective.capacity;
  }
  s.turn.actionsLeft = 3;
  return { s, objective: objective.id };
}

describe('claimAction', () => {
  it('claims an objective whose perimeter makes its number', () => {
    const { s, objective } = position((n) => n);
    expect(claimAction(legalFor(s), objective)).toEqual({ type: 'claim', objective });
  });

  it('does nothing on an objective that can’t be claimed', () => {
    const { s, objective } = position((n) => n + 1);
    expect(claimAction(legalFor(s), objective)).toBeNull();
  });

  it('does nothing on a full objective, even when the perimeter makes its number', () => {
    const { s, objective } = position((n) => n, true);
    expect(claimAction(legalFor(s), objective)).toBeNull();
  });
});
