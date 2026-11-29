/** Physical sizes (mm) and colours shared by the game and print. See docs/GRAPHICS.md §2a. */

export const TILE = {
  /** One space; fits a 19 mm die with 6.5 mm around it. */
  cell: 32,
  /** The square a tile is drawn in, 3 spaces on a side, round its flower of 7 hexes. */
  size: 96,
  bleed: 3,
  /** The rounded square a die sits in on the player aid's tracks. */
  pad: 24,
} as const;

/** How far across each objective is (mm), bigger numbers being bigger, with its cube pads inside: the game rings a starting objective at it in setup. */
export const OBJECTIVE_DIAMETER: Record<number, number> = { 7: 24.2, 8: 30.8, 9: 38.5, 10: 46.2, 11: 46.2, 12: 46.2, 13: 46.2 };

/** Cubes each objective holds (the engine's `CAPACITY`): the 11 and 12, which only the number and the claim make hard, hold two and three. */
export const OBJECTIVE_CAPACITY: Record<number, number> = { 7: 1, 8: 2, 9: 3, 10: 4, 11: 2, 12: 3, 13: 1 };

/** Cube pads printed on objectives (physical cubes up to 10 mm). The on-screen cubes are smaller. */
export const CUBE_PAD = { size: 11, gap: 1.5, corner: 1.6 } as const;

/** How a well is sunk into the tile: opacities of its black fill, its shaded top-left and lit bottom-right edges, and the edges' widths (mm). */
export interface WellStyle {
  fill: number;
  shade: number;
  shadeWidth: number;
  lit: number;
  litWidth: number;
}

/**
 * A hex space's outline (tile/markings.ts `hexEdge`): a plain line along its edge, its opacity and width (mm), the
 * same as the seams between a hex map's tiles. The lines are drawn solid and faded as a group, so a side two spaces
 * (or a space and a seam) share is no darker than the rest.
 */
export const HEX_EDGE = { opacity: 0.35, width: 0.015 * TILE.cell } as const;

/**
 * How the cube pads are sunk into an objective (tile/markings.ts `well`): gently, so its surface shows through. The
 * game draws its empty cube slots with the same function.
 */
export const CUBE_WELL: WellStyle = { fill: 0.24, shade: 0.3, shadeWidth: 0.45, lit: 0.09, litWidth: 0.25 };

/**
 * Each objective number's hue, which darkened outlines its printed number (tile/markings.ts) and the game's. Far
 * apart, so the numbers differ at a glance.
 */
export const OBJECTIVE_HUE: Record<number, number> = { 7: 150, 8: 38, 9: 195, 10: 6, 11: 215, 12: 28, 13: 275 };

/** The printed objective number (font size, mm), drawn where the spaces meet at the objective's bottom right. */
export const NUMBER_TEXT = { size: 14, sizeTwoDigits: 12.5 } as const;

/** The text face of the printed pieces: Inter, which at weight 900 is also the cards' names (SP_FONTS.display). */
export const FONTS = {
  body: "Inter, 'Helvetica Neue', Arial, sans-serif",
} as const;

/** Near-black ink: dark card paper, outlines behind big numerals, glyphs on lit chips. */
export const INK = 'hsl(228 45% 8%)';

/**
 * Hue of the research cards: purple. It sits at 290°
 * rather than a bluer violet: CMYK can't reach saturated violet, and at 268° it printed barely apart
 * from the mech blue (218°); towards magenta, ink holds more of the gap.
 */
const RESEARCH = 290;

/** The same two tracks as flat inks (the game's --power and --res): Regolith oxide for Power, ice for Research. */
export const TRACK_INK = { power: '#E0703A', research: '#A9C9D3' } as const;

/** The two combat dice, in print and in the game: black for the attacker, white for the defender. */
export const COMBAT_DICE = {
  attacker: { color: '#1b1f2e', pip: '#ff6b81' },
  defender: { color: '#f4f6fb', pip: '#14192b' },
} as const;

/** Player hues for mechs in the card illustrations, close to the game's default player colours (Lobby). */
export const PLAYER_HUES = [208, 3, 43, 93, 259];

/**
 * Card categories (data/cards.yaml `category`): accent hue and label, in the game and in print. Hues are
 * far apart so cards sort by colour at a glance. Each has an icon of the same name (icons.ts).
 */
export const CARD_CATEGORIES: Record<string, { hue: number; label: string }> = {
  movement: { hue: 192, label: 'Movement' },
  action: { hue: 42, label: 'Action' },
  combat: { hue: 352, label: 'Combat' },
  claim: { hue: 138, label: 'Claim' },
  power: { hue: 22, label: 'Power' },
  research: { hue: RESEARCH, label: 'Research' },
  mech: { hue: 218, label: 'Mechs' },
  card: { hue: 24, label: 'Cards' },
  reinforcement: { hue: 172, label: 'Reinforcements' },
};

/** Actions are always a yellow hexagon with a bolt (the action category's hue), on every card and the player aid. */
export const ACTION_HUE = CARD_CATEGORIES.action.hue;

/** Atomics are always drawn in the combat red, whatever the card's colour. */
export const ATOMIC_HUE = CARD_CATEGORIES.combat.hue;
