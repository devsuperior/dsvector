/* =========================================================================
   gridView — renders the cards in the grid.
   DOM only: receives data and callbacks; knows nothing about the store or
   events.
   ========================================================================= */

import { els, escapeHtml } from "./dom.js";
import { getExtension } from "../services/fileValidator.js";
import { t } from "../i18n/i18n.js";

// Renders a card for the image. `onRemove(id)` is called when remove is clicked.
export function renderCard(item, { onRemove } = {}) {
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.id = String(item.id);

  const ext = getExtension(item.name).toUpperCase() || "IMG";
  const safeName = escapeHtml(item.name);

  card.innerHTML = `
    <span class="card__badge">${ext}</span>
    <img class="card__img" src="${item.url}" alt="${safeName}" loading="lazy" />
    <div class="card__overlay">
      <span class="card__name" title="${safeName}">${safeName}</span>
      <button class="card__remove" type="button" aria-label="${escapeHtml(t("card.remove"))}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  `;

  card.querySelector(".card__remove").addEventListener("click", () => onRemove?.(item.id));
  els.grid.appendChild(card);
}

// Removes the matching card from the DOM.
export function removeCard(id) {
  els.grid.querySelector(`.card[data-id="${id}"]`)?.remove();
}

// Clears the entire grid.
export function clearGrid() {
  els.grid.innerHTML = "";
}

// Re-localizes the remove buttons of already-rendered cards (locale change).
export function refreshLabels() {
  const label = t("card.remove");
  els.grid.querySelectorAll(".card__remove").forEach((b) => b.setAttribute("aria-label", label));
}
