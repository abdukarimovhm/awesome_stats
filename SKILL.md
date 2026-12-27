---
name: mlu-explain-stats-style
description: Strict design system, layout geometry, typography, D3 visualization craft, scrollytelling architecture, and Python/pandas integration rules derived directly from aws-samples/aws-mlu-explain. Every page, component, and interactive statistics essay in Awesome Stats MUST strictly adhere to this specification.
---

# MLU-Explain Visual Essay Specification (Strict Style Guide)

Derived from direct inspection of `aws-samples/aws-mlu-explain` (`index.html`, `css/styles.css`, `js/index.js`, `code/starter-mlu-explain`, `code/linear-regression`, `code/roc-auc`, `code/precision-recall`, `code/neural-networks`).

> **Core Aesthetic Rule:** MLU-Explain is a **brutalist-editorial technical zine**, NEVER a SaaS dashboard.
> No sticky top navbars. No rounded-2xl shadowed SaaS cards. No pill-badge clutter. No KPI dashboard grids. Crisp ink, generous whitespace, sharp corners, honest axes, live KaTeX math, and focused interactive visualizations.

---

## 1. Attribution Requirement

Every site footer, homepage/README, and article `<Resources />` band MUST credit:
- **Amazon Machine Learning University's MLU-Explain** (`https://mlu-explain.github.io/`, `https://github.com/aws-samples/aws-mlu-explain`, sample code MIT-0, documentation CC-BY-SA-4.0).
- Core open-source libraries used (**Svelte**, **D3.js**, **KaTeX**, **Pyodide**, **pandas**, **NumPy**, **SciPy**).

---

## 2. Color Palette & Tokens

All colors map directly to MLU-Explain's official CSS variables (`code/linear-regression/public/assets/styles/global.css` & `css/styles.css`):

```css
:root {
  /* Core Neutrals */
  --squidink: #232f3e;       /* Primary text, sharp borders, regression/reference lines, axis strokes */
  --darksquidink: #161e2d;   /* Code block background, deep ink */
  --paper: #f1f3f3;          /* Article page background */
  --stone: #d4dada;          /* Slider track, subtle dividers */
  --white: #ffffff;

  /* Brand & Semantic Accents */
  --smile: #ff9900;          /* Default article primary: underlines, buttons, slider thumbs, Resources band */
  --coral-home: #fc6a49;     /* Homepage signature accent & RoughNotation highlights */
  --cosmos: #df2a5d;         /* Errors, residuals, outliers, alert highlights */
  --sky: #2074d5;            /* Secondary series / comparison */
  --aqua: #007faa;           /* Median / robust series */
  --violet: #7c5aed;         /* Quartiles / IQR / box plot accent */
  --anchor: #003181;         /* Deep blue accent */
  --lab: #38ef7d;            /* Positive / success highlight */
  --peach: #ffad97;          /* Soft warm accent */
  --rind: #fbd8bf;           /* Soft orange tint */

  /* Active Article Theme Variables (can be overridden per article) */
  --bg: var(--paper);
  --default: var(--squidink);
  --primary: var(--smile);
  --secondary: var(--smile);

  /* Layout Rhythm */
  --max-width: 600px;        /* Single-column reading width for prose & headers */
  --size-default: 16px;
}
```

### Forbidden Styling Anti-Patterns
- **NO** Tailwind rounded cards (`rounded-xl`, `rounded-2xl`) with drop shadows (`shadow-sm`, `shadow-md`) around prose, scrolly steps, or charts.
- **NO** sticky full-width top navigation bar (`<header class="sticky top-0 ...">`).
- **NO** pill-shaped filter bars, reading-time badges, or marketing feature grids.
- **NO** dark-mode SaaS chrome competing with the sticky scrolly chart.

---

## 3. Typography System

MLU-Explain uses **Amazon Ember Display Heavy** (display/headers), **Amazon Ember / Display Light** (homepage & readable sans), and **Amazon Ember Mono** (article body in `linear-regression` & math/code captions). Since Amazon Ember is proprietary, we use clean open-source equivalents with matching proportions and weights:

