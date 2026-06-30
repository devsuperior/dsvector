/* =========================================================================
   vectorizer — raster → SVG tracer for black-and-white line art.

   Clean-room pipeline (no external/GPL tracer code):
     buildField      luma grayscale field + Otsu iso-level (the "ink" threshold)
     traceContours   sub-pixel marching squares → closed loops around ink/holes
     simplify        Ramer–Douglas–Peucker per loop (fewer points)
     smoothToBezier  corner-aware Catmull-Rom → cubic Bézier
     toSvg           white background + one black even-odd <path>

   Sub-pixel tracing: instead of snapping the boundary to pixel-grid midpoints,
   each marching-squares crossing is interpolated from the real luma either side
   of the threshold, so anti-aliased edges land at their true position — smoother
   and more accurate without upscaling.

   Even-odd fill makes nested loops (holes inside strokes) render correctly: a
   point is ink iff it sits inside an odd number of loops, which mirrors the
   image exactly since every loop is an ink/background boundary.

   Pure functions only; no DOM, no shared state.
   ========================================================================= */

import { VECTORIZE as V } from "../config/constants.js";
import { lumaAt } from "./imageRaster.js";

/**
 * Full pipeline: RGBA pixels → SVG markup string.
 * @param {{width:number, height:number, data:Uint8ClampedArray}} image
 * @returns {string} self-contained SVG document
 */
export function vectorize({ width, height, data }) {
  const iso = inkThreshold(data, width, height);
  const { field, W, H } = buildField(data, width, height);

  const loops = traceContours(field, W, H, iso, width, height)
    .filter((loop) => Math.abs(signedArea(loop)) >= V.TURD_AREA)
    .map((loop) => smoothToBezier(simplifyClosed(loop, V.RDP_EPSILON)));

  return toSvg(loops, width, height);
}

/* ---- 1. Threshold (Otsu) + luma field ------------------------------------ */

// Automatic ink/background threshold from the luma histogram, clamped to a sane
// band so off-white scans don't flood with ink.
function inkThreshold(data, width, height) {
  const n = width * height;
  const hist = new Uint32Array(256);
  for (let p = 0; p < n; p++) hist[Math.round(lumaAt(data, p * 4))]++;
  return clamp(otsu(hist, n), V.INK_LUMA, V.WHITE_LUMA - 10);
}

// Continuous luma field padded with a white (255) border so strokes touching
// the image edge still close into loops. Returned dimensions include the border.
function buildField(data, width, height) {
  const W = width + 2;
  const H = height + 2;
  const field = new Float32Array(W * H).fill(255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      field[(y + 1) * W + (x + 1)] = lumaAt(data, (y * width + x) * 4);
    }
  }
  return { field, W, H };
}

// Otsu's method: the threshold maximizing between-class variance.
function otsu(hist, total) {
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];

  let sumB = 0;
  let wB = 0;
  let best = 0;
  let bestVar = -1;
  for (let i = 0; i < 256; i++) {
    wB += hist[i];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += i * hist[i];
    const mB = sumB / wB;
    const mF = (sum - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > bestVar) {
      bestVar = between;
      best = i;
    }
  }
  return best;
}

/* ---- 2. Trace contours (sub-pixel marching squares) ---------------------- */

// Edge pairs emitted per marching-squares case. Corner bit weights:
// tl=8, tr=4, br=2, bl=1. The two saddle cases (5, 10) are resolved
// consistently so loops always close.
const CASES = [
  [], // 0
  [["B", "L"]], // 1  bl
  [["R", "B"]], // 2  br
  [["R", "L"]], // 3  br,bl
  [["T", "R"]], // 4  tr
  [["T", "R"], ["B", "L"]], // 5  tr,bl (saddle)
  [["T", "B"]], // 6  tr,br
  [["T", "L"]], // 7  tr,br,bl
  [["L", "T"]], // 8  tl
  [["T", "B"]], // 9  tl,bl
  [["L", "T"], ["R", "B"]], // 10 tl,br (saddle)
  [["T", "R"]], // 11 tl,br,bl
  [["L", "R"]], // 12 tl,tr
  [["R", "B"]], // 13 tl,tr,bl
  [["B", "L"]], // 14 tl,tr,br
  [], // 15
];

