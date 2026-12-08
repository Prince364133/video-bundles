# DESIGN_SYSTEM.md — UI Architecture, Contrast Matrix & Component Rules

**Governance Rule:** Every surface, typography scale, spacing step, component variant, and interaction pattern across the application must derive from `src/styles/tokens.css` (synchronized 1:1 with `docs/DESIGN_TOKENS.md`).

---

## 1. Visual Hierarchy & Layout Architecture

- **Canvas Rhythm:** Alternates crisp **White (`#FFFFFF`)** and soft **Blush White (`#FFF7F7`)** editorial bands separated by `1px solid #F0DCE0` hairlines, anchored sparingly by rich **Deep Wine / Crimson (`#A30F2D` / `#5E091A`)** hero/featured sections.
- **Restrained Elevation:** Paper-flat cards with hairline borders (`#F0DCE0`) and subtle shadows (`0 2px 10px rgb(37 29 32 / 0.05)`). Hover lifts use `@media (hover: hover)` only.
- **Containers:**
  - `--container-max`: `82.5rem` (`1320px`) wide editorial layout grid (`12` columns on desktop, `2` on tablet, `1` on mobile)
  - `--container-reading`: `48rem` (`768px`) narrow reading measure (`<= 65ch`) for About, Help Centre, Legal Placeholders, and Legal Notices

---

## 2. Verified WCAG 2.2 AA Contrast Matrix

| Foreground | Background | Ratio | Requirement | Status |
|---|---|---|---|---|
| `#251D20` (Primary Text) | `#FFFFFF` (White) | **16.47 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#251D20` (Primary Text) | `#FFF7F7` (Blush White) | **15.60 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#766A6E` (Secondary Text) | `#FFFFFF` (White) | **5.18 : 1** | >= 4.5:1 | **PASS (AA)** |
| `#766A6E` (Secondary Text) | `#FFF7F7` (Blush White) | **4.90 : 1** | >= 4.5:1 | **PASS (AA)** |
| `#FFFFFF` (White) | `#A30F2D` (Crimson) | **7.88 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#FFF7F7` (Blush White) | `#A30F2D` (Crimson) | **7.47 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#A30F2D` (Crimson) | `#FFFFFF` (White) | **7.88 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#A30F2D` (Crimson) | `#FFF7F7` (Blush White) | **7.47 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#A30F2D` (Crimson) | `#FDECEE` (Rose Tint) | **6.91 : 1** | >= 4.5:1 | **PASS (AA+)** |
| `#FFFFFF` (White) | `#D92745` (Romance Red) | **4.85 : 1** | >= 4.5:1 | **PASS (AA)** |
| `#D92745` (Romance Red) | `#FFFFFF` (White) | **4.85 : 1** | >= 4.5:1 | **PASS (AA)** |
| `#D92745` (Romance Red) | `#FFF7F7` (Blush White) | **4.60 : 1** | >= 4.5:1 | **PASS (AA)** |
| `#FFFFFF` (White) | `#7A0B22` (Crimson Hover) | **11.06 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#FFF7F7` (Blush White) | `#5E091A` (Deep Wine) | **13.01 : 1** | >= 4.5:1 | **PASS (AAA)** |
| `#8C7D82` (Control Border) | `#FFF7F7` / `#FFFFFF` | **3.71 / 3.91 : 1** | >= 3.0:1 (1.4.11) | **PASS (AA)** |

---

## 3. Navigation & Responsive System

- **Skip Link:** First focusable link (`Skip to main content` -> `#main-content`).
- **Desktop Header (`>= 1024px`):** Brand mark (`Crimson Romance`) + clean horizontal navigation (`Home`, `Catalogue`, `About`, `Help Centre`, `Contact`, `Legal Notices`) + understated `Preview Status` / `Admin` utility entry. Zero aggressive buy CTAs.
- **Mobile & Tablet Navigation (`< 1024px`):** Brand mark + high-contrast **Menu** button (`44x44px` minimum touch target, `aria-expanded`, `aria-controls`) opening an accessible native `<dialog>` navigation drawer supporting `Escape` close, backdrop click close, focus restoration, and full keyboard traversal.
- **Footer (All Routes):** Editorial brand note, preview review status notice, 3 structured columns (*Platform*, *Support & Governance*, *Policies & Legal*), and clear non-approval transparency disclosure.

---

## 4. Motion, Accessibility & State Feedback

- **Purposeful Motion:** Only GPU-friendly properties (`transform`, `opacity`, `background-color`, `border-color`) over `150ms–220ms cubic-bezier(0.2, 0.8, 0.2, 1)`. Zero decorative continuous marquees or parallax bloat.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` collapses transition and animation durations to `0.01ms`.
- **Keyboard Focus:** `3px solid #A30F2D` outline with `3px` offset (`:focus-visible`), `scroll-padding-top: calc(var(--header-height) + 1rem)`, and `@media (forced-colors: active)` fallbacks.
- **Non-Color Status Indicators:** Every status badge (catalogue states `DRAFT` through `REMOVED`, form errors, preview notices) pairs icon + text + border contrast — never color alone.
