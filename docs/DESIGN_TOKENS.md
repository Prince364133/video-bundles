# DESIGN_TOKENS.md — Centralized CSS Custom Properties & Theme Map

> **Synchronization Rule:** Every custom property below matches `src/styles/tokens.css` and Tailwind CSS v4 `@theme inline` inside `src/styles/globals.css` 1:1.

```css
:root {
  /* --------------------------------------------------------------------------
     1. COLOR TOKENS — Crimson Romance Brand, Surfaces, Ink & Borders
     -------------------------------------------------------------------------- */
  --color-bg-canvas: #ffffff;            /* Pure White primary canvas */
  --color-bg-blush: #fff7f7;             /* Blush White secondary editorial band */
  --color-bg-subtle: #fff7f7;            /* Alias to Blush White for shared primitives */
  --color-surface-card: #ffffff;         /* Elevated crisp card surface */
  --color-surface-brand-tint: #fdecee;   /* Soft rose-blush wash (6.91:1 w/ Crimson) */
  --color-surface-accent-tint: #fff0f2;  /* Soft Romance Red highlight surface */

  --color-brand-primary: #a30f2d;        /* Crimson primary CTA & brand (7.88:1 w/ White) */
  --color-brand-primary-hover: #7a0b22;  /* Deep Crimson hover/active (11.06:1 w/ White) */
  --color-brand-secondary: #d92745;      /* Romance Red accent (4.85:1 w/ White) */
  --color-brand-wine: #5e091a;           /* Deep Wine editorial contrast surface */

  --color-ink-primary: #251d20;          /* Primary Text (16.47:1 on White; 15.60:1 on Blush) */
  --color-ink-secondary: #766a6e;        /* Secondary Text (5.18:1 on White; 4.90:1 on Blush) */
  --color-ink-inverse: #ffffff;          /* White text on Crimson / Wine fills */
  --color-ink-inverse-blush: #fff7f7;    /* Blush White text on dark Crimson/Wine surfaces */
  --color-ink-rose-light: #ffe4e8;       /* Soft rose eyebrow ink on Deep Wine (11.45:1) */

  --color-border-subtle: #f0dce0;        /* Soft blush-rose hairline divider */
  --color-border-control: #8c7d82;       /* Interactive control border (3.71:1+ WCAG 1.4.11) */
  --color-focus-ring: #a30f2d;           /* Visible Crimson keyboard focus ring */

  /* Semantic Status Colors (Paired with icons & explicit text) */
  --color-status-success-fg: #166534;
  --color-status-success-bg: #ecfdf3;
  --color-status-success-border: #86efac;

  --color-status-warning-fg: #92400e;
  --color-status-warning-bg: #fef3c7;
  --color-status-warning-border: #fcd34d;

  --color-status-error-fg: #991b1b;
  --color-status-error-bg: #fef2f2;
  --color-status-error-border: #fca5a5;

  --color-status-info-fg: #1e40af;
  --color-status-info-bg: #eff6ff;
  --color-status-info-border: #93c5fd;

  /* --------------------------------------------------------------------------
     2. TYPOGRAPHY TOKENS
     -------------------------------------------------------------------------- */
  --font-serif: var(--font-newsreader), Georgia, "Times New Roman", serif;
  --font-sans: var(--font-plus-jakarta), system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace;

  --text-display: clamp(2.125rem, 1.45rem + 2.8vw, 3.75rem);
  --text-h1: clamp(1.875rem, 1.35rem + 2.1vw, 3rem);
  --text-h2: clamp(1.5rem, 1.2rem + 1.3vw, 2.25rem);
  --text-h3: clamp(1.2rem, 1.08rem + 0.5vw, 1.5rem);
  --text-lead: clamp(1.0625rem, 1rem + 0.3vw, 1.25rem);
  --text-body: 1rem;
  --text-sm: 0.875rem;
  --text-xs: 0.75rem;

  --leading-display: 1.1;
  --leading-heading: 1.2;
  --leading-snug: 1.35;
  --leading-body: 1.65;

  --measure-prose: 65ch;
  --measure-narrow: 52ch;

  /* --------------------------------------------------------------------------
     3. SPACING, CONTAINERS & TARGET SIZING
     -------------------------------------------------------------------------- */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.25rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-10: 2.5rem;
  --space-12: 3rem;
  --space-16: 4rem;
  --space-20: 5rem;
  --space-24: 6rem;
  --space-32: 8rem;

  --container-max: 82.5rem;
  --container-reading: 48rem;
  --gutter-inline: clamp(1rem, 4vw, 3rem);

  --target-size-min: 24px;
  --target-size-touch: 44px;
  --header-height: 4.5rem;

  /* --------------------------------------------------------------------------
     4. BORDER RADII, BORDERS, ELEVATION & MOTION
     -------------------------------------------------------------------------- */
  --radius-sm: 0.25rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  --radius-xl: 1rem;
  --radius-pill: 9999px;

  --border-width-hairline: 1px;
  --border-width-accent: 2px;
  --border-width-focus: 3px;

  --shadow-none: none;
  --shadow-card: 0 2px 10px rgb(37 29 32 / 0.05);
  --shadow-card-hover: 0 12px 28px rgb(37 29 32 / 0.09);
  --shadow-drawer: 0 20px 48px rgb(37 29 32 / 0.18);

  --transition-fast: 150ms cubic-bezier(0.2, 0.8, 0.2, 1);
  --transition-base: 220ms cubic-bezier(0.2, 0.8, 0.2, 1);

  --z-base: 0;
  --z-sticky: 20;
  --z-header: 40;
  --z-toast: 60;
  --z-modal: 80;
}
```
