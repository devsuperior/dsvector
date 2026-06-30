/* =========================================================================
   languageSwitcher — custom dropdown to change the language at runtime.

   A native <select> cannot render SVG flags in its options, so this is a small
   custom dropdown (button + list). It stays library-free and reflects locale
   changes coming from anywhere via i18n.onChange.
   ========================================================================= */

import * as i18n from "../i18n/i18n.js";
import { t } from "../i18n/i18n.js";

let root;
let btn;
let menu;
let flagEl;
let codeEl;
let open = false;

export function mount(container) {
  root = container;
  root.classList.add("lang");

  const options = i18n
    .availableLocales()
    .map(
      (l) => `
        <li class="lang__option" role="option" data-code="${l.code}">
          <span class="lang__flag">${l.flag}</span>
          <span class="lang__name">${l.name}</span>
        </li>`
    )
    .join("");

  root.innerHTML = `
    <button type="button" class="lang__btn" aria-haspopup="listbox" aria-expanded="false">
      <span class="lang__flag"></span>
      <span class="lang__code"></span>
      <svg class="lang__chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
    </button>
    <ul class="lang__menu" role="listbox" hidden>${options}</ul>
  `;

  btn = root.querySelector(".lang__btn");
  menu = root.querySelector(".lang__menu");
  flagEl = btn.querySelector(".lang__flag");
  codeEl = btn.querySelector(".lang__code");

  btn.addEventListener("click", toggle);
  menu.addEventListener("click", (e) => {
    const option = e.target.closest(".lang__option");
    if (!option) return;
    i18n.setLocale(option.dataset.code);
    close();
    btn.focus();
  });

  // Close on outside click / Escape.
  document.addEventListener("click", (e) => {
    if (open && !root.contains(e.target)) close();
  });
  document.addEventListener("keydown", (e) => {
    if (open && e.key === "Escape") {
      close();
      btn.focus();
    }
  });

  i18n.onChange(sync);
  sync();
}

// Reflects the active locale on the button and the selected option.
function sync() {
  const code = i18n.getLocale();
  const active = i18n.availableLocales().find((l) => l.code === code);

  flagEl.innerHTML = active.flag;
  codeEl.textContent = code.split("-")[0].toUpperCase(); // EN / PT
  btn.setAttribute("aria-label", t("lang.switch"));
  btn.title = t("lang.switch");

  menu.querySelectorAll(".lang__option").forEach((li) => {
    li.setAttribute("aria-selected", String(li.dataset.code === code));
  });
}

function toggle() {
  open ? close() : openMenu();
}
function openMenu() {
  open = true;
  menu.hidden = false;
  btn.setAttribute("aria-expanded", "true");
}
function close() {
  open = false;
  menu.hidden = true;
  btn.setAttribute("aria-expanded", "false");
}
