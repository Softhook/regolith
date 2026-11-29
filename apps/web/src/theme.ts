import { INKS } from '@regolith/art';

/**
 * Colours the game draws from code. CSS colours live in styles.css :root. The manual (rulebook/)
 * reads both, so its pictures always match the screen. The printed cards and tiles are the master: these are
 * their inks (@regolith/art INKS), except the seats, which are the colours of the physical pieces.
 */

/** Default player colours, in seat order. */
export const PLAYER_COLORS = ['#4f86b8', '#c4423b', '#e6b43c', '#84b25a', '#9c86c9'];

/** An Ice Tunnel's colour, on the map (board/BoardArt) and in its effects (board/CardEffects): ice, as the map setup sheets mark it. */
export const TUNNEL_COLOR = INKS.ice;
/** The map's wormhole: a different tunnel, violet where the Ice Tunnel is ice, as on the map setup sheets. */
export const WORMHOLE_COLOR = INKS.violet;

/** Pips on a mech die: key ink. */
export const PIP = INKS.key;
/** How round a die's corners are, for its width (.die3d-face), a cube's top and any picture of one. */
export const DIE_CORNER = 0.16;

/** The two combat dice: black for the attacker, white for the defender, in the printed die's key, bone and oxide. */
export const COMBAT_DICE = {
  attacker: { color: INKS.key, pip: INKS.oxide },
  defender: { color: INKS.bone, pip: INKS.key },
} as const;
