import type { Rng } from '../rng';
import { n } from '../svg';
import type { Spot } from '../tile/geometry';
import { polar, pts } from './core';
import { KEEP } from './inks';
import { H, type Part, type Drawn, placed, merged, disc, square, box, graded, glow, lamp, run } from './parts';
import { hub, dish } from './buildings';

/**
 * The hard objectives' landmarks, each a site a map can be built round: the 11 a Ring Accelerator (the Mass
 * Driver), the 12 a Deep Space Array or an Atmosphere Plant, the 13 the Citadel. A tile names its own by its
 * `design` (set.ts `DESIGN_TILES`), and the base (base.ts) draws it.
 */

/** A clear circle where something stands. */
export type Taken = Spot & { r: number };

/** An outbuilding a base may have: how likely it is, how far out it stands (in spaces), how it's linked to the hub along `a`, what it is, how much larger than drawn, and whether it's turned with the way out. */
export interface Annex {
  weight: number;
  reach: [number, number];
  link: (a: number, p: Spot) => Part;
  part: (r: Rng) => Part;
  scale: number;
  turned: boolean;
}

/** How much larger than drawn a base's outbuildings stand, reaching well into the hexes round it. */
export const BIG = 1.35;

export const annex = (
  weight: number,
  reach: [number, number],
  link: (a: number, p: Spot) => Part,
  part: (r: Rng) => Part,
  scale = BIG,
  turned = false,
): Annex => ({ weight, reach, link, part, scale, turned });

/** What base.ts lends a landmark: the tile's random numbers, the sockets, the ground already taken, and its ways of laying out outbuildings and small things. */
export interface Kit {
  r: Rng;
  pads: Spot[];
  taken: Taken[];
  /** Outbuildings out along the ways that aren't `blocked` (angles, ±40°), clear of the hub `hubReach` across. */
  outskirts: (hubReach: number, pool: Annex[], blocked?: number[]) => Part[];
  /** Small things round what stands, the hub `hubReach` across. */
  around: (hubReach: number, light: string) => Part[];
  /** A pipe out to an outbuilding. */
  tube: (w: number, colour: string) => (a: number, p: Spot) => Part;
}

/** A landmark's own parts keep their colours (inks.ts `KEEP`); its hub is in its number's ink, what's round it faded. */
const kept = (p: Part): Part => ({ ...p, tint: p.tint && KEEP(p.tint), paint: p.paint && KEEP(p.paint) });

/** A point turned `turn` degrees round the origin. */
const turned = (p: Spot, turn: number): Spot => {
  const [c, s] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
};

const line = (a: Spot, b: Spot, stroke: string, w: number, extra = '') =>
  `<path d="M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}" stroke="${stroke}" stroke-width="${n(w)}" stroke-linecap="round"${extra}/>`;

/** A lattice tower `s` across: four legs, cross-braced, its light on top. */
const lattice = (s: number, light: string, height = 'rgb(250,120,210)'): Part => {
  const h = s / 2;
  const braces = `M${-h},${-h} L${h},${h} M${h},${-h} L${-h},${h}`;
  return {
    grade: graded(0, 0, s + 4),
    heights:
      `<rect x="${-h}" y="${-h}" width="${s}" height="${s}" fill="none" stroke="${height}" stroke-width="2"/>` +
      `<path d="${braces}" stroke="${height}" stroke-width="1.4"/>`,
    tint: square(0, 0, s + 1.5, 0.5, '#c8321f'),
    paint: `<path d="${braces}" stroke="#fff" stroke-width="0.35" opacity="0.5"/>` + lamp(0, 0, light),
  };
};

// ─────────────────────────────────────────────── 11 ───────────────────────────────────────────────

/**
 * 11, Ring Accelerator: the Mass Driver wound into a loop. A ring track round the hub, its coils glowing
 * blue-white, pods riding it, and one straight run leaving it on a tangent, off the tile, where the pods are
 * thrown to orbit. Three walkways cross to it from the hub.
 */
