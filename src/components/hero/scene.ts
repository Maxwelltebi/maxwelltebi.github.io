/**
 * Geometry of the hero's night scene: where the painting sits in the card, how big the headline is and how
 * the letters respond to light. Pure functions, no DOM, so they can be checked on their own.
 *
 * The art numbers below describe the clifftop painting (public/scene/cliff.webp, 1536 x 1024). They are
 * printed by scripts/scene/paint_cliff.py, which paints it; repaint and paste them here together.
 */

export const ART_W = 1536;
export const ART_H = 1024;

/** The art overhangs the card by this much on every side, so drift and parallax never open an edge. */
export const BLEED = 28;

/** Topmost land pixel (of 1024) in each of 48 equal columns of the clifftop cut-out. */
export const LAND = [
  580, 581, 573, 562, 560, 545, 541, 534, 521, 511, 499, 491, 352, 334, 334, 342, 508, 524, 584, 599, 621, 690, 650, 731,
  728, 724, 722, 720, 709, 698, 690, 686, 684, 688, 711, 772, 856, 950, 1024, 1024, 1024, 1024, 1024, 1024, 1024, 1024,
  1024, 1024,
];

/** The utility pole's columns: the one piece of land allowed to rise in front of the headline. */
export const POLE_COLS = [12, 13, 14, 15];

/** The laptop screen's lit face, in art pixels. */
export const LAPTOP = { x: 708, y: 678 };

/** The two wires: from the upper crossbar's insulators, sagging off the left edge. [x1, y1, x2, y2, sag] in art pixels. */
export const WIRES: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [418, 348, -40, 398, 34],
  [472, 337, -40, 378, 30],
];

/** Clearance between any text and the land below it, in px. */
export const TEXT_GAP = 14;

export type Mode = "phone" | "compact" | "wide";

export function mode(w: number): Mode {
  return w < 600 ? "phone" : w < 900 ? "compact" : "wide";
}

export interface TextRect {
  l: number;
  r: number;
  t: number;
  b: number;
}

export interface ArtBox {
  s: number;
  x: number;
  y: number;
  w: number;
  h: number;
  drop: number;
}

/**
 * Where the art sits inside a card of w x h (CSS px). It covers the card plus BLEED on every side. Wide and
 * compact cards centre it; phones crop towards the figure and the laptop light.
 *
 * It rests on the bottom edge unless that would put land under text: then the art drops (and grows, so it
 * still covers the top) until every column under each text rect is at least TEXT_GAP below it. Rect 0 is the
 * headline, and only for it the pole may stand in front, up to its last line's mid-line: that is the depth
 * device. The laptop never drops below footLine (the footer row's centre line).
 */
export function artBox(w: number, h: number, text: TextRect[], footLine = h, lastLineTop?: number): ArtBox {
  const cover = Math.max((w + 2 * BLEED) / ART_W, (h + 2 * BLEED) / ART_H);
  const col = ART_W / LAND.length;
  let drop = 0;
  let s = cover;
  let x = 0;
  let y = 0;
  const place = () => {
    s = Math.max(cover, (h + 2 * BLEED + drop) / ART_H);
    y = h + BLEED + drop - ART_H * s;
    const m = mode(w);
    x = m === "phone" ? w * 0.6 - LAPTOP.x * s : (w - ART_W * s) / 2;
    if (m !== "wide") {
      // Stacked copy runs under the whole headline, so the pole can't cross it without crossing the text too.
      // Crop the pole off the left edge instead (it would force the art down past the figure), as long as
      // the figure stays at least 30% in from the left.
      const poleRight = (POLE_COLS[POLE_COLS.length - 1] + 1) * (ART_W / LAND.length) * s;
      x = Math.max(Math.min(x, -poleRight - 6), w * 0.3 - LAPTOP.x * s);
    }
    x = Math.min(-BLEED, Math.max(w + BLEED - ART_W * s, x));
  };
  place();
  for (let pass = 0; pass < 60; pass++) {
    let need = 0;
    text.forEach((t, k) => {
      const i0 = Math.max(0, Math.floor((t.l - x) / s / col));
      const i1 = Math.min(LAND.length - 1, Math.floor((t.r - x) / s / col));
      for (let i = i0; i <= i1; i++) {
        let floor = t.b + TEXT_GAP;
        // the pole may rise in front of the headline's last line, up to its middle, never higher
        if (k === 0 && POLE_COLS.includes(i)) {
          const top = lastLineTop ?? t.t;
          floor = top + (t.b - top) * 0.5;
        }
        need = Math.max(need, floor - (y + LAND[i] * s));
      }
    });
    if (need < 0.5) break;
    drop += need;
    place();
  }
  // keep the figure and the light above the footer row
  const maxDrop = drop - Math.max(0, y + LAPTOP.y * s - footLine);
  if (maxDrop < drop) {
    drop = Math.max(0, maxDrop);
    place();
  }
  return { s, x, y, w: ART_W * s, h: ART_H * s, drop };
}

/**
 * The headline's font size for a card of w x h, given how wide its longest line is at 100px.
 * Wide cards give it a bit over half the width (the description sits to its right); compact cards and
 * phones stack, so it takes nearly the full width. Short cards cap it by height.
 */
export function headlineSize(w: number, h: number, longestAt100: number): number {
  const m = mode(w);
  const frac = m === "phone" ? 0.88 : m === "compact" ? 0.8 : 0.56;
  const byWidth = (frac * w * 100) / Math.max(1, longestAt100);
  const byHeight = m === "wide" ? 0.165 * h : m === "compact" ? 0.13 * h : 0.12 * h;
  return Math.max(34, Math.min(byWidth, byHeight, 168));
}

/** How much a letter responds at distance d (in letter-heights) from the light. */
export function lift(d: number): number {
  return Math.exp(-d * d * 1.6);
}

/** Frame-rate independent easing factor for a per-frame lerp. */
export function easeFor(dt: number, k: number): number {
  return 1 - Math.pow(1 - k, Math.min(dt, 64) / 16.67);
}

const INK_RGB = [239, 231, 216];
const WARM_RGB = [255, 196, 128];

/** Ink blended toward the laptop's warm light by t (0..1). */
export function warmMix(t: number): string {
  const c = INK_RGB.map((v, i) => Math.round(v + (WARM_RGB[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
