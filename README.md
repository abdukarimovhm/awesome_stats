# Awesome Stats — Visual Statistics + Python & pandas

Interactive scrollytelling essays for statistics that connect visual intuition directly to idiomatic Python (`pandas`, `numpy`, `scipy.stats`), with an opt-in in-browser Python sandbox powered by Pyodide.

## Inspiration & Attributions

This project is built from scratch with a modern static architecture, directly inspired by:

- **[Amazon MLU-Explain](https://mlu-explain.github.io/)** ([`aws-samples/aws-mlu-explain`](https://github.com/aws-samples/aws-mlu-explain)) — for pioneering the clean Svelte + D3 scrollytelling format for ML/data science education (sample code MIT-0, documentation CC-BY-SA-4.0).
- **[Seeing Theory](https://seeing-theory.brown.edu/)** (Brown University) — for visual intuition around probability and statistical inference.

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

- `notebooks/00-intro-to-pandas.ipynb` — Lesson 0 (DataFrame Anatomy, Boolean Masks, Vectorized `.assign()`, Split–Apply–Combine `groupby()`, and `NaN` Handling)
- `notebooks/01-descriptive-statistics.ipynb` — Lesson 1 (Center, Spread, Variance Squares, Tukey 1.5×IQR Fences, Z-Scores, 1D Anscombe Demo)
- `notebooks/02-central-limit-theorem.ipynb` — Lesson 2 (Sampling Distributions, Standard Error, SciPy Shapiro-Wilk Verification)
- `data/*.csv` — Clean CSV datasets (`team_compensation.csv`, `startup_salaries.csv`, `espresso_shots.csv`, `support_tickets.csv`, `bootcamp_exams.csv`, `same_summary_twins.csv`, `ecommerce_orders.csv`)

Each notebook automatically loads `../data/<file>.csv` when cloned locally, or falls back to raw GitHub CSV / inline data so cells run cleanly in JupyterLab, VS Code, or Google Colab.

Regenerate canonical notebooks and CSVs after updating datasets:

```bash
pnpm run notebooks
```

## GitHub Pages Deployment (`github.io`)

This project is pre-configured for **GitHub Pages** via `.github/workflows/deploy.yml` and `@sveltejs/adapter-static`:

- **Live URL (project site):** `https://abdukarimovhm.github.io/awesome_stats/`
- **Subpath routing:** `svelte.config.js` reads `BASE_PATH` (automatically set to `/awesome_stats` in GitHub Actions, or empty for `*.github.io` root repos and local development).
- **Jekyll bypass:** `static/.nojekyll` is copied into `build/.nojekyll` so SvelteKit's `_app/` bundles are served cleanly.

To publish for the first time:

```bash
git init -b main
git add .
git commit -m "Initial Awesome Stats release"
gh repo create abdukarimovhm/awesome_stats --public --source=. --push
```

Then in GitHub: **Settings → Pages → Build and deployment → Source → GitHub Actions** (the workflow deploys automatically on every push to `main`).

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
