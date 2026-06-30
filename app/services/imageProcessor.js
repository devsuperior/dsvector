/* =========================================================================
   imageProcessor — the "Convert" action.

   For each loaded image: rasterize (downscaled) → detect whether it is
   black-and-white line art → if so, vectorize it into a light SVG. Images that
   are not line art are reported as skipped (reason "notLineArt").

   Stays DOM-free: it returns plain results; the controller stores the object
   URLs and the views render them. Yields between images so the UI can paint.
   ========================================================================= */

import { rasterize } from "./imageRaster.js";
import { isLineArt } from "./lineArtDetector.js";
import { vectorize } from "./vectorizer.js";

/**
 * @param {Array<{id:number, file:File, url:string, name:string}>} images
 * @returns {Promise<{
 *   converted: Array<{id:number, name:string, downloadName:string, svgUrl:string, bytes:number}>,
 *   skipped: Array<{id:number, reason:string}>,
 *   reason: string,
 * }>}
 */
export async function convert(images) {
  const converted = [];
  const skipped = [];
  let reason = "";

  for (const image of images) {
    // Let the browser paint progress between images (no UI freeze on batches).
    await yieldToUi();

    let pixels;
    try {
      pixels = await rasterize(image.url);
    } catch {
      skipped.push({ id: image.id, reason: "format" });
      reason = reason || "format";
      continue;
    }

    if (!isLineArt(pixels)) {
      skipped.push({ id: image.id, reason: "notLineArt" });
      reason = reason || "notLineArt";
      continue;
    }

    const svg = vectorize(pixels);
    const blob = new Blob([svg], { type: "image/svg+xml" });

    converted.push({
      id: image.id,
      name: image.name,
      downloadName: toSvgName(image.name),
      svgUrl: URL.createObjectURL(blob),
      bytes: blob.size,
    });
  }

  return { converted, skipped, reason };
}

// Replaces the file extension with ".svg" (e.g. "pig.png" → "pig.svg").
function toSvgName(name) {
  return name.replace(/\.[^.]+$/, "") + ".svg";
}

function yieldToUi() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