- `--font-heavy`: `'Archivo Black', 'Space Grotesk', sans-serif` (bold geometric display — ALL-CAPS article titles, `.body-header`, `.bold`, `.logo`)
- `--font-main`: `'IBM Plex Mono', monospace` (for article `.body-text`, `.step-content`, interactive labels — matching `linear-regression`) OR `'IBM Plex Sans', sans-serif` (for homepage prose & light subtitles)
- `--font-sans-light`: `'IBM Plex Sans', sans-serif` (weight `300`/`400` for homepage `#intro-container p` and `.article-description` at `21px / 29px`)
- `--font-mono`: `'IBM Plex Mono', monospace` (for code blocks, data values, SVG ticks, and `.highlight-text`)

### Type Scale (Exact Reference Measurements)
- **Homepage Title (`.intro-wordmark`)**: `<Wordmark size="lg" />` at `3.75rem` (`2.9rem` mobile), `--font-heavy`, `#232f3e`, stacked on two lines with a five-bar histogram highlight (60% tint of `--coral-home`) behind `STATS`.
- **Homepage Subtitle (`.subtitle`)**: `1.4rem`, bold, wrapped in a **RoughNotation** `highlight` (`rgba(252, 106, 73, 0.4)`).
- **Homepage Body & Card Descriptions**: `21px`, `line-height: 29px`, `letter-spacing: 0.1px`, weight `300`.
- **Homepage Section Segue (`.section-segue`)**: `1.5rem`, wrapped in a **RoughNotation** `underline` (`rgba(252, 106, 73, 0.5)`).
- **Article Giant Title (`#intro-hed`)**: `4.5rem–5.5rem` desktop (`3rem` mobile), `text-transform: uppercase`, `letter-spacing: 1.5px`, `--font-heavy`, centered inside `max-width: 640px`.
- **Article Subtitle (`#intro-sub`)**: `1.35rem`, centered, `opacity: 0.75`, `padding: 1.5rem 0`.
- **Article Section Header (`.body-header`)**: `35px` desktop (`28px` mobile), `--font-heavy`, `max-width: 600px`, `margin: 0 auto`, `text-align: left`, `padding-top: 2.5rem; padding-bottom: 0.5rem`, **`text-decoration: underline; text-decoration-color: var(--primary); text-underline-offset: 4px;`**.
- **Article Body Text (`.body-text`)**: `16px`, `line-height: 1.6em`, `max-width: 600px`, `margin: 0 auto`, `text-align: left`, `color: var(--squidink)`.
- **Inline Emphasis (`.bold`)**: `--font-heavy` (weight 700–800) inline headings directly above paragraphs (`<span class="bold">Let's Be More Specific</span><br />`).
- **Section Divider (`hr`)**: `margin: 3rem auto; width: 3%; border: 3px solid var(--primary);`

---

## 4. Homepage Architecture (`index.html` + `css/styles.css`)

1. **Background:** Crisp white with subtle dual peach-coral ambient wash:
   ```css
   background:
     linear-gradient(217deg, rgba(247, 152, 128, 0.32), rgba(245, 241, 241, 0) 35.71%),
     linear-gradient(0deg, rgba(247, 152, 128, 0.22), rgba(245, 241, 241, 0) 10.71%),
     #ffffff;
   ```
2. **NO Top Navigation Bar.** Opens straight into `<section id="intro">`:
   - `min-height: 68vh`, centered inside `main { max-width: 1500px; margin: auto; }`.
   - `#intro-container`: `display: grid; grid-template-columns: 55% 42%; column-gap: 2rem; max-width: 72%; margin: auto; align-items: center;`.
   - Left column: Large histogram wordmark (no separate icon), RoughNotation-highlighted subtitle, and 2 short crisp paragraphs explaining the project + explicit attribution to MLU-Explain.
   - Right column (`#image-container`): Clean, bespoke line-art / technical whiteboard SVG illustration (hidden on `<606px` mobile).