function ring(k: Kit): Drawn {
  const { r, pads, taken } = k;
  const R = 62;
  const leave = r.pick([-120, -60, 180, 0]);
  const at = polar(leave, R);
  const dir = polar(leave - 90, 1);
  const end = { x: at.x + dir.x * 140, y: at.y + dir.y * 140 };
  const coils = Array.from({ length: 18 }, (_, i) => leave + 10 + i * 20);
  const exitCoils = Array.from({ length: 6 }, (_, i) => 14 + i * (12 - i));
  const pods = [r.range(0, 360), r.range(0, 360)];
  for (let a = 0; a < 360; a += 15) taken.push({ ...polar(a, R), r: 9 });
  const track = (w: number, fill: string) => `<circle r="${R}" fill="none" stroke="${fill}" stroke-width="${w}"/>`;
  const exit = (w: number, fill: string) => line(at, end, fill, w);
  const coilAt = (a: number, fill: string, w = 15, t = 3.4) =>
    `<g transform="rotate(${n(a)}) translate(${R},0)">${box(0, 0, w, t, 1, fill)}</g>`;
  const exitCoilAt = (d: number, fill: string) =>
    `<g transform="translate(${n(at.x + dir.x * d)},${n(at.y + dir.y * d)}) rotate(${n(leave)})">${box(0, 0, 15, 3.4, 1, fill)}</g>`;
  return merged([
    ...[
      {
        grade: track(22, H.graded) + exit(22, H.graded),
        heights:
          track(12, H.apron) +
          exit(12, H.apron) +
          track(9, H.deck) +
          exit(9, H.deck) +
          coils.map((a) => coilAt(a, H.dark)).join('') +
          exitCoils.map((d) => exitCoilAt(d, H.dark)).join('') +
          pods.map((a) => coilAt(a, 'rgb(200,160,210)', 6, 8)).join(''),
        tint:
          track(12, '#4a4640') +
          exit(12, '#4a4640') +
          track(8, '#d8d4cc') +
          exit(8, '#d8d4cc') +
          coils.map((a) => coilAt(a, '#3a3a44')).join('') +
          exitCoils.map((d) => exitCoilAt(d, '#3a3a44')).join('') +
          pods.map((a) => coilAt(a, '#e8f1f6', 6, 8)).join(''),
        paint: KEEP(
          track(1, '#bfeaff').replace('/>', ' opacity="0.6" stroke-dasharray="2 3"/>') +
            coils.map((a) => glow(polar(a, R).x, polar(a, R).y, 5, '#7fd8ff', 0.5, 'rg-soft1')).join('') +
            exitCoils.map((d) => glow(at.x + dir.x * d, at.y + dir.y * d, 6, '#9fe4ff', 0.6, 'rg-soft1')).join(''),
        ),
      },
      // Walkways out to the ring from under the hub (drawn over them), so they meet it on every side.
      ...[leave + 60, leave + 180, leave + 300].map((a) => run({ x: 0, y: 0 }, polar(a, R - 4), 4, '#8d969c')),
    ].map(kept),
    hub(pads, '#3a3836', H.deck, '#7fd8ff', { tint: '#c9c2b4' }, { tint: '#6f93a8', band: ['#2f6f8f', 0.8] }),
    ...k.around(R + 8, '#7fd8ff'),
  ]);
}

// ─────────────────────────────────────────────── 12 ───────────────────────────────────────────────

/**
 * 12, Deep Space Array: a radio dish laid in a crater, its mesh panels in rings and spokes, and the receiver
 * (the hub) hung high over its middle on cables from three pylons on the rim, so its shadow falls into the bowl.
 */
