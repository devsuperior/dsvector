/* =========================================================================
   Memory budget.

   The browser does NOT expose the actual free memory. The closest signal is
   navigator.deviceMemory (Chrome; approximate total RAM in GB). So we work
   with an ESTIMATED budget and measure each image's real cost as it loads.
   ========================================================================= */

import { MEMORY } from "../config/constants.js";

// Computes the total budget (bytes) allotted to the image set.
export function computeBudgetBytes() {
  const ramGb = navigator.deviceMemory || MEMORY.FALLBACK_RAM_GB;
  return Math.max(MEMORY.BUDGET_FLOOR_BYTES, ramGb * MEMORY.RAM_FRACTION * 1024 ** 3);
}

// Loads the image only to read its real dimensions and estimate the decoded
// bitmap cost (width × height × 4 bytes — RGBA).
// Resolves with the byte count; rejects when the browser cannot decode it
// (e.g. unsupported TIFF, corrupted file).
export function measureDecodedBytes(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth || 0;
      const h = img.naturalHeight || 0;
      if (w === 0 || h === 0) return reject(new Error("no dimensions"));
      resolve(w * h * 4);
    };
    img.onerror = () => reject(new Error("decode failed"));
    img.src = url;
  });
}
