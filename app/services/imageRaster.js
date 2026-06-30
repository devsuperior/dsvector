/* =========================================================================
   imageRaster — decode an image and expose its pixels for analysis.

   Loads an object URL into an off-screen canvas, downscaling so the long side
   never exceeds VECTORIZE.MAX_WORK_SIDE (faster analysis, lighter output), and
   returns the raw RGBA pixels. No DOM mutation: the canvas is transient.
   ========================================================================= */

import { VECTORIZE } from "../config/constants.js";

/**
 * Decodes the image at `url` into downscaled RGBA pixels.
 * @param {string} url  object URL pointing at the in-memory file
 * @returns {Promise<{width:number, height:number, data:Uint8ClampedArray}>}
 *          rejects when the browser cannot decode the image
 */
export async function rasterize(url) {
  const img = await loadImage(url);

  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) throw new Error("no dimensions");

  // Fit inside the working box without ever upscaling.
  const scale = Math.min(1, VECTORIZE.MAX_WORK_SIDE / Math.max(natW, natH));
  const width = Math.max(1, Math.round(natW * scale));
  const height = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // White backdrop so transparent PNGs read as white background, not black.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const { data } = ctx.getImageData(0, 0, width, height);
  return { width, height, data };
}

/** Rec. 601 luma (0..255) for an RGBA pixel starting at offset `i`. */
export function lumaAt(data, i) {
  return (data[i] * 299 + data[i + 1] * 587 + data[i + 2] * 114) / 1000;
}

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("decode failed"));
    img.src = url;
  });
}
