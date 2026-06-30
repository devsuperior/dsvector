/* =========================================================================
   appController — orchestrates the screen events.

   Connects user interactions (click, file selection, drag & drop) to the
   services (loader/processor), the store and the views. Holds no business
   rules and does no direct pixel manipulation.
   ========================================================================= */

import { els } from "../ui/dom.js";
import * as store from "../core/imageStore.js";
import * as loader from "../services/imageLoader.js";
import * as processor from "../services/imageProcessor.js";
import * as grid from "../ui/gridView.js";
import * as status from "../ui/statusView.js";
import * as i18n from "../i18n/i18n.js";
import { applyTranslations } from "../ui/i18nView.js";
import * as languageSwitcher from "../ui/languageSwitcher.js";

// Updates counter/states according to the store.
function syncStatus() {
  status.refresh({ count: store.count() });
}

// Loads selected/dropped files.
async function handleFiles(fileList) {
  if (loader.isLoading()) return;

  status.setBusy(true);
  const { skipped, reason } = await loader.loadFiles(fileList, {
    onAdded: (item) => {
      grid.renderCard(item, { onRemove: handleRemove });
      syncStatus(); // live feedback while loading
    },
  });
  status.setBusy(false);
  syncStatus();
  status.showNotice(skipped, reason);
}

function handleRemove(id) {
  if (!store.remove(id)) return;
  grid.removeCard(id);
  status.hideNotice(); // space freed: clear the notice
  syncStatus();
}

function handleClear() {
  store.clear();
  grid.clearGrid();
  status.hideNotice();
  syncStatus();
}

let converting = false;

async function handleConvert() {
  if (converting || loader.isLoading() || store.isEmpty()) return;

  converting = true;
  status.setConverting(true);
  try {
    const { converted, skipped, reason } = await processor.convert(store.getAll());
    for (const r of converted) {
      store.setResult(r.id, { svgUrl: r.svgUrl, bytes: r.bytes });
      grid.showResult(r.id, { svgUrl: r.svgUrl, downloadName: r.downloadName });
      grid.markStatus(r.id, "converted");
    }
    for (const s of skipped) grid.markStatus(s.id, "skipped");
    status.showNotice(skipped.length, reason);
  } finally {
    converting = false;
    status.setConverting(false);
    syncStatus();
  }
}

// Wires drag & drop on the dropzone.
function wireDragAndDrop() {
  ["dragenter", "dragover"].forEach((evt) =>
    els.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropzone.classList.add("is-dragover");
    })
  );
  ["dragleave", "drop"].forEach((evt) =>
    els.dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      els.dropzone.classList.remove("is-dragover");
    })
  );
  els.dropzone.addEventListener("drop", (e) => {
    if (e.dataTransfer?.files) handleFiles(e.dataTransfer.files);
  });

  // Prevents dropping a file outside the dropzone from opening it in the browser.
  window.addEventListener("dragover", (e) => e.preventDefault());
  window.addEventListener("drop", (e) => e.preventDefault());
}

// Re-applies all translations when the language changes at runtime.
function onLocaleChange() {
  applyTranslations();      // static markup ([data-i18n*], title, <html lang>)
  syncStatus();             // counter / empty state
  status.refreshNotice();   // re-localize the skipped-images notice
  grid.refreshLabels();     // re-localize already-rendered cards
}

// Controller entry point.
export function init() {
  // i18n must be resolved and applied before anything renders.
  i18n.init();
  applyTranslations();
  languageSwitcher.mount(els.langSwitcher);
  i18n.onChange(onLocaleChange);

  els.addBtn.addEventListener("click", () => els.fileInput.click());

  els.fileInput.addEventListener("change", (e) => {
    handleFiles(e.target.files);
    els.fileInput.value = ""; // allow re-selecting the same file later
  });

  els.clearBtn.addEventListener("click", handleClear);
  els.convertBtn.addEventListener("click", handleConvert);

  wireDragAndDrop();
  syncStatus();
}
