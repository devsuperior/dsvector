---
name: javascript
description: Use when writing or editing any JavaScript under app/ in DS Vector — controllers, services, core or ui modules. Covers pure ES Modules, the layered architecture and import direction, naming, async/DOM and memory-safety (object-URL) rules.
---

# JavaScript rules — DS Vector

The app is **pure JavaScript with native ES Modules**. No framework, no build
step, no bundler, no TypeScript, no npm runtime dependencies. Keep it that way.

## 1. Modules & structure

- One responsibility per module; prefer **named exports** over default exports.
- Respect the layering (see `CLAUDE.md`). Dependency direction is one-way:
  **controllers → services / ui → core / config**. Never import upward.
  - `services/` and `core/` must **not** touch the DOM.
  - `ui/` must **not** hold business rules or read the store directly.
  - `controllers/` is the only layer that wires events to services and views.
- Always include the `.js` extension in import paths (required by native ESM in
  the browser).

## 2. Language & comments

- **Code and comments in English.** User-facing strings stay in **Portuguese**.
  Keep a clear split: logic/reason codes (e.g. `"memory"`, `"format"`,
  `"size"`) are English; displayed text is Portuguese and lives in the view
  layer (`ui/statusView.js`) or HTML.
- Comments explain **why**, not what.

## 3. Naming

- `camelCase` for variables/functions, `UPPER_SNAKE_CASE` for constants,
  `PascalCase` only for constructor-like factories (none today).
- Event handlers in the controller use the `handle*` prefix
  (`handleFiles`, `handleRemove`).
- View functions are verbs describing the DOM effect (`renderCard`,
  `clearGrid`, `showNotice`).

## 4. State & memory safety

- All shared state lives in `core/imageStore.js` — **no global variables**
  elsewhere.
- Every `URL.createObjectURL` must have a matching `URL.revokeObjectURL`.
  Revocation is centralized in `imageStore` (`remove`/`clear`) and in the
  loader for rejected files. Do not create object URLs outside these paths
  without revoking them.
- Keep the memory budget accounting consistent: when you add to `usedBytes`,
  ensure the matching subtraction exists on removal.

## 5. Async & DOM

- Use `async/await`; avoid `.then()` chains except for trivial one-liners.
- Image loading is **sequential and budget-aware** by design (see
  `services/imageLoader.js`). Do not parallelize it in a way that defeats the
  memory guard.
- Use optional chaining for event payloads and callbacks
  (`e.dataTransfer?.files`, `onAdded?.(item)`).

## 6. Internationalization (i18n)

- **Never hard-code user-facing text.** Every visible string is a translation
  key resolved via `t(key, params)` from `i18n/i18n.js`, or a `data-i18n` /
  `data-i18n-html` / `data-i18n-attr` attribute applied by `ui/i18nView.js`.
- Add new keys to **all** locale files (`i18n/locales/*.js`). Locales are
  `en-US` (default) and `pt-BR`. Interpolation uses `{placeholder}`.
- Dynamic views (`statusView`, `gridView`) translate at render time; on a
  locale change the controller re-applies translations and re-renders them.
- A new language is a new `i18n/locales/<code>.js` (with a `flag` SVG)
  registered in `i18n/i18n.js`; the switcher discovers it automatically.

## 7. Safety

- Any user-controlled text inserted as HTML (e.g. file names) must go through
  `escapeHtml` from `ui/dom.js`. Note: `data-i18n-html` values come only from
  our own locale files, never from user input.
- Prefer `textContent` over `innerHTML` when not building markup.

## 8. The "Convert" feature

- Implement the conversion logic in `services/imageProcessor.js`. Keep
  pixel/encode work there (canvas / OffscreenCanvas / Web Workers as needed).
  The controller should only call `processor.convert(store.getAll())`; the view
  should only reflect progress/results.
