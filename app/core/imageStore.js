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

// Removes by id, releasing the object URL. Returns true when removed.
export function remove(id) {
  const index = images.findIndex((img) => img.id === id);
  if (index === -1) return false;

  URL.revokeObjectURL(images[index].url);
  usedBytes -= images[index].bytes || 0;
  images.splice(index, 1);
  return true;
}

// Removes all images, releasing every object URL.
export function clear() {
  for (const img of images) URL.revokeObjectURL(img.url);
  images.length = 0;
  usedBytes = 0;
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
