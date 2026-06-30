/* =========================================================================
   lineArtDetector — decides whether an image is "coloring-book" line art:
   black strokes on a white/near-white background, with no real color
   (the kind of drawing the vectorizer is meant for).

   Heuristic over stride-sampled pixels: the image must be mostly white, carry
   a small-but-present amount of ink, and contain almost no saturated color.
   ========================================================================= */

import { VECTORIZE as V } from "../config/constants.js";
import { lumaAt } from "./imageRaster.js";

/**
 * @param {{width:number, height:number, data:Uint8ClampedArray}} image
 * @returns {boolean} true when the image looks like black-and-white line art
 */
export function isLineArt({ width, height, data }) {
  const total = width * height;
  // Sample at a stride so huge images stay cheap; always inspect small ones fully.
  const stride = Math.max(1, Math.floor(total / V.DETECT_SAMPLES));

  let sampled = 0;
  let white = 0;
  let ink = 0;
  let colored = 0;

  for (let p = 0; p < total; p += stride) {
    const i = p * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const luma = lumaAt(data, i);

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;

    const isColored = sat >= V.COLOR_SAT && luma < V.WHITE_LUMA;

    if (luma >= V.WHITE_LUMA) white++;
    // Ink must be dark AND near-neutral: a saturated dark color (e.g. pure red,
    // luma ≈ 76) is colored, not a black stroke.
    else if (luma <= V.INK_LUMA && !isColored) ink++;

    if (isColored) colored++;

    sampled++;
  }

  const whiteFrac = white / sampled;
  const inkFrac = ink / sampled;
  const colorFrac = colored / sampled;

  return (
    whiteFrac >= V.MIN_WHITE_FRAC &&
    inkFrac >= V.MIN_INK_FRAC &&
    inkFrac <= V.MAX_INK_FRAC &&
    colorFrac <= V.MAX_COLOR_FRAC
  );
}