function array(k: Kit): Drawn {
  const { r, pads, taken } = k;
  const R = 84;
  const turn = r.pick([0, 60]);
  const pylons = [-90, 30, 150].map((a) => polar(a + turn, R + 6));
  taken.push({ x: 0, y: 0, r: R + 14 });
  const rings = [18, 30, 42, 54, 66, 78];
  const spokes = Array.from({ length: 24 }, (_, i) => i * 15);
  const mesh =
    rings.map((rr) => `<circle r="${rr}" fill="none"/>`).join('') +
    `<path d="${spokes.map((a) => `M${n(polar(a, 18).x)},${n(polar(a, 18).y)} L${n(polar(a, R).x)},${n(polar(a, R).y)}`).join(' ')}"/>`;
  const truss = pts([-90, 30, 150].map((a) => polar(a + turn, 40)));
  return merged([
    ...[
      {
        // The bowl: dug down into the ground, smooth.
        grade: disc(0, 0, R + 10, H.graded, ' filter="url(#rg-soft6)"') + disc(0, 0, R + 2, 'url(#rg-dishBowl)'),
        tint: disc(0, 0, R, '#c9d2d6'),
        paint:
          `<g stroke="#1e2426" stroke-width="0.5" opacity="0.4">${mesh}</g>` +
          `<circle r="${R}" fill="none" stroke="#e9ecee" stroke-width="2.2" opacity="0.7"/>` +
          disc(-20, -24, 30, '#ffffff', ' opacity="0.12" filter="url(#rg-soft6)"'),
      },
      // The cables, high enough to cast shadows into the dish.
      ...pylons.flatMap((p) =>
        [-3, 3].map((s) => {
          const q = turned({ x: s, y: 0 }, (Math.atan2(p.y, p.x) * 180) / Math.PI + 90);
          return run({ x: p.x + q.x, y: p.y + q.y }, { x: q.x * 4, y: q.y * 4 }, 0.9, '#d8d4cc', 'rgb(245,120,210)');
        }),
      ),
      // The receiver's truss round the hub.
      {
        heights: `<polygon points="${truss}" fill="none" stroke="rgb(250,120,210)" stroke-width="3" stroke-linejoin="round"/>`,
        tint: `<polygon points="${truss}" fill="none" stroke="#e8e2d4" stroke-width="3.6" stroke-linejoin="round"/>`,
      },
      ...pylons.map((p) => placed(p.x, p.y, lattice(12, '#ff3b2a', 'rgb(255,120,225)'), (Math.atan2(p.y, p.x) * 180) / Math.PI)),
    ].map(kept),
    hub(pads, '#a59c90', 'rgb(250,160,215)', '#ff3b2a', { tint: '#c9c2b4' }, { tint: '#3e6fb0', band: ['#2b4f86', 0.85] }),
    ...k.around(R + 10, '#ff3b2a'),
  ]);
}

/** One of the air plant's intakes: a fan `R` across, sunk in its cowl, blades blurred as they turn. */
const fan = (R: number, spin: number): Part => {
  const blades = Array.from({ length: 9 }, (_, i) => {
    const a = spin + i * 40;
    const [p, q, s] = [polar(a, 5), polar(a + 22, R - 3), polar(a + 34, R - 4)];
    return `M${n(p.x)},${n(p.y)} Q${n(polar(a + 12, R * 0.6).x)},${n(polar(a + 12, R * 0.6).y)} ${n(q.x)},${n(q.y)} L${n(s.x)},${n(s.y)} Q${n(polar(a + 22, R * 0.5).x)},${n(polar(a + 22, R * 0.5).y)} ${n(polar(a + 10, 5).x)},${n(polar(a + 10, 5).y)} Z`;
  }).join(' ');
  return {
    extent: R + 3,
    grade: graded(0, 0, R + 8),
    heights:
      disc(0, 0, R + 3, H.apron) +
      disc(0, 0, R + 1.5, H.deck) +
      disc(0, 0, R - 1.5, 'rgb(84,150,60)') +
      `<path d="${blades}" fill="rgb(150,150,150)"/>` +
      disc(0, 0, 5.5, 'url(#rg-nose)'),
    tint:
      disc(0, 0, R + 3, '#8d969c') + disc(0, 0, R - 1.5, '#1e2022') + `<path d="${blades}" fill="#5a5f66"/>` + disc(0, 0, 5.5, '#c9c4bc'),
    paint:
      `<circle r="${n(R * 0.62)}" fill="none" stroke="#cfd6dc" stroke-width="${n(R * 0.55)}" opacity="0.12" filter="url(#rg-soft3)"/>` +
      `<circle r="${n(R + 1.5)}" fill="none" stroke="#F2B233" stroke-width="0.8" stroke-dasharray="3 2" opacity="0.6"/>`,
  };
};

