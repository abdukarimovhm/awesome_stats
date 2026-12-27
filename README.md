<picture>
  <source media="(prefers-color-scheme: dark)" srcset="design/wordmark-small-dark.svg">
  <img src="design/wordmark-small.svg" alt="Awesome Stats" width="520">
</picture>

# Visual Statistics + Python & pandas

**Live Site:** [abdukarimovhm.github.io/awesome_stats](https://abdukarimovhm.github.io/awesome_stats/) · **Visual Learning Guide & 14-Book Reading List:** [abdukarimovhm.github.io/awesome_stats/guide/](https://abdukarimovhm.github.io/awesome_stats/guide/)

Interactive scrollytelling essays for statistics that pair visual intuition directly with idiomatic Python (`pandas`, `numpy`, `scipy.stats`). Designed around a **high-school-accessible, Zero → Linear Regression** 4-Act progression (reading honest charts first, then averages/spread, spotting chart lies, visual probability & biases, sampling/inference, and `y = mx + b` linear regression) before handing off to 14 hosted Amazon MLU-Explain Machine Learning essays. Every original lesson features reactive D3 visualizations synced to scroll steps and sliders, an opt-in in-browser Python sandbox powered by Pyodide, and downloadable companion Jupyter notebooks + CSV datasets.

## Interactive Lessons

### Statistics + Python & pandas (Original)

- **Code Bridge (Step 00) — [Intro to pandas: From Python Loops to DataFrames](https://abdukarimovhm.github.io/awesome_stats/articles/intro-to-pandas/)** — DataFrame anatomy, boolean masks, vectorized columns, Split–Apply–Combine `groupby()`, and handling `NaN`s.
- **Act 1 · Step 01 — [Reading Charts & Shapes: Your Visual Toolkit](https://abdukarimovhm.github.io/awesome_stats/articles/reading-charts-and-shapes/)** — Meet dot plots, honest zero-baseline bar charts, histograms, box plots paired with raw dots, and scatterplots before touching heavy formulas.
- **Act 1 · Step 02 — [Descriptive Statistics: Center, Spread & Shape](https://abdukarimovhm.github.io/awesome_stats/articles/descriptive-statistics/)** — Drag outliers in real time and watch mean, median, standard deviation, IQR, and Tukey fences respond alongside `.describe()` and `.quantile()`.
- **Act 1 · Step 03 — [How Charts Lie (and How to Spot It)](https://abdukarimovhm.github.io/awesome_stats/articles/how-charts-lie/)** — Interactive 5-trap "Chart Crime Simulator" (truncated axes + Tufte's Lie Factor, radius vs. area bubbles, dual-axis illusions, cherry-picked timelines, and histogram binning) with live Python audits.
- **Act 3 · Step 06 — [The Central Limit Theorem](https://abdukarimovhm.github.io/awesome_stats/articles/central-limit-theorem/)** — Explore why sample means of skewed real-world data converge to a bell curve and verify it with `pandas` and `scipy.stats`.

### Machine Learning Concepts (via Amazon MLU-Explain)

All 14 interactive visual ML essays from [Amazon MLU-Explain](https://mlu-explain.github.io/) ([`aws-samples/aws-mlu-explain`](https://github.com/aws-samples/aws-mlu-explain)) are hosted directly under `static/mlu/`:

- [Neural Networks](https://abdukarimovhm.github.io/awesome_stats/mlu/neural-networks/index.html)
- [Equality of Odds](https://abdukarimovhm.github.io/awesome_stats/mlu/equality-of-odds/index.html)
- [Logistic Regression](https://abdukarimovhm.github.io/awesome_stats/mlu/logistic-regression/index.html)
- [Linear Regression](https://abdukarimovhm.github.io/awesome_stats/mlu/linear-regression/index.html)
- [Reinforcement Learning](https://abdukarimovhm.github.io/awesome_stats/mlu/reinforcement-learning/index.html)
- [ROC & AUC](https://abdukarimovhm.github.io/awesome_stats/mlu/roc-auc/index.html)
- [Cross-Validation](https://abdukarimovhm.github.io/awesome_stats/mlu/cross-validation/index.html)
- [Train, Test, and Validation Sets](https://abdukarimovhm.github.io/awesome_stats/mlu/train-test-validation/index.html)
- [Precision & Recall](https://abdukarimovhm.github.io/awesome_stats/mlu/precision-recall/index.html)
- [Random Forest](https://abdukarimovhm.github.io/awesome_stats/mlu/random-forest/index.html)
- [Decision Trees](https://abdukarimovhm.github.io/awesome_stats/mlu/decision-tree/index.html)
- [The Bias–Variance Tradeoff](https://abdukarimovhm.github.io/awesome_stats/mlu/bias-variance/index.html)
- [Double Descent: A Visual Introduction](https://abdukarimovhm.github.io/awesome_stats/mlu/double-descent/index.html)
- [Double Descent: A Mathematical Explanation](https://abdukarimovhm.github.io/awesome_stats/mlu/double-descent2/index.html)

## Inspiration, Attributions & Licenses

- **[Amazon MLU-Explain](https://mlu-explain.github.io/)** ([`aws-samples/aws-mlu-explain`](https://github.com/aws-samples/aws-mlu-explain)) — Copyright 2021 Amazon.com, Inc. or its affiliates. The 14 ML visual essays bundled in `static/mlu/` are redistributed under [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/) (documentation/article content) and MIT-0 (sample code). Bundled license files live in `static/mlu/licenses/` (`LICENSE`, `LICENSE-SAMPLECODE`, `LICENSE-SUMMARY`, `THIRD-PARTY-LICENSES`). Modifications made to the upstream static builds: Google Analytics tracking tags removed and a floating "← Awesome Stats" navigation & attribution bar added.
- **[Seeing Theory](https://seeing-theory.brown.edu/)** (Brown University) — inspiration for visual intuition around probability and statistical inference.

## Stack

- **SvelteKit 5** + `@sveltejs/adapter-static` (100% static HTML/CSS/JS — deployable to GitHub Pages, Vercel, or Cloudflare Pages)
- **D3.js** for reactive SVG distributions, histograms, and overlays
- **Tailwind CSS v4**
- **Hybrid Python / Pyodide**:
  - Instant, zero-load syntax-highlighted Python/pandas code blocks synchronized with every scroll step and slider
  - Opt-in **"Run in browser"** mode that lazy-loads Pyodide (WebAssembly) + `numpy`, `pandas`, and `scipy` from CDN and renders live `stdout` and `pandas.DataFrame` tables locally

## Local Development

```bash
pnpm install
pnpm dev
```

## Companion Notebooks & CSV Datasets

Every interactive lesson includes both live in-browser Python (Pyodide) **and** standalone Jupyter notebooks + CSV files:

- `notebooks/00-intro-to-pandas.ipynb` — Code Bridge (DataFrame Anatomy, Boolean Masks, Vectorized `.assign()`, Split–Apply–Combine `groupby()`, and `NaN` Handling)
- `notebooks/01-descriptive-statistics.ipynb` — Step 02 (Center, Spread, Variance Squares, Tukey 1.5×IQR Fences, Z-Scores, 1D Anscombe Demo)
- `notebooks/02-central-limit-theorem.ipynb` — Step 06 (Sampling Distributions, Standard Error, SciPy Shapiro-Wilk Verification)
- `notebooks/03-reading-charts-and-shapes.ipynb` — Step 01 (Dot Plots, Bar Charts, Histograms, Box Plots & Scatterplots)
- `notebooks/04-how-charts-lie.ipynb` — Step 03 (Tufte Lie Factor, Dual-Axis Pearson `r`, Cherry-Picked Windows & Binning Audits)
- `data/*.csv` — 14 clean CSV datasets across all published lessons

Each notebook automatically loads `../data/<file>.csv` when cloned locally, or falls back to raw GitHub CSV / inline data so cells run cleanly in JupyterLab, VS Code, or Google Colab.

Regenerate canonical notebooks and CSVs after updating datasets:

```bash
pnpm run notebooks
```

## GitHub Pages Deployment (`github.io`)

This site is automatically built and deployed to **GitHub Pages** on every push to `main` via `.github/workflows/deploy.yml` and `@sveltejs/adapter-static`:

- **Live URL:** [https://abdukarimovhm.github.io/awesome_stats/](https://abdukarimovhm.github.io/awesome_stats/)
- **Subpath routing:** `svelte.config.js` reads `BASE_PATH` (automatically set to `/awesome_stats` in GitHub Actions, or empty for `*.github.io` root repos and local development).
- **Jekyll bypass:** `static/.nojekyll` is copied into `build/.nojekyll` so SvelteKit's `_app/` bundles are served cleanly.

## Type Check & Static Build

```bash
pnpm check
pnpm build
pnpm preview
```

## Adding a New Interactive Essay

1. Register article metadata in `src/lib/data/articles.ts`.
2. Add your interactive D3 visualization component in `src/lib/components/<topic>/`.
3. Create `src/routes/articles/<slug>/+page.svelte` combining `Scrolly`, your visual stage, and `CodeSandbox`.
