/* =========================================================================
   imageLoader — orchestrates image loading under a memory budget.

   SEQUENTIAL loading: each file is validated and measured before being
   accepted. As soon as the memory budget is exceeded, we stop and the
   remaining images are skipped (load only the first ones "while there is
   memory" within the budget).
   ========================================================================= */

import { MEMORY } from "../config/constants.js";
import { isAccepted } from "./fileValidator.js";
import { computeBudgetBytes, measureDecodedBytes } from "./memoryBudget.js";
import * as store from "../core/imageStore.js";

const budgetBytes = computeBudgetBytes();

let loading = false;
export const isLoading = () => loading;

/**
 * Loads a list of files while respecting the memory budget.
 * @param {FileList|File[]} fileList
 * @param {object} handlers
 * @param {(item) => void} handlers.onAdded   called for each accepted image
 * @returns {Promise<{added:number, skipped:number, reason:string}>}
 */
export async function loadFiles(fileList, { onAdded } = {}) {
  if (loading) return { added: 0, skipped: 0, reason: "" };

  const incoming = Array.from(fileList).filter(isAccepted);
  if (incoming.length === 0) return { added: 0, skipped: 0, reason: "" };

  loading = true;
  let added = 0;
  let skipped = 0;
  let reason = "";

  try {
    for (let i = 0; i < incoming.length; i++) {
      const file = incoming[i];

      // Cheap guard: single file too large.
      if (file.size > MEMORY.MAX_FILE_BYTES) {
        skipped++;
        reason = reason || "size";
        continue;
      }

      // URL.createObjectURL points to the in-memory file — nothing is
      // uploaded to any server.
      const url = URL.createObjectURL(file);

      let decodedBytes;
      try {
        decodedBytes = await measureDecodedBytes(url);
      } catch {
        // Browser could not decode it (unsupported TIFF, corrupted file).
        URL.revokeObjectURL(url);
        skipped++;
        reason = reason || "format";
        continue;
      }

      // Estimated total cost: decoded bitmap + raw bytes kept alive by the
      // object URL.
      const footprint = decodedBytes + file.size;

      if (store.wouldExceed(footprint, budgetBytes)) {
        URL.revokeObjectURL(url);
        skipped += incoming.length - i; // all remaining
        reason = "memory";
        break;
      }

      const item = store.add({ file, url, bytes: footprint });
      added++;
      onAdded?.(item);
    }
  } finally {
    loading = false;
  }

  return { added, skipped, reason };
}
