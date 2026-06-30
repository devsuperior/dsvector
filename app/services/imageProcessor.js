/* =========================================================================
   imageProcessor — image processing/conversion.

   Reserved for the "Convert" button action, to be implemented. Keep all
   pixel-manipulation/encoding logic here (e.g. via canvas, OffscreenCanvas
   or Web Workers) so controllers and views stay clean.
   ========================================================================= */

/**
 * Converts/processes the loaded images.
 * @param {Array<{id:number, file:File, url:string, name:string}>} images
 * @returns {Promise<void>}
 */
export async function convert(images) {
  // TODO: implement once the conversion action is defined.
  console.log("[imageProcessor] convert:", images.length, "image(s).");
}