// Returns closed loops; each loop is an array of [x,y] points in image
// coordinates. Crossings are keyed by grid-edge id so the two cells sharing an
// edge produce the exact same vertex and the segments stitch into loops.
function traceContours(field, W, H, iso, width, height) {
  const inside = (x, y) => (field[y * W + x] < iso ? 1 : 0);

  // Interpolated crossing on a horizontal grid edge (x,y)–(x+1,y).
  const horiz = (x, y) => {
    const ga = field[y * W + x];
    const gb = field[y * W + x + 1];
    return { id: (y * W + x) * 2, pt: [x + crossFrac(ga, gb, iso), y] };
  };
  // Interpolated crossing on a vertical grid edge (x,y)–(x,y+1).
  const vert = (x, y) => {
    const ga = field[y * W + x];
    const gb = field[(y + 1) * W + x];
    return { id: (y * W + x) * 2 + 1, pt: [x, y + crossFrac(ga, gb, iso)] };
  };
  const edgeOf = (edge, cx, cy) => {
    switch (edge) {
      case "T": return horiz(cx, cy);
      case "B": return horiz(cx, cy + 1);
      case "L": return vert(cx, cy);
      default:  return vert(cx + 1, cy); // "R"
    }
  };

  const neighbours = new Map();
  for (let cy = 0; cy < H - 1; cy++) {
    for (let cx = 0; cx < W - 1; cx++) {
      const idx =
        inside(cx, cy) * 8 +
        inside(cx + 1, cy) * 4 +
        inside(cx + 1, cy + 1) * 2 +
        inside(cx, cy + 1);
      const segs = CASES[idx];
      for (let s = 0; s < segs.length; s++) {
        const a = edgeOf(segs[s][0], cx, cy);
        const b = edgeOf(segs[s][1], cx, cy);
        addEdge(neighbours, a.id, a.pt, b.id);
        addEdge(neighbours, b.id, b.pt, a.id);
      }
    }
  }

  return walkLoops(neighbours, width, height);
}

// Fraction along an edge where the field crosses the iso-level (sub-pixel).
function crossFrac(ga, gb, iso) {
  if (ga === gb) return 0.5;
  return clamp((iso - ga) / (gb - ga), 0, 1);
}

function addEdge(map, k, pt, nk) {
  let node = map.get(k);
  if (!node) {
    node = { pt, links: [] };
    map.set(k, node);
  }
  node.links.push(nk);
}

// Every crossing has degree exactly 2, so the graph is a set of simple cycles.
// Walk each cycle once, always stepping to the link that isn't where we came from.
function walkLoops(neighbours, width, height) {
  const loops = [];
  const visited = new Set();

  for (const startKey of neighbours.keys()) {
    if (visited.has(startKey)) continue;

    const loop = [];
    let prevKey = -1;
    let curKey = startKey;

    while (curKey !== undefined && !visited.has(curKey)) {
      visited.add(curKey);
      const node = neighbours.get(curKey);
      // Shift the padding offset back to image coordinates; clamp the half-pixel
      // border overshoot into the viewBox.
      loop.push([
        clamp(node.pt[0] - 1, 0, width),
        clamp(node.pt[1] - 1, 0, height),
      ]);
      const [a, b] = node.links;
      const next = a === prevKey ? b : a;
      prevKey = curKey;
      curKey = next;
    }

    if (loop.length >= 3) loops.push(loop);
  }
  return loops;
}

/* ---- 3. Simplify (Ramer–Douglas–Peucker) --------------------------------- */

// RDP on a closed ring: split at the vertex farthest from the first point so
// the two open halves can each be simplified, then stitch them back together.
function simplifyClosed(ring, eps) {
  const n = ring.length;
  if (n < 4) return ring.slice();

  let split = 1;
  let far = -1;
  for (let i = 1; i < n; i++) {
    const d = dist2(ring[0], ring[i]);
    if (d > far) {
      far = d;
      split = i;
    }
  }

  const half1 = rdpOpen(ring.slice(0, split + 1), eps);
  const half2 = rdpOpen(ring.slice(split).concat([ring[0]]), eps);
  // Drop each half's last point (shared with the other half's first).
  return half1.slice(0, -1).concat(half2.slice(0, -1));
}

