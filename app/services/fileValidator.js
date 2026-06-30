/* =========================================================================
   File validation: decides whether a File is an accepted image.
   ========================================================================= */

import { ACCEPTED_MIME, ACCEPTED_EXT } from "../config/constants.js";

// Extracts the extension (lowercase, without the dot) from the file name.
export function getExtension(name) {
  const dot = name.lastIndexOf(".");
  return dot >= 0 ? name.slice(dot + 1).toLowerCase() : "";
}

// Accepts by MIME and, as a fallback, by extension (some formats such as
// .jfif/.jpe do not always carry a MIME type).
export function isAccepted(file) {
  if (file.type && ACCEPTED_MIME.has(file.type.toLowerCase())) return true;
  return ACCEPTED_EXT.has(getExtension(file.name));
}