/**
 * 12, Atmosphere Plant: three great intake fans round the hub, joined by wide ducts, breathing the moon's
 * thin trace of gas out of its dust, a plume of vapour drifting off downwind.
 */
function air(k: Kit): Drawn {
  const { r, pads, taken } = k;
  // Fans small enough, and near enough, to stay on the tile whichever way they're turned.
  const [R, D] = [19, 56];
  const angles = [0, 120, 240].map((a) => a + r.pick([-8, 0, 8]));
  const fans = angles.map((a) => polar(a, D));
  fans.forEach((f) => taken.push({ ...f, r: R + 6 }));
  const wind = r.pick([-120, -150, 180]);
  const plume = Array.from({ length: 6 }, (_, i) => {
    const p = polar(wind, 18 + i * 16);
    const f = fans[1];
    return (
      disc(
        f.x + p.x + 4,
        f.y + p.y + 4,
        10 + i * 4,
        '#3a3530',
        ` opacity="${n(0.2 - i * 0.025)}" filter="url(#rg-soft6)" style="mix-blend-mode: multiply"`,
      ) + disc(f.x + p.x, f.y + p.y, 10 + i * 4, '#ffffff', ` opacity="${n(0.4 - i * 0.05)}" filter="url(#rg-soft6)"`)
    );
  }).join('');
  return merged([
    ...[
      ...angles.map((a) => run({ x: 0, y: 0 }, polar(a, D - R), 13, '#a7b0b6', H.pipe)),
      ...angles.map((a) => ({ paint: line(polar(a, 30), polar(a, D - 2 - R), '#F2B233', 0.6, ' stroke-dasharray="3 2" opacity="0.5"') })),
      ...fans.map((f, i) => placed(f.x, f.y, fan(R, r.range(0, 40) + i * 13))),
      { paint: KEEP(plume) },
    ].map(kept),
    hub(pads, '#9aa3a8', H.deck, '#7fe9ff', { tint: '#c9c2b4' }, { tint: '#5f93a8', band: ['#3e7f99', 0.85] }),
    ...k.around(40, '#7fe9ff'),
  ]);
}

// ─────────────────────────────────────────────── 13 ───────────────────────────────────────────────

/**
 * 13, The Citadel: a command bunker inside a hexagonal blast wall, the hub in its sunk courtyard. Gun turrets
 * stand on three of its corners, a radar on another, a gate on the side away from the number, and a ring of
 * tank traps and a berm keep the ground round it.
 */