// Iterative RDP for an open polyline; always keeps the two endpoints.
function rdpOpen(pts, eps) {
  const n = pts.length;
  if (n < 3) return pts.slice();

  const keep = new Uint8Array(n);
  keep[0] = keep[n - 1] = 1;

  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = -1;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const d = perpDist(pts[i], pts[a], pts[b]);
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (idx !== -1 && maxD > eps) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }

  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[i]);
  return out;
}

// Perpendicular distance from point p to the (infinite) line through a, b.
function perpDist(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len === 0) return Math.hypot(p[0] - a[0], p[1] - a[1]);
  return Math.abs(dx * (a[1] - p[1]) - dy * (a[0] - p[0])) / len;
}

/* ---- 4. Smooth (corner-aware closed Catmull-Rom → cubic Bézier) ----------- */

// Converts a closed ring into cubic-Bézier segments. Smooth vertices get the
// usual Catmull-Rom tangent; sharp turns (> CORNER_THRESHOLD_DEG) get a zero
// tangent so the curve keeps a crisp corner there instead of rounding it.
function smoothToBezier(points) {
  const n = points.length;
  if (n < 3) return { start: points[0], segments: [] };

  const k = V.SMOOTH_TENSION / 6;
  const cornerCos = Math.cos((V.CORNER_THRESHOLD_DEG * Math.PI) / 180);

  // Per-vertex tangent (zeroed at corners).
  const tan = new Array(n);
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    tan[i] = isCorner(p0, p1, p2, cornerCos)
      ? [0, 0]
      : [(p2[0] - p0[0]) * k, (p2[1] - p0[1]) * k];
  }

  const segments = [];
  for (let i = 0; i < n; i++) {
    const a = points[i];
    const b = points[(i + 1) % n];
    const ta = tan[i];
    const tb = tan[(i + 1) % n];
    segments.push({
      c1: [a[0] + ta[0], a[1] + ta[1]],
      c2: [b[0] - tb[0], b[1] - tb[1]],
      end: b,
    });
  }
  return { start: points[0], segments };
}

// A vertex is a corner when the path direction turns by more than the
// threshold (i.e. the incoming/outgoing edges are far from collinear).
function isCorner(p0, p1, p2, cornerCos) {
  const ux = p1[0] - p0[0];
  const uy = p1[1] - p0[1];
  const vx = p2[0] - p1[0];
  const vy = p2[1] - p1[1];
  const lu = Math.hypot(ux, uy);
  const lv = Math.hypot(vx, vy);
  if (lu === 0 || lv === 0) return false;
  // cos of the turn angle; below cornerCos means a sharper turn than allowed.
  return (ux * vx + uy * vy) / (lu * lv) < cornerCos;
}

/* ---- 5. Emit SVG --------------------------------------------------------- */

function toSvg(paths, width, height) {
  let d = "";
  for (const { start, segments } of paths) {
    if (!segments.length) continue;
    d += `M${fmt(start[0])} ${fmt(start[1])}`;
    for (const s of segments) {
      d += `C${fmt(s.c1[0])} ${fmt(s.c1[1])} ${fmt(s.c2[0])} ${fmt(s.c2[1])} ${fmt(s.end[0])} ${fmt(s.end[1])}`;
    }
    d += "Z";
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" ` +
    `width="${width}" height="${height}">` +
    `<rect width="${width}" height="${height}" fill="#fff"/>` +
    `<path fill="#000" fill-rule="evenodd" d="${d}"/>` +
    `</svg>`
  );
}

/* ---- Small geometry helpers ---------------------------------------------- */

function signedArea(ring) {
  let area = 0;
  for (let i = 0, n = ring.length; i < n; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % n];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return area / 2;
}

function dist2(a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return dx * dx + dy * dy;
}

function clamp(value, lo, hi) {
  return value < lo ? lo : value > hi ? hi : value;
}

// Round to the configured precision and drop the trailing ".0" noise.
function fmt(value) {
  return Number(value.toFixed(V.COORD_DECIMALS)).toString();
}
