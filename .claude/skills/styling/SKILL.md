---
name: styling
description: Use when writing or editing CSS / styles.css, adding UI components, or making any visual change in DS Vector. Covers design tokens, BEM naming, dark theme, Flex/Grid layout, motion, responsiveness and accessibility.
---

# Styling rules — DS Vector

These rules keep the UI consistent, clean and easy to maintain. Apply them to
any CSS change.

## 1. Design tokens first

- **Never hard-code colors, radii or shadows** in rules. Use the CSS custom
  properties defined in `:root` (e.g. `var(--primary)`, `var(--bg-elev)`,
  `var(--radius)`).
- If a value is reused or is a theme decision, **promote it to a token** in
  `:root` instead of repeating literals.
- The only acceptable raw color is pure black (`#000`) for image letterboxing,
  which is a functional requirement, not a theme color.

## 2. Theme

- The app uses a **dark theme**. It is deliberate: the square cards letterbox
  non-square images with **black bars**, which blend into a dark UI. Do not
  switch to a light background without revisiting the card treatment.
- Accent semantics: `--primary` (indigo) for primary/neutral actions,
  `--accent` (green) for the **Convert** action, ghost/border style for
  secondary actions like Clear.

## 3. Naming — BEM

- Use **BEM**: `block`, `block__element`, `block--modifier`.
  - Block: `.card`, `.dropzone`, `.btn`, `.toolbar`.
  - Element: `.card__img`, `.card__overlay`, `.brand__text`.
  - Modifier: `.btn--primary`, `.btn--accent`, `.dropzone.is-dragover`.
- State classes use the `is-` prefix (`is-dragover`, `is-busy`) and are toggled
  from JS, never styled inline.
- Keep selectors **flat and class-based**. Avoid IDs in selectors, avoid `>`
  deep chains, avoid element selectors except for base resets.

## 4. Layout

- Prefer **Flexbox** for one-dimensional layouts (toolbars, header, footer) and
  **CSS Grid** for the image grid.
- The grid is responsive via `repeat(auto-fill, minmax(<min>, 1fr))` — do not
  hard-code column counts.
- Cards must stay square using `aspect-ratio: 1 / 1`; images use
  `object-fit: contain` over a black background to produce the letterbox.
- Spacing scale: stick to multiples of `4px` (gaps, paddings) for rhythm.

## 5. Specificity & structure

- Keep specificity low and uniform; one class per concept.
- Order rules by section with a banner comment
  (`/* ---------- Header ---------- */`).
- Group related properties (box model → typography → color → effects).
- No `!important` unless overriding third-party styles (there are none today).

## 6. Motion & interaction

- Transitions belong on the element, short and purposeful
  (`transition: ... 0.15s ease`). Animate `transform`/`opacity`, not layout
  properties (`width`, `top`).
- Every interactive element needs a visible `:hover` and a pressed
  (`:active`) affordance. Respect `:disabled` (reduced opacity, no pointer).

## 7. Responsiveness

- Mobile-friendly: a single `@media (max-width: 640px)` breakpoint adapts the
  header to a column and shrinks grid cells. Add breakpoints only when a real
  layout break occurs, not per device.

## 8. Accessibility

- Maintain readable contrast against the dark background (body text on
  `--bg`/`--bg-elev` must stay legible).
- Decorative SVGs use `aria-hidden="true"`; actionable icons sit inside a
  `<button>` with an `aria-label`.
- Do not remove focus outlines without providing an equally visible
  replacement.

## 9. Comments & language

- CSS comments are in **English** (project-wide rule). User-facing copy lives
  in HTML/JS and stays in **Portuguese**.
