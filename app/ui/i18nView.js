/* =========================================================================
   i18nView — applies translations to the static DOM.

   Conventions in the markup:
     - [data-i18n="key"]        → sets textContent
     - [data-i18n-html="key"]   → sets innerHTML (for copy with inline markup;
                                   values come from our own locale files)
     - [data-i18n-attr="attr:key, attr2:key2"] → sets attributes
   Dynamic strings (counter, notice, card labels) are translated directly in
   their own views via t().
   ========================================================================= */

import { t, getLocale } from "../i18n/i18n.js";

export function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });

  root.querySelectorAll("[data-i18n-html]").forEach((el) => {
    el.innerHTML = t(el.dataset.i18nHtml);
  });

  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(",").forEach((pair) => {
      const [attr, key] = pair.split(":").map((s) => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    });
  });

  // Reflect the active locale at the document level.
  document.documentElement.lang = getLocale();
  document.title = t("app.documentTitle");
}
