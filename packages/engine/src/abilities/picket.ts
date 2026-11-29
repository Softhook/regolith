/**
 * Picket, every mech's zone of control (mechs.ts MECHS): an enemy mech that moves into a space next to this one, any
 * of a hex's 6 sides, must stop there, though it may still attack from there. A rule rather than an ability, so it has
 * no rules text of its own, only its hook.
 */
import { grid } from '../board';
import type { MechHooks } from '../mechs';

export const picket: { hooks: MechHooks } = {
  hooks: {
    // The spaces that share a side with this one; an Ice Tunnel doesn't count.
    stopsEnemies: (state, _mech, index) => grid(state.board).ortho[index],
  },
};
