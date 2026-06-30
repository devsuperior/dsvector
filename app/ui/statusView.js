/* =========================================================================
   statusView — screen visual states: empty/grid toggle, counter, "loading"
   state and the skipped-images notice.

   All user-facing copy comes from i18n (t()). The last notice state is kept so
   it can be re-localized when the language changes at runtime.
   ========================================================================= */

import { els } from "./dom.js";
import { t } from "../i18n/i18n.js";

let lastNotice = { skipped: 0, reason: "" };

// Reflects the current count: toggles dropzone/grid, counter and buttons.
export function refresh({ count }) {
  const has = count > 0;

  els.dropzone.hidden = has;
  els.grid.hidden = !has;
  els.convertBtn.disabled = !has;
  els.clearBtn.disabled = !has;

  els.counter.textContent = has
    ? t(count === 1 ? "status.count.one" : "status.count.other", { count })
    : t("status.empty");
}

// "Loading" state: disables controls while the queue is processed.
export function setBusy(busy) {
  els.addBtn.disabled = busy;
  els.dropzone.classList.toggle("is-busy", busy);
  if (busy) els.counter.textContent = t("status.loading");
}

// "Converting" state: locks the toolbar while images are vectorized. The
// controller calls refresh() afterwards, which restores the button states.
export function setConverting(busy) {
  els.addBtn.disabled = busy;
  els.convertBtn.disabled = busy;
  els.clearBtn.disabled = busy;
  els.grid.classList.toggle("is-busy", busy);
  if (busy) els.counter.textContent = t("status.converting");
}

// Records and renders the skipped-images notice.
export function showNotice(skipped, reason) {
  lastNotice = { skipped, reason };
  renderNotice();
}

// Re-renders the notice from the last recorded state (used on locale change).
export function refreshNotice() {
  renderNotice();
}

export function hideNotice() {
  lastNotice = { skipped: 0, reason: "" };
  els.notice.hidden = true;
}

function renderNotice() {
  const { skipped, reason } = lastNotice;
  if (skipped <= 0) {
    els.notice.hidden = true;
    return;
  }
  const reasonText = reason ? t(`reason.${reason}`) : t("reason.generic");
  els.notice.textContent = t(skipped === 1 ? "notice.one" : "notice.other", {
    count: skipped,
    reason: reasonText,
  });
  els.notice.hidden = false;
}
