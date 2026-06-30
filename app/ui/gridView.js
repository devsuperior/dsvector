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
      <div class="card__actions">
        <button class="card__remove" type="button" aria-label="${escapeHtml(t("card.remove"))}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </div>
  `;

  card.querySelector(".card__remove").addEventListener("click", () => onRemove?.(item.id));
  els.grid.appendChild(card);
}

// Shows the vectorized SVG result in the card and adds a download button.
export function showResult(id, { svgUrl, downloadName }) {
  const card = els.grid.querySelector(`.card[data-id="${id}"]`);
  if (!card) return;

  card.classList.add("card--converted");
  const img = card.querySelector(".card__img");
  if (img) img.src = svgUrl; // raster preview → traced SVG

  const actions = card.querySelector(".card__actions");
  let link = actions.querySelector(".card__download");
  if (!link) {
    link = document.createElement("a");
    link.className = "card__download";
    link.setAttribute("aria-label", t("card.download"));
    link.innerHTML =
      `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 11l5 5 5-5M5 21h14" /></svg>`;
    actions.prepend(link);
  }
  link.href = svgUrl;
  link.download = downloadName;
}

// Removes the matching card from the DOM.
export function removeCard(id) {
  els.grid.querySelector(`.card[data-id="${id}"]`)?.remove();
}

// Clears the entire grid.
export function clearGrid() {
  els.grid.innerHTML = "";
}

// Re-localizes the action buttons of already-rendered cards (locale change).
export function refreshLabels() {
  const removeLabel = t("card.remove");
  els.grid.querySelectorAll(".card__remove").forEach((b) => b.setAttribute("aria-label", removeLabel));
  const downloadLabel = t("card.download");
  els.grid.querySelectorAll(".card__download").forEach((a) => a.setAttribute("aria-label", downloadLabel));
}
