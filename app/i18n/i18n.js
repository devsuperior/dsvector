/* =========================================================================
   i18n — minimal internationalization core (no library).

   Holds the active locale, translates keys with `{placeholder}` interpolation,
   detects the initial locale (Brazil → pt-BR) and notifies subscribers on
   runtime changes. The chosen locale is persisted in localStorage so it wins
   over auto-detection on the next visit.
   ========================================================================= */

import enUS from "./locales/en-us.js";
import ptBR from "./locales/pt-br.js";

const LOCALES = {
  [enUS.code]: enUS,
  [ptBR.code]: ptBR,
};

const DEFAULT_LOCALE = enUS.code; // en-US
const STORAGE_KEY = "ds-vector.locale";

let current = DEFAULT_LOCALE;
const listeners = new Set();

// Lightweight, safe localStorage access (may be blocked/unavailable).
function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}
function writeStored(code) {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    /* ignore */
  }
}

// Picks the initial locale: saved preference > Brazil detection > default.
function detect() {
  const saved = readStored();
  if (saved && LOCALES[saved]) return saved;

  const langs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language].filter(Boolean);

  for (const tag of langs) {
    const lower = tag.toLowerCase();
    // pt / pt-BR language, or any locale whose region is Brazil (xx-BR).
    if (lower === "pt" || lower.startsWith("pt-") || lower.split("-")[1] === "br") {
      return ptBR.code;
    }
  }
  return DEFAULT_LOCALE;
}

function interpolate(template, params) {
  return template.replace(/\{(\w+)\}/g, (_, key) =>
    key in params ? String(params[key]) : `{${key}}`
  );
}

/* ------------------------------- Public API ------------------------------ */

// Resolves the initial locale. Call once at startup before rendering.
export function init() {
  current = detect();
  return current;
}

export function getLocale() {
  return current;
}

// Locale metadata for building the language switcher.
export function availableLocales() {
  return Object.values(LOCALES).map(({ code, name, flag }) => ({ code, name, flag }));
}

// Changes the locale at runtime and notifies subscribers.
export function setLocale(code) {
  if (!LOCALES[code] || code === current) return;
  current = code;
  writeStored(code);
  for (const fn of listeners) fn(current);
}

// Subscribes to locale changes; returns an unsubscribe function.
export function onChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Translates a key with optional `{placeholder}` params. Falls back to the
// default locale and, finally, to the key itself.
export function t(key, params) {
  const table = LOCALES[current].messages;
  const fallback = LOCALES[DEFAULT_LOCALE].messages;
  const template = table[key] ?? fallback[key] ?? key;
  return params ? interpolate(template, params) : template;
}
