/* =========================================================================
   imageStore — single source of truth for the in-memory state.

   Holds the list of loaded images and tracks each one's memory cost
   (footprint). It is also responsible for releasing object URLs
   (URL.revokeObjectURL) on remove/clear to avoid leaks.
   ========================================================================= */

const images = [];
let usedBytes = 0;
let nextId = 1;

// Adds an already loaded/measured image and returns the created item.
// `entry`: { file, url, bytes }
export function add(entry) {
  const item = { id: nextId++, name: entry.file.name, ...entry };
  images.push(item);
  usedBytes += item.bytes || 0;
  return item;
}

// Attaches a conversion result (SVG object URL) to an image, revoking any
// previous result. Keeps the URL lifecycle centralized here. Returns the item.
export function setResult(id, { svgUrl, bytes }) {
  const item = images.find((img) => img.id === id);
  if (!item) return null;

  if (item.svgUrl) {
    URL.revokeObjectURL(item.svgUrl);
    usedBytes -= item.svgBytes || 0;
  }
  item.svgUrl = svgUrl;
  item.svgBytes = bytes || 0;
  usedBytes += item.svgBytes;
  return item;
}

// Removes by id, releasing the object URL(s). Returns true when removed.
export function remove(id) {
  const index = images.findIndex((img) => img.id === id);
  if (index === -1) return false;

  releaseUrls(images[index]);
  usedBytes -= (images[index].bytes || 0) + (images[index].svgBytes || 0);
  images.splice(index, 1);
  return true;
}

// Removes all images, releasing every object URL.
export function clear() {
  for (const img of images) releaseUrls(img);
  images.length = 0;
  usedBytes = 0;
}

// Releases the raster URL and, when present, the SVG result URL.
function releaseUrls(img) {
  URL.revokeObjectURL(img.url);
  if (img.svgUrl) URL.revokeObjectURL(img.svgUrl);
}

// Checks whether a new footprint would exceed the given budget.
// Always allows the first image (so the screen is never left empty).
export function wouldExceed(footprint, budgetBytes) {
  if (images.length === 0) return false;
  return usedBytes + footprint > budgetBytes;
}

export const getAll = () => images.slice();
export const count = () => images.length;
export const isEmpty = () => images.length === 0;
export const getUsedBytes = () => usedBytes;
