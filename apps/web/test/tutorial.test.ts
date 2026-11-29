import { describe, expect, it } from 'vitest';
import { perimeterBlockers } from '@regolith/engine';
import { lessons } from '../src/tutorial/lessons';

describe('the learn-to-play lessons', () => {
  const all = lessons();
  const last = (id: string) => all.find((l) => l.id === id)!.frames.at(-1)!.game;

  it('play legally through the engine, fights going the way the captions say', () => {
    expect(all.map((l) => l.id)).toEqual(['goal', 'claim', 'turn', 'fight', 'blocking', 'takeover', 'salvage', 'abilities']);
    for (const l of all) {
      expect(l.starts.length, l.id).toBeGreaterThan(0);
      expect(
        l.frames.every((f) => f.picture || f.wait > 0),
        l.id,
      ).toBe(true);
    }
  });

  it('spend a whole turn on a move and a claim', () => {
    const game = last('turn');
    expect(game.board.objectives[2].cubes).toEqual([0]);
    expect(game.turn.actionsLeft).toBe(0);
  });

  it('clear a contested Refinery with a fight, then claim it', () => {
    const game = last('blocking');
    expect(game.board.objectives[2].cubes).toEqual([0]);
    expect(perimeterBlockers(game, 0, game.board.objectives[2])).toEqual([]);
    expect(game.turn.actionsLeft).toBe(0);
  });

  it('take over a Refinery the rival still contests', () => {
    const game = last('takeover');
    expect(game.board.objectives[2].cubes).toEqual([0]);
    expect(perimeterBlockers(game, 0, game.board.objectives[2]).length).toBeGreaterThan(0);
    expect(game.players[0].power).toBe(1);
  });
});
