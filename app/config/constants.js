/* =========================================================================
   App configuration constants.
   Centralizes limits and accepted types to make future tweaks easy.
   ========================================================================= */

// Accepted MIME types.
export const ACCEPTED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/pjpeg",
  "image/gif",
  "image/tiff",
  "image/png",
  "image/webp",
  "image/bmp",
  "image/x-windows-bmp",
]);

// Accepted extensions (fallback when MIME is missing — e.g. .jfif/.jpe).
export const ACCEPTED_EXT = new Set([
  "jpeg", "jpg", "jpe", "jfif", "gif", "tif", "tiff", "png", "webp", "bmp",
]);

// Value for the `accept` attribute of <input type="file">.
export const ACCEPT_ATTR = [
  "image/jpeg", "image/jpg", "image/jpe", "image/jfif", "image/gif",
  "image/tiff", "image/png", "image/webp", "image/bmp",
  ".jpeg", ".jpg", ".jpe", ".jfif", ".gif", ".tif", ".tiff", ".png", ".webp", ".bmp",
].join(",");

// Memory limits.
export const MEMORY = {
  // Fraction of the approximate device RAM allotted to the image set.
  RAM_FRACTION: 0.25,
  // Budget floor (bytes), in case approximate RAM is very low.
  BUDGET_FLOOR_BYTES: 512 * 1024 * 1024,
  // Assumed RAM when navigator.deviceMemory is unavailable (Firefox/Safari).
  FALLBACK_RAM_GB: 4,
  // A single file larger than this is discarded before decoding.
  MAX_FILE_BYTES: 80 * 1024 * 1024,
};