function citadel(k: Kit): Drawn {
  const { r, pads, taken } = k;
  const R = 56;
  taken.push({ x: 0, y: 0, r: R + 30 });
  const corners = [0, 60, 120, 180, 240, 300].map((a) => polar(a, R));
  const hex = (rr: number) => pts([0, 60, 120, 180, 240, 300].map((a) => polar(a, rr)));
  const gate = -90;
  const gateAt = polar(gate, R * 0.866);
  const traps = Array.from({ length: 22 }, (_, i) => polar(i * (360 / 22) + r.range(-5, 5), r.range(86, 98)));
  const trap = (p: Spot, fill: string) =>
    `<g transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(r.range(0, 90))})"><path d="M-3,-3 L3,3 M3,-3 L-3,3" stroke="${fill}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const trapsAt = traps.map((p) => ({ p, rot: r.range(0, 90) }));
  const turret = (aim: number): Part => ({
    heights: disc(0, 0, 10, H.apron) + disc(0, 0, 8.5, 'rgb(225,150,200)') + line({ x: 0, y: 0 }, polar(aim, 19), 'rgb(230,120,200)', 2.6),
    tint: disc(0, 0, 10, '#4a4540') + disc(0, 0, 8.5, '#6c665e') + line({ x: 0, y: 0 }, polar(aim, 19), '#2a282c', 3),
    paint: `<circle r="5" fill="none" stroke="#1e1c1a" stroke-width="0.5" opacity="0.6"/>` + lamp(-4, -4, '#ff3b2a'),
  });
  return merged([
    ...[
      {
        // The berm round it, and the courtyard sunk inside the walls.
        grade:
          `<circle r="78" fill="none" stroke="rgb(150,160,140)" stroke-width="10" filter="url(#rg-soft6)"/>` +
          `<polygon points="${hex(R + 14)}" fill="${H.graded}" filter="url(#rg-soft3)"/>` +
          `<polygon points="${hex(R - 6)}" fill="rgb(112,190,120)"/>`,
        heights: trapsAt.map(({ p }) => trap(p, 'rgb(210,120,200)')).join(''),
        tint: trapsAt.map(({ p }) => trap(p, '#3a3836')).join(''),
      },
      {
        heights:
          `<polygon points="${hex(R + 2)}" fill="none" stroke="${H.apron}" stroke-width="15" stroke-linejoin="round"/>` +
          `<polygon points="${hex(R)}" fill="none" stroke="rgb(215,160,205)" stroke-width="11" stroke-linejoin="round"/>` +
          // The gate: a gap in the wall.
          disc(gateAt.x, gateAt.y, 9, 'rgb(112,190,120)'),
        tint:
          `<polygon points="${hex(R + 1)}" fill="none" stroke="#8c8478" stroke-width="14" stroke-linejoin="round"/>` +
          disc(gateAt.x, gateAt.y, 9, '#5a5550'),
        paint:
          `<polygon points="${hex(R)}" fill="none" stroke="#1e1c1a" stroke-width="0.6" stroke-dasharray="6 3" opacity="0.4"/>` +
          line(
            { x: gateAt.x - 8, y: gateAt.y },
            { x: gateAt.x + 8, y: gateAt.y },
            '#F2B233',
            1.2,
            ' stroke-dasharray="2 1.5" opacity="0.8"',
          ),
      },
      ...[0, 2, 4].map((i) => placed(corners[(i + 1) % 6].x, corners[(i + 1) % 6].y, turret(r.range(-30, 30)), (i + 1) * 60)),
      placed(corners[3].x, corners[3].y, dish('#ff3b2a'), 0, 1.2),
      ...[0, 2, 5].map((i) => ({
        heights: square(corners[i].x, corners[i].y, 13, 2, 'rgb(225,160,205)'),
        tint: square(corners[i].x, corners[i].y, 13.5, 2, '#7c766c'),
      })),
    ].map(kept),
    hub(pads, '#3a3836', H.deck, '#ff3b2a', { tint: '#c9c2b4' }, { tint: '#8f1f12', band: ['#c8321f', 0.7] }),
    ...k.around(R + 30, '#ff3b2a'),
  ]);
}

/** The landmarks by design name, and the number each is drawn for, each number's own first (set.ts `DESIGN_TILES` says which tile is which). */
export const LANDMARKS: Record<string, { number: number; draw: (k: Kit) => Drawn }> = {
  ring: { number: 11, draw: ring },
  array: { number: 12, draw: array },
  air: { number: 12, draw: air },
  citadel: { number: 13, draw: citadel },
};