3. **Articles Section (`#articles-section`)**:
   - `max-width: 75%; margin: auto; padding-top: 3rem;`
   - `.section-segue` with RoughNotation underline (`Explore Published Articles...`).
   - `.articles-container`: **2-column spacious grid** (`grid-template-columns: repeat(2, 1fr); column-gap: 5rem; row-gap: 5rem;`).
   - Each `.article-card`:
     - Flat layout (NO outer card box or shadow!).
     - `.imgBx`: full-width thumbnail with sharp `border: 1px solid #232f3e` (0px radius) and a crisp visual illustration + bold article title banner.
     - `.article-description`: `21px`, `line-height: 29px`, concise 2–3 sentence summary.
     - **Signature `.content-button` ("Dive In."):**
       - `border: 1px solid #232f3e; border-radius: 0; background: transparent; font-size: 1.4rem; padding: 4px 14px; position: relative; z-index: 1;`
       - Offset `::before` highlight bar: `background-color: rgba(252, 106, 73, 0.55); width: 100%; height: 1.8rem; position: absolute; z-index: -1; left: -0.25rem; top: 0.3rem;`.
       - Planned/upcoming articles appear in a lighter, understated "Coming Next" list below the published grid rather than cluttering published cards.

---

## 5. Article Page Architecture (`code/linear-regression/src/App.svelte`)

Every article follows this exact vertical cadence on `--paper` (`#f1f3f3`) background:

1. **`<Logo />`**: Minimal centered wordmark at the very top linking back to `/`. Uses `<Wordmark size="sm" />`: one line at `20px`, with low histogram bars under `STATS` in a 60% tint of the lesson's accent color. No full-width bar, no sticky header.
2. **`<Title />`**: Centered `max-width: 640px` block with giant uppercase `#intro-hed`, muted `#intro-sub`, and `#intro__date` (author / attribution line).
3. **`<Intro />`**: Pure `600px` single-column editorial prose introducing the problem, core notation rendered via **KaTeX** (`katexify(tex, displayMode)`), variable bullet definitions, and inline hover tooltips (`[ℹ]` in `var(--primary)` showing `#232f3e` tooltip box on hover).
4. **Scrollytelling Section (`#scrolly`)**:
   - Breaks out to `max-width: 1500px; margin: auto;`.
   - Flex row (`.scrolly-container { display: flex; }`):
     - **Left (`.steps-container`, `flex: 1 1 40%; z-index: 10;`):**
       - Each `.step` has `height: 100vh–110vh; display: flex; place-items: center; justify-content: center;`.
       - Each `.step-content` is a crisp, flat, sharp-cornered box:
         ```css
         background: var(--bg);
         border: 4px solid var(--squidink);
         border-radius: 1px;
         padding: 1rem 1.25rem;
         max-width: 500px;
         width: 82%;
         text-align: left;
         font-family: var(--font-main);
         font-size: 16px;
         line-height: 1.5;
         ```
       - Step boxes can include inline **KaTeX**, inline **pandas one-liners**, and inline `.slider` controls (just like `ScrollyRegression.svelte` step 3!).
       - End with `<div class="spacer" />` (`height: 35vh`).
     - **Right (`.charts-container`, `position: sticky; top: 14%; width: 52%; height: 72vh; margin-right: 4%;`):**
       - **Pure, borderless, spacious D3 visualization canvas** — NO SaaS card box, NO crowded code editor crammed underneath it during scrolling!
       - Every state transition uses smooth interpolation (`svelte/motion` `tweened` or CSS transitions).
   - **Mobile (`@media (max-width: 950px)`):** Folds to `flex-direction: column-reverse` overlap scroll (`background: rgba(241, 243, 243, 0.93)` on `.step-content`, chart sticky at top).
5. **Deep-Dive Interactive Concept Sections** (e.g., `MeanSquaredError.svelte` / `ClosedForm.svelte` pattern):
   - Starts with `600px` `.body-header` + `.body-text` + KaTeX equations explaining one focused concept (e.g., *Center: Mean vs. Median*, *Spread: Variance, Std Dev & IQR*, *Outliers & Box Plots*, *Shape & Skewness*).
   - Transitions into a clean **`max-width: 1000px` 2-column interactive lab** (`grid-template-columns: 46% 54%`):
     - Left column: flat solid `--primary` action buttons (`border: none; border-radius: 0; padding: 8px 16px; color: white; hover: outline: 2px solid #232f3e;`), MLU square-thumb `.slider` inputs (`20px × 20px` square thumb in `var(--primary)` on `var(--stone)` track), and **live-updating KaTeX formulas** showing the actual plugged-in numbers!
     - Right column: clean D3 SVG visualization (interactive/draggable!).
   - Followed by a clean `600px` interpretation paragraph.
