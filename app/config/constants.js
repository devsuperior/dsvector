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

// Vectorization ("Convert" action) — single place to tune detection + tracing.
export const VECTORIZE = {
  // Working resolution: cap the long side before analysis/tracing. Smaller =
  // faster and lighter SVG; large enough to keep thin strokes legible.
  MAX_WORK_SIDE: 1400,

  // --- Line-art detection (luma is 0..255; saturation is 0..1) ---
  // A pixel at/above this luma counts as white background.
  WHITE_LUMA: 240,
  // A pixel at/below this luma counts as ink (a stroke).
  INK_LUMA: 90,
  // Saturation above this (for non-extreme luma) counts as a "colored" pixel.
  COLOR_SAT: 0.25,
  // Acceptance bands, as fractions of the sampled pixels.
  MIN_WHITE_FRAC: 0.45, // mostly white background
  MIN_INK_FRAC: 0.004, // at least a few strokes
  MAX_INK_FRAC: 0.45, // but not a mostly-black image
  MAX_COLOR_FRAC: 0.06, // almost no real color
  // Sample at most this many pixels during detection (stride-sampled for speed).
  DETECT_SAMPLES: 200_000,

  // --- Tracing ---
  // Drop contours whose absolute area (px²) is below this (despeckle).
  TURD_AREA: 6,
  // Ramer–Douglas–Peucker tolerance (px): higher = fewer points / lighter SVG.
  RDP_EPSILON: 1.2,
  // Catmull-Rom tension for Bézier smoothing (1 = standard Catmull-Rom).
  SMOOTH_TENSION: 1,
  // Decimal places kept on emitted path coordinates (fewer = lighter SVG).
  COORD_DECIMALS: 1,
};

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
