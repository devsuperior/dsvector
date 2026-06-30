/* =========================================================================
   DOM access: centralized element references and low-level utilities.
   ========================================================================= */

export const els = {
  fileInput: document.getElementById("fileInput"),
  addBtn: document.getElementById("addBtn"),
  convertBtn: document.getElementById("convertBtn"),
  clearBtn: document.getElementById("clearBtn"),
  dropzone: document.getElementById("dropzone"),
  grid: document.getElementById("grid"),
  counter: document.getElementById("counter"),
  notice: document.getElementById("notice"),
  langSwitcher: document.getElementById("langSwitcher"),
};

// Escapes text for safe insertion into HTML.
export function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