6. **MLU-Style Tabbed Explorer (`Tabs.svelte` pattern)**:
   - Sharp `2px solid var(--primary)` tabs (`border-bottom: 2px solid var(--primary)`) inside `max-width: 1000px` for comparing related scenarios or switching between **Visual Playground** and **Python / `pandas` Lab**.
7. **Full-Bleed `<Resources />` Footer Band**:
   - `background-color: var(--primary); color: white; padding: 3rem 0 4rem;`
   - Centered `600px` `.body-header` (white text, underlined in `#232f3e` or white), `.resource-item` links to textbooks, MLU-Explain, Seeing Theory, D3, KaTeX, Svelte, and Pyodide.

---

## 6. D3 Visualization Craft (Exact `Scatterplot.svelte` Rules)

Every SVG chart MUST follow these visual conventions:
- **Canvas:** Transparent directly on `#f1f3f3` (`var(--paper)`), no white boxed card frame unless inside a `Tabs` `.box`.
- **Gridlines (`.grid-line`):** `stroke: black; stroke-dasharray: 4; opacity: 0.075;`.
- **Axis Lines (`.axis-line`):** `stroke: #232f3e; stroke-width: 1;`.
- **Axis Labels (`.axis-label`):** `text-transform: uppercase; font-size: 0.85rem; font-weight: bold; fill: #232f3e;`.
- **Axis Ticks (`.axis-text`):** `font-size: 0.8rem; font-family: var(--font-mono); fill: #232f3e;`.
- **Data Points:** Bold solid fills (`var(--primary)` `#ff9900`, `var(--aqua)` `#007faa`, `var(--cosmos)` `#df2a5d` for outliers/residuals), crisp `1.5px` stroke when needed, generous radius (`5.5–7px`), smooth motion on state changes.
- **Residual / Deviation Lines:** `stroke: var(--cosmos); stroke-width: 1.8; opacity: 0.55;`.
- **Reference / Fit Lines:** `stroke: var(--squidink); stroke-width: 3;`.
- **Stroked Direct Annotations (`.highlight-text`):**
  ```css
  text-transform: uppercase;
  font-family: var(--font-mono);
  paint-order: stroke fill;
  stroke: var(--squidink);
  stroke-width: 4px;
  stroke-linejoin: round;
  fill: white;
  font-size: 0.78rem;
  letter-spacing: 1.5px;
  ```
- **Direct Manipulation First:** Whenever a concept involves sensitivity (outliers, slope, threshold, sample size), let the reader **drag directly on the SVG** or adjust an MLU square-thumb slider and see both the chart and live KaTeX formula update immediately.

---

## 7. Integrating Python, `pandas`, `numpy` & Pyodide (Without Breaking MLU-Explain Style)

Our unique extension on top of MLU-Explain is pairing every statistical concept with idiomatic Python (`pandas`, `numpy`, `scipy`). To preserve MLU-Explain's clarity and aesthetic:

1. **Never crowd the sticky scrollytelling chart.** During `#scrolly`, keep the sticky side 100% pure D3 chart. Put brief `pandas` expressions inline inside the `.step-content` card (`df["salary_k"].median()`) when helpful.
2. **Dedicated Brutalist-Editorial Code Blocks (`CodeBlock.svelte`):**
   - Placed naturally in the flow at `max-width: 760px` (or `1000px` inside a lab/tab) — right below the interactive concept visual it reproduces.
   - Styled strictly in MLU-Explain tokens:
     - **0px–2px border radius** (sharp corners, never rounded-xl).
     - **`border: 3px solid var(--squidink)`** (matches `.step-content`).
     - Header bar in `--squidink` (`#232f3e`) with uppercase monospace title, live-sync indicator, flat sharp Copy button, and flat solid `--primary` (`#ff9900`) **"Run in Browser"** button.
     - Code body in `--darksquidink` (`#161e2d`) with clean `IBM Plex Mono` syntax highlighting.
   - **Hybrid Pyodide Execution:**
     - Zero load by default — instant static highlighted Python synced with the current interactive chart state (including dragged data points!).
     - Clicking **"Run in Browser"** unlocks editing (`Shift+Enter`), lazy-loads Pyodide + `numpy`/`pandas`/`scipy` from CDN, and renders real stdout + sharp-bordered `pandas.DataFrame` HTML tables directly below.
3. **Interactive Sync Rule:** Any interactive lab on the page (e.g., dragging an outlier dot or switching datasets) MUST keep its paired Python/`pandas` code block synced with the exact values currently visible in the D3 chart, so running the code reproduces the exact numbers on screen to the decimal.

---

## 8. Math & Interactive Helpers

- **KaTeX (`src/lib/math/katexify.ts`):** Always use `katex.renderToString(expr, { displayMode, throwOnError: false })` with `katex/dist/katex.min.css` imported globally.
- **Inline Tooltips (`src/lib/actions/tooltip.ts`):** Use `[ℹ]` superscript spans (`class="info-tooltip"`) with a hover action rendering a crisp `#232f3e` floating explanation box — preserving MLU-Explain's conversational side-notes without cluttering main prose.
---

## 9. Legibility, Perception & Accessibility Standards
*(Synthesized from `abdiraimov-otabek/dashboard-design-skill` and `dickwu/apple-design-skill`, adapted to MLU-Explain's editorial zine aesthetic)*

- **Readable Body Scale (No Cramped Small Text):**
  - Article `.body-text`: **`18px` `IBM Plex Sans`** (regular `400` weight — avoid thin/light weights for small text), `line-height: 1.65`, `max-width: 680px`.
  - Scrolly `.step-content`: **`17px` `IBM Plex Sans`**, `line-height: 1.6`, `max-width: 520px`.
  - Interactive controls (buttons, tabs, toggles): **`14px–14.5px`**, minimum `36px` hit height.
  - Code blocks & DataFrame output tables: **`14.5px` `IBM Plex Mono`**, `line-height: 1.6`.
  - Live KaTeX equation panels: **`16px`** with generous `line-height: 1.75` and `overflow: visible`.
  - SVG chart text: minimum **`12.5px`** for ticks/annotations and **`13.5px–14px`** for marker labels and axis titles inside a `640px` viewBox so rendered size stays comfortably readable at every viewport width.
- **Tabular Figures (`tabular-nums`):** Every dynamic numeric readout (sliders, live equations, SVG labels, output tables) MUST use `font-variant-numeric: tabular-nums` so numbers never twitch horizontally during dragging.
- **Salience & Quiet Surfaces:** Keep healthy data calm and reserve bright `#df2a5d` (cosmos) for outliers, residuals, and attention-requiring deltas so the eye lands on the key insight in under 1 second.
- **Contrast & Non-Color Cues:** All body and muted chart captions MUST meet WCAG AA (`≥ 4.5:1` on `#f1f3f3`); never rely on color alone (pair dashed vs. solid lines, shapes, fulcrums, and direct text labels).
- **Motion Discipline:** Morph transitions smoothly (`200–240ms`), disable transitions during active pointer drag for 1:1 tracking, and turn off all transitions under `@media (prefers-reduced-motion: reduce)`.

---

## 10. Companion Notebooks & CSV Export Pattern

Every published lesson MUST provide:
1. A canonical `.ipynb` in `notebooks/` and clean `.csv` files in `data/` (regenerated via `pnpm run notebooks`).
2. `<NotebookActions />` in the article header (`↓ Download Notebook (.ipynb)`, `↗ View on GitHub`, `↗ Open in Colab`) and in the Interactive Lab (exporting the reader's live modified points/parameters as `.ipynb` and `.csv`).
3. Self-healing notebook data loading (`../data/<file>.csv` → raw GitHub URL → inline fallback) so downloaded notebooks never fail with `FileNotFoundError`.


