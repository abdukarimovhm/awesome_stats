import { githubRawUrl, githubRepoUrl } from '$lib/config/site';
import {
	DATASET_PRESETS,
	SAME_SUMMARY_TWINS,
	type DataPoint,
	type DatasetId
} from '$lib/stats/descriptive';
import { DISTRIBUTIONS, type DistributionId } from '$lib/stats/distributions';
import {
	TEAM_ROWS,
	type Department,
	type NaStrategy
} from '$lib/stats/pandasIntro';
import {
	CAFE_ORDERS,
	SHAPE_DATASETS,
	STUDY_SCATTER,
	type ChartMode,
	type ShapeDatasetId
} from '$lib/stats/chartsIntro';
import {
	BINNING_SAMPLE,
	DUAL_AXIS_SERIES,
	NOISY_METRIC_36M,
	RETENTION_QUARTERS,
	type ChartLiesState,
	type CrimeMode
} from '$lib/stats/chartLies';

export interface NotebookCellSpec {
	cell_type: 'markdown' | 'code';
	source: string;
}

export interface NbFormatV4 {
	nbformat: 4;
	nbformat_minor: 5;
	metadata: {
		kernelspec: {
			display_name: string;
			language: string;
			name: string;
		};
		language_info: {
			name: string;
			version: string;
		};
	};
	cells: Array<
		| {
				cell_type: 'markdown';
				id: string;
				metadata: Record<string, unknown>;
				source: string[];
		  }
		| {
				cell_type: 'code';
				id: string;
				execution_count: null;
				metadata: Record<string, unknown>;
				outputs: never[];
				source: string[];
		  }
	>;
}

function toLines(text: string): string[] {
	const raw = text.replace(/\r\n/g, '\n').split('\n');
	return raw.map((line, idx) => (idx < raw.length - 1 ? `${line}\n` : line));
}

export function createNotebook(cells: NotebookCellSpec[]): NbFormatV4 {
	return {
		nbformat: 4,
		nbformat_minor: 5,
		metadata: {
			kernelspec: {
				display_name: 'Python 3',
				language: 'python',
				name: 'python3'
			},
			language_info: {
				name: 'python',
				version: '3.11'
			}
		},
		cells: cells.map((cell, idx) => {
			const id = `cell-${String(idx + 1).padStart(2, '0')}`;
			if (cell.cell_type === 'markdown') {
				return {
					cell_type: 'markdown',
					id,
					metadata: {},
					source: toLines(cell.source)
				};
			}
			return {
				cell_type: 'code',
				id,
				execution_count: null,
				metadata: {},
				outputs: [],
				source: toLines(cell.source)
			};
		})
	};
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
	const blob = new Blob([content], { type: mimeType });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadNotebook(filename: string, notebook: NbFormatV4): void {
	const json = JSON.stringify(notebook, null, 2) + '\n';
	downloadTextFile(filename, json, 'application/x-ipynb+json');
}

export const DATASET_CSV_MAP: Record<DatasetId, string> = {
	salaries: 'data/startup_salaries.csv',
	symmetric: 'data/espresso_shots.csv',
	tickets: 'data/support_tickets.csv',
	bimodal: 'data/bootcamp_exams.csv'
};

export function pointsToCsv(columnName: string, points: DataPoint[]): string {
	const header = `row_id,${columnName},note`;
	const lines = points.map((p, idx) => {
		const val = Number.isInteger(p.value) ? String(p.value) : p.value.toFixed(2);
		const note = (p.label ?? '').replace(/,/g, ';');
		return `${idx + 1},${val},${note}`;
	});
	return [header, ...lines].join('\n') + '\n';
}

function formatPyList(values: number[]): string {
	return '[' + values.map((v) => (Number.isInteger(v) ? String(v) : v.toFixed(2))).join(', ') + ']';
}

/**
 * Generates a complete, self-healing Lesson 1 Jupyter Notebook.
 * - If `useInlineLiveSnapshot` is true (Lab export), embeds the user's exact live points directly.
 * - Otherwise tries `../data/<file>.csv` -> raw GitHub URL -> inline fallback so it never errors.
 */
export function buildDescriptiveNotebook(opts: {
	presetId: DatasetId;
	points: DataPoint[];
	useInlineLiveSnapshot?: boolean;
}): NbFormatV4 {
	const { presetId, points, useInlineLiveSnapshot = false } = opts;
	const preset = DATASET_PRESETS[presetId];
	const col = preset.columnName;
	const csvRelPath = DATASET_CSV_MAP[presetId];
	const csvRawUrl = githubRawUrl(csvRelPath);
	const twinsRawUrl = githubRawUrl('data/same_summary_twins.csv');
	const values = points.map((p) => p.value);

	const loadCell = useInlineLiveSnapshot
		? `import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# Exported directly from your live interactive Awesome Stats session (${values.length} points)
values = ${formatPyList(values)}
df = pd.DataFrame({"${col}": values})
s = df["${col}"]
print(f"Loaded live lab snapshot: {len(df)} rows (${preset.label})")
df.head()`
		: `from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

# Self-healing data loader: uses local ../data CSV if cloned, else raw GitHub CSV, else inline fallback
LOCAL_CSV = Path("..") / "${csvRelPath}"
RAW_CSV_URL = "${csvRawUrl}"
INLINE_FALLBACK = ${formatPyList(values)}

if LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({len(df)} rows)")
else:
    try:
        df = pd.read_csv(RAW_CSV_URL)
        print(f"Loaded GitHub CSV: {RAW_CSV_URL} ({len(df)} rows)")
    except Exception:
        df = pd.DataFrame({"${col}": INLINE_FALLBACK})
        print(f"Using built-in fallback dataset ({len(df)} rows)")

s = df["${col}"]
df.head()`;

	return createNotebook([
		{
			cell_type: 'markdown',
			source: `# Lesson 1: Descriptive Statistics — Center, Spread & Shape

Companion notebook from **Awesome Stats** (${githubRepoUrl()}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Active Dataset:** ${preset.label} (\`${col}\`, ${values.length} observations)
- **Mode:** ${useInlineLiveSnapshot ? 'Exported live from your interactive browser session' : `Canonical lesson dataset (\`${csvRelPath}\`)`}

Run cells top-to-bottom in JupyterLab, VS Code, or Google Colab.`
		},
		{
			cell_type: 'code',
			source: loadCell
		},
		{
			cell_type: 'markdown',
			source: `## 1. Quick Overview with \`.describe()\``
		},
		{
			cell_type: 'code',
			source: `s.describe().round(2).to_frame(name="${col}_summary")`
		},
		{
			cell_type: 'markdown',
			source: `## 2. Center: Mean vs. Median & The Seesaw Balance Law

The sample mean $\\bar{x}$ is the physical balance point where signed distances sum to zero: $\\sum (x_i - \\bar{x}) = 0$.`
		},
		{
			cell_type: 'code',
			source: `mean_val = s.mean()
median_val = s.median()
trimmed_10 = s.sort_values().iloc[int(len(s) * 0.1) : int(len(s) * 0.9)].mean()

print(f"Sum of (x - mean) [seesaw balance]: {(s - mean_val).sum():+.6f}")
print(f"Mean (sensitive to outliers)      : {mean_val:.2f} ${preset.unit}")
print(f"Median (50th percentile)          : {median_val:.2f} ${preset.unit}")
print(f"Mean - Median gap                 : {mean_val - median_val:+.2f} ${preset.unit}")
print(f"10% Trimmed Mean                  : {trimmed_10:.2f} ${preset.unit}")`
		},
		{
			cell_type: 'markdown',
			source: `## 3. Spread: Variance Squares, \`ddof=1\` vs. \`ddof=0\`, IQR & MAD

Remember the classic Python gotcha: \`pandas\` \`.std()\` defaults to \`ddof=1\` (divides by $n - 1$), whereas \`np.std()\` defaults to \`ddof=0\` (divides by $n$).`
		},
		{
			cell_type: 'code',
			source: `sq_dev = (s - s.mean()) ** 2
max_share = 100 * sq_dev.max() / sq_dev.sum()

q1, med, q3 = s.quantile([0.25, 0.50, 0.75])
iqr_val = q3 - q1
mad_val = (s - med).abs().median()

print(f"Largest single point accounts for {max_share:.1f}% of total variance!")

pd.DataFrame({
    "Spread Metric": [
        "Sample Std (pandas ddof=1)",
        "Population Std (NumPy ddof=0)",
        "IQR (Q3 - Q1)",
        "MAD",
        "Skewness",
    ],
    "Value": [
        round(s.std(ddof=1), 2),
        round(float(np.std(s, ddof=0)), 2),
        round(iqr_val, 2),
        round(mad_val, 2),
        round(s.skew(), 3),
    ],
})`
		},
		{
			cell_type: 'markdown',
			source: `## 4. Tukey 1.5×IQR Outlier Detection & Sensitivity Comparison`
		},
		{
			cell_type: 'code',
			source: `lower_fence = q1 - 1.5 * iqr_val
upper_fence = q3 + 1.5 * iqr_val
is_outlier = (s < lower_fence) | (s > upper_fence)
clean = s[~is_outlier]

print(f"Tukey fences: [{lower_fence:.2f}, {upper_fence:.2f}] -> {int(is_outlier.sum())} outlier(s) flagged")

pd.DataFrame({
    "Metric": ["Count", "Mean", "Median", "Std Dev", "IQR", "Skewness"],
    "All Rows": [len(s), round(s.mean(), 2), round(med, 2), round(s.std(), 2), round(iqr_val, 2), round(s.skew(), 2)],
    "Without Outliers": [
        len(clean),
        round(clean.mean(), 2),
        round(clean.median(), 2),
        round(clean.std(), 2),
        round(clean.quantile(0.75) - clean.quantile(0.25), 2),
        round(clean.skew(), 2),
    ],
})`
		},
		{
			cell_type: 'markdown',
			source: `## 5. Z-Scores (Standardization) & Visual Plot`
		},
		{
			cell_type: 'code',
			source: `df_z = df.assign(
    z_score=((s - s.mean()) / s.std(ddof=1)).round(2),
    is_outlier=is_outlier,
)
display(df_z.sort_values("z_score", ascending=False).head(6))

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 4.2), sharex=True, gridspec_kw={"height_ratios": [2, 1]})
ax1.hist(s, bins=14, color="#ff9900", edgecolor="#232f3e", alpha=0.8)
ax1.axvline(s.mean(), color="#df2a5d", linestyle="--", linewidth=2, label=f"Mean = {s.mean():.1f}")
ax1.axvline(s.median(), color="#007faa", linewidth=2, label=f"Median = {s.median():.1f}")
ax1.legend()
ax1.set_title("${preset.label}")

ax2.boxplot(s, vert=False, patch_artist=True, boxprops=dict(facecolor="#7c5aed33", edgecolor="#232f3e"))
ax2.set_xlabel("${col}")
plt.tight_layout()
plt.show()`
		},
		{
			cell_type: 'markdown',
			source: `## 6. Bonus: When Mean & Std Alone Lie (1D Anscombe Demo)

Three completely different distributions sharing the **exact same Mean (50.0) and Std Dev (16.0)**.`
		},
		{
			cell_type: 'code',
			source: `from pathlib import Path

TWINS_LOCAL = Path("..") / "data/same_summary_twins.csv"
TWINS_URL = "${twinsRawUrl}"

if TWINS_LOCAL.exists():
    twins = pd.read_csv(TWINS_LOCAL).drop(columns=["obs_id"], errors="ignore")
else:
    try:
        twins = pd.read_csv(TWINS_URL).drop(columns=["obs_id"], errors="ignore")
    except Exception:
        twins = pd.DataFrame({
            "A_symmetric": ${formatPyList(SAME_SUMMARY_TWINS[0].values)},
            "B_bimodal": ${formatPyList(SAME_SUMMARY_TWINS[1].values)},
            "C_outlier": ${formatPyList(SAME_SUMMARY_TWINS[2].values)},
        })

pd.DataFrame({
    "mean": twins.mean().round(2),
    "std": twins.std().round(2),
    "median": twins.median().round(2),
    "IQR": (twins.quantile(0.75) - twins.quantile(0.25)).round(2),
    "skew": twins.skew().round(2),
})`
		}
	]);
}

/**
 * Generates a complete, self-healing Lesson 2 (Central Limit Theorem) Jupyter Notebook.
 */
export function buildCltNotebook(opts: {
	distId: DistributionId;
	sampleSize: number;
	numDraws: number;
}): NbFormatV4 {
	const { distId, sampleSize, numDraws } = opts;
	const dist = DISTRIBUTIONS[distId];
	const col = dist.columnName;
	const k = Math.max(numDraws, 1000);
	const rawOrdersUrl = githubRawUrl('data/ecommerce_orders.csv');

	return createNotebook([
		{
			cell_type: 'markdown',
			source: `# Lesson 2: The Central Limit Theorem & Sampling Distributions

Companion notebook from **Awesome Stats** (${githubRepoUrl()}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Selected Population:** ${dist.label} (\`${col}\`)
- **Sample Size:** $n = ${sampleSize}$
- **Repeated Draws:** $k = ${k}$`
		},
		{
			cell_type: 'code',
			source: `from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats
import matplotlib.pyplot as plt

rng = np.random.default_rng(42)

# Generate the selected population (${dist.label})
${dist.pythonPopulationSnippet}

# Optional: if using the default skewed e-commerce dataset, you can also load ../data/ecommerce_orders.csv
LOCAL_CSV = Path("..") / "data/ecommerce_orders.csv"
if "${distId}" == "skewed" and LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({len(df)} rows)")
else:
    print(f"Simulated population: {len(df)} rows (${dist.label}) · raw CSV also at ${rawOrdersUrl}")

df["${col}"].describe().round(2).to_frame()`
		},
		{
			cell_type: 'markdown',
			source: `## 1. Simulate Repeated Sampling & Compare With CLT Theory

According to the Central Limit Theorem, $\\bar{X}_n \\approx \\mathcal{N}(\\mu, \\sigma / \\sqrt{n})$.`
		},
		{
			cell_type: 'code',
			source: `n = ${sampleSize}
k = ${k}

values = df["${col}"].to_numpy()
draws = rng.choice(values, size=(k, n), replace=True)
sample_means = pd.Series(draws.mean(axis=1), name="sample_mean")

mu = df["${col}"].mean()
sigma = df["${col}"].std(ddof=0)
theoretical_se = sigma / np.sqrt(n)
_, shapiro_p = stats.shapiro(sample_means.iloc[:500])

pd.DataFrame({
    "Quantity": ["Mean", "Standard Error (σ/√n)", "Skewness", "Shapiro-Wilk p-value"],
    "Theoretical CLT": [round(mu, 2), round(theoretical_se, 2), 0.00, "> 0.05 (Normal)"],
    f"Empirical ({k} draws)": [
        round(sample_means.mean(), 2),
        round(sample_means.std(ddof=1), 2),
        round(sample_means.skew(), 3),
        round(shapiro_p, 4),
    ],
})`
		},
		{
			cell_type: 'markdown',
			source: `## 2. Visualize Population vs. Sampling Distribution`
		},
		{
			cell_type: 'code',
			source: `fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 5), sharex=True)

ax1.hist(values, bins=35, density=True, color="#ff9900", alpha=0.6, edgecolor="#232f3e")
ax1.axvline(mu, color="#232f3e", linestyle="--", label=f"Population μ = {mu:.1f}")
ax1.set_title("1. Raw Population (${dist.label})")
ax1.legend()

ax2.hist(sample_means, bins=35, density=True, color="#007faa", alpha=0.7, edgecolor="#232f3e")
x_grid = np.linspace(0, 100, 300)
ax2.plot(x_grid, stats.norm.pdf(x_grid, mu, theoretical_se), color="#df2a5d", linestyle="--", linewidth=2.5, label=f"Normal N(μ, σ/√{n})")
ax2.set_title(f"2. Sampling Distribution of Sample Mean (n={n}, {k} draws)")
ax2.set_xlabel("${dist.domainLabel}")
ax2.legend()

plt.tight_layout()
plt.show()`
		}
	]);
}

/**
 * Generates a complete, self-healing Lesson 0 (Intro to pandas) Jupyter Notebook.
 */
export function buildPandasIntroNotebook(opts?: {
	selectedDepts?: Department[];
	minSalary?: number;
	naStrategy?: NaStrategy;
}): NbFormatV4 {
	const selectedDepts = opts?.selectedDepts ?? ['Engineering', 'Product', 'Design'];
	const minSalary = opts?.minSalary ?? 115;
	const naStrategy = opts?.naStrategy ?? 'skipna';
	const deptsPy = '[' + selectedDepts.map((d) => `"${d}"`).join(', ') + ']';
	const rawCsvUrl = githubRawUrl('data/team_compensation.csv');

	const names = JSON.stringify(TEAM_ROWS.map((r) => r.name));
	const depts = JSON.stringify(TEAM_ROWS.map((r) => r.dept));
	const exps = JSON.stringify(TEAM_ROWS.map((r) => r.exp_yrs));
	const sals = JSON.stringify(TEAM_ROWS.map((r) => r.salary_k));
	const bonuses = '[' + TEAM_ROWS.map((r) => (r.bonus_k === null ? 'np.nan' : String(r.bonus_k))).join(', ') + ']';

	return createNotebook([
		{
			cell_type: 'markdown',
			source: `# Lesson 0: Intro to pandas for Python & Statistics Users

Companion notebook from **Awesome Stats** (${githubRepoUrl()}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Dataset:** \`data/team_compensation.csv\` (12 rows, 5 columns, including 2 realistic \`NaN\` bonus cells)
- **Active Lab Filter:** \`dept in ${deptsPy}\`, \`salary_k >= ${minSalary}\`, \`naStrategy = "${naStrategy}"\``
		},
		{
			cell_type: 'code',
			source: `from pathlib import Path
import numpy as np
import pandas as pd

LOCAL_CSV = Path("..") / "data/team_compensation.csv"
RAW_CSV_URL = "${rawCsvUrl}"

if LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({df.shape[0]} rows x {df.shape[1]} cols)")
else:
    try:
        df = pd.read_csv(RAW_CSV_URL)
        print(f"Loaded GitHub CSV: {RAW_CSV_URL} ({df.shape[0]} rows x {df.shape[1]} cols)")
    except Exception:
        df = pd.DataFrame({
            "name": ${names},
            "dept": ${depts},
            "exp_yrs": ${exps},
            "salary_k": ${sals},
            "bonus_k": ${bonuses},
        })
        print(f"Using built-in fallback DataFrame ({df.shape[0]} rows x {df.shape[1]} cols)")

df`
		},
		{
			cell_type: 'markdown',
			source: `## 1. Anatomy: DataFrame, Series & Index

A \`DataFrame\` is an ordered dictionary of aligned \`Series\` columns sharing one \`Index\`.`
		},
		{
			cell_type: 'code',
			source: `print("Shape :", df.shape)
print("Index :", list(df.index))
print("Dtypes:\\n", df.dtypes)
df["salary_k"].describe().round(2)`
		},
		{
			cell_type: 'markdown',
			source: `## 2. Boolean Masks & \`.loc[rows, cols]\`

Use bitwise \`&\`, \`|\`, \`~\` with parentheses around each condition (never Python \`and\` / \`or\`).`
		},
		{
			cell_type: 'code',
			source: `mask = df["dept"].isin(${deptsPy}) & (df["salary_k"] >= ${minSalary})
print(f"Matched {int(mask.sum())} of {len(df)} rows")
df.loc[mask, ["name", "dept", "exp_yrs", "salary_k"]]`
		},
		{
			cell_type: 'markdown',
			source: `## 3. Vectorized Columns with \`.assign()\` (Zero \`for\` Loops)`
		},
		{
			cell_type: 'code',
			source: `enriched = (
    df.loc[mask]
    .assign(
        total_comp_k=lambda d: d["salary_k"] + d["bonus_k"].fillna(0),
        salary_z=lambda d: ((d["salary_k"] - d["salary_k"].mean()) / d["salary_k"].std()).round(2),
    )
    .sort_values("salary_k", ascending=False)
)
enriched`
		},
		{
			cell_type: 'markdown',
			source: `## 4. Split -> Apply -> Combine with \`.groupby().agg()\``
		},
		{
			cell_type: 'code',
			source: `summary = (
    df.loc[mask]
    .groupby("dept")["salary_k"]
    .agg(count="count", mean="mean", median="median", std="std")
    .round(2)
    .sort_values("mean", ascending=False)
)
summary`
		},
		{
			cell_type: 'markdown',
			source: `## 5. The \`NaN\` Trap: \`skipna=True\` vs. \`fillna(0)\` vs. \`fillna(median)\``
		},
		{
			cell_type: 'code',
			source: `print("Missing per column:", df.isna().sum().to_dict())

pd.DataFrame({
    "Strategy": ["skipna=True (default)", "fillna(0)", "fillna(median)"],
    "Denominator (n)": [int(df["bonus_k"].count()), len(df), len(df)],
    "Mean Bonus ($k)": [
        round(df["bonus_k"].mean(), 2),
        round(df["bonus_k"].fillna(0).mean(), 2),
        round(df["bonus_k"].fillna(df["bonus_k"].median()).mean(), 2),
    ],
})`
		}
	]);
}

export function shapeValuesToCsv(columnName: string, values: number[]): string {
	const header = `row_id,${columnName}`;
	const lines = values.map((v, idx) => `${idx + 1},${v}`);
	return [header, ...lines].join('\n') + '\n';
}

export function buildChartsIntroNotebook(opts: {
	mode: ChartMode;
	shapeId: ShapeDatasetId;
	binCount: number;
}): NbFormatV4 {
	const ds = SHAPE_DATASETS[opts.shapeId];
	const shapesRawUrl = githubRawUrl('data/charts_shapes.csv');
	const scatterRawUrl = githubRawUrl('data/study_hours_scores.csv');
	const cafeRawUrl = githubRawUrl('data/cafe_orders.csv');

	return createNotebook([
		{
			cell_type: 'markdown',
			source: `# Step 01: Reading Charts & Shapes — Your Visual Toolkit

Companion notebook from **Awesome Stats** (${githubRepoUrl()}).

Explore the five foundational visual charts before touching heavy formulas:
- **Dot Plot** & **Histogram** (shape, gaps, clusters, skew)
- **Bar Chart** (comparing categories with an honest zero baseline)
- **Box Plot** (5-number summary + outliers)
- **Scatterplot** (two numeric columns: hours studied vs. exam score)`
		},
		{
			cell_type: 'code',
			source: `from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

def load_csv(local_path, raw_url, fallback_dict):
    p = Path(local_path)
    if p.exists():
        return pd.read_csv(p)
    try:
        return pd.read_csv(raw_url)
    except Exception:
        return pd.DataFrame(fallback_dict)

cafe_df = load_csv("../data/cafe_orders.csv", "${cafeRawUrl}", {
    "drink": [${CAFE_ORDERS.map((d) => `'${d.drink}'`).join(', ')}],
    "orders": [${CAFE_ORDERS.map((d) => d.orders).join(', ')}],
})
shapes_df = load_csv("../data/charts_shapes.csv", "${shapesRawUrl}", {
    "${ds.columnName}": [${ds.values.join(', ')}],
})
scatter_df = load_csv("../data/study_hours_scores.csv", "${scatterRawUrl}", {
    "student": [${STUDY_SCATTER.map((p) => `'${p.student}'`).join(', ')}],
    "hours_studied": [${STUDY_SCATTER.map((p) => p.hours).join(', ')}],
    "exam_score": [${STUDY_SCATTER.map((p) => p.score).join(', ')}],
})
print("Loaded datasets cleanly! Active shape:", "${ds.label}")`
		},
		{
			cell_type: 'markdown',
			source: `## 1. Bar Chart (Categories with an Honest Zero Baseline)`
		},
		{
			cell_type: 'code',
			source: `cafe_df = cafe_df.sort_values("orders", ascending=False)
ax = cafe_df.plot.bar(x="drink", y="orders", legend=False, color="#ff9900", edgecolor="#232f3e")
ax.set_ylim(0, cafe_df["orders"].max() * 1.15)
ax.set_title("Morning Café Orders (Honest Baseline = 0)")
ax.set_ylabel("Orders")
plt.tight_layout()
plt.show()`
		},
		{
			cell_type: 'markdown',
			source: `## 2. Histogram & Box Plot (${ds.label}, bins=${opts.binCount})`
		},
		{
			cell_type: 'code',
			source: `s = shapes_df["${ds.columnName}"]
fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 4.5), sharex=True, gridspec_kw={"height_ratios": [3, 1]})
ax1.hist(s, bins=${opts.binCount}, color="#ff9900", alpha=0.8, edgecolor="#232f3e")
ax1.set_title(f"${ds.label} (${opts.binCount} bins)")
ax1.set_ylabel("Count")
ax2.boxplot(s, vert=False)
ax2.set_xlabel("${ds.xLabel}")
plt.tight_layout()
plt.show()
s.describe().round(2)`
		},
		{
			cell_type: 'markdown',
			source: `## 3. Scatterplot (Two Numbers at Once -> Doorway to Linear Regression)`
		},
		{
			cell_type: 'code',
			source: `r = scatter_df["hours_studied"].corr(scatter_df["exam_score"])
slope, intercept = np.polyfit(scatter_df["hours_studied"], scatter_df["exam_score"], 1)

fig, ax = plt.subplots(figsize=(7, 4.5))
ax.scatter(scatter_df["hours_studied"], scatter_df["exam_score"], color="#7c5aed", edgecolor="#232f3e", s=55)
x_line = np.linspace(0.5, 9.0, 100)
ax.plot(x_line, slope * x_line + intercept, "--", color="#232f3e", label=f"y ≈ {slope:.2f}x + {intercept:.1f} (r={r:.2f})")
ax.set_xlabel("Hours Studied")
ax.set_ylabel("Exam Score")
ax.set_title("Hours Studied vs. Exam Score")
ax.legend()
plt.tight_layout()
plt.show()`
		}
	]);
}

export function chartLiesDatasetCsv(mode: CrimeMode): { filename: string; csv: string } {
	if (mode === 'truncated-axis') {
		const rows = RETENTION_QUARTERS.map((d) => `${d.quarter},${d.retention}`);
		return { filename: 'quarterly_retention.csv', csv: ['quarter,retention_pct', ...rows].join('\n') + '\n' };
	}
	if (mode === 'dual-axis') {
		const rows = DUAL_AXIS_SERIES.map((d) => `${d.month},${d.arcadeTokens},${d.libraryBooks}`);
		return {
			filename: 'dual_axis_series.csv',
			csv: ['month,arcade_tokens,library_books', ...rows].join('\n') + '\n'
		};
	}
	if (mode === 'cherry-pick') {
		const rows = NOISY_METRIC_36M.map((d) => `${d.month},${d.value}`);
		return { filename: 'noisy_metric_36m.csv', csv: ['month,score', ...rows].join('\n') + '\n' };
	}
	if (mode === 'binning') {
		const rows = BINNING_SAMPLE.map((v, i) => `${i + 1},${v}`);
		return { filename: 'bimodal_binning.csv', csv: ['row_id,score', ...rows].join('\n') + '\n' };
	}
	return {
		filename: 'store_revenue_bubbles.csv',
		csv: 'store,revenue_millions\nStore A,10\nStore B,20\n'
	};
}

export function buildChartLiesNotebook(state: ChartLiesState): NbFormatV4 {
	const retRaw = githubRawUrl('data/quarterly_retention.csv');
	const dualRaw = githubRawUrl('data/dual_axis_series.csv');
	const noisyRaw = githubRawUrl('data/noisy_metric_36m.csv');
	const binRaw = githubRawUrl('data/bimodal_binning.csv');

	return createNotebook([
		{
			cell_type: 'markdown',
			source: `# Step 03: How Charts Lie (and How to Spot It)

Companion audit notebook from **Awesome Stats** (${githubRepoUrl()}).

Programmatically audit five classic visual tricks inspired by Darrell Huff (*How to Lie with Statistics*), Alberto Cairo (*How Charts Lie*), and Edward Tufte (*The Visual Display of Quantitative Information*).`
		},
		{
			cell_type: 'code',
			source: `from pathlib import Path
import numpy as np
import pandas as pd

def load_csv(local_path, raw_url, fallback_dict):
    p = Path(local_path)
    if p.exists():
        return pd.read_csv(p)
    try:
        return pd.read_csv(raw_url)
    except Exception:
        return pd.DataFrame(fallback_dict)

ret_df = load_csv("../data/quarterly_retention.csv", "${retRaw}", {
    "quarter": ["Q1", "Q2", "Q3", "Q4"],
    "retention_pct": [94.8, 95.4, 96.1, 97.2],
})
dual_df = load_csv("../data/dual_axis_series.csv", "${dualRaw}", {
    "month": [${DUAL_AXIS_SERIES.map((d) => `'${d.month}'`).join(', ')}],
    "arcade_tokens": [${DUAL_AXIS_SERIES.map((d) => d.arcadeTokens).join(', ')}],
    "library_books": [${DUAL_AXIS_SERIES.map((d) => d.libraryBooks).join(', ')}],
})
noisy_df = load_csv("../data/noisy_metric_36m.csv", "${noisyRaw}", {
    "month": list(range(1, 37)),
    "score": [${NOISY_METRIC_36M.map((d) => d.value).join(', ')}],
})
bin_df = load_csv("../data/bimodal_binning.csv", "${binRaw}", {
    "score": [${BINNING_SAMPLE.join(', ')}],
})
print("All audit datasets loaded!")`
		},
		{
			cell_type: 'markdown',
			source: `## 1. Truncated Y-Axis & Tufte’s Lie Factor`
		},
		{
			cell_type: 'code',
			source: `y_min = ${state.yMin.toFixed(1)}
first_v, last_v = ret_df["retention_pct"].iloc[0], ret_df["retention_pct"].iloc[-1]
data_gain = (last_v - first_v) / first_v
visual_gain = ((last_v - y_min) - (first_v - y_min)) / (first_v - y_min)
print(f"Real gain: +{data_gain*100:.2f}% | Visual bar gain (y_min={y_min}): +{visual_gain*100:.1f}%")
print(f"Tufte Lie Factor: {visual_gain / data_gain:.2f}x")`
		},
		{
			cell_type: 'markdown',
			source: `## 2. Dual-Axis Spurious Correlation & Cherry-Picked Windows`
		},
		{
			cell_type: 'code',
			source: `print("True Pearson r (Arcade Tokens vs Library Books):", round(dual_df["arcade_tokens"].corr(dual_df["library_books"]), 3))

def window_pct(df, start_m, end_m):
    sub = df[(df["month"] >= start_m) & (df["month"] <= end_m)]
    return round((sub["score"].iloc[-1] - sub["score"].iloc[0]) / sub["score"].iloc[0] * 100, 1)

pd.DataFrame({
    "Headline": ["Crash spin (M9-M17)", "Boom spin (M17-M26)", "Your selection", "Honest full 36m"],
    "Window": ["M9-M17", "M17-M26", "M${state.startMonth}-M${state.endMonth}", "M1-M36"],
    "Pct Change": [
        window_pct(noisy_df, 9, 17),
        window_pct(noisy_df, 17, 26),
        window_pct(noisy_df, ${state.startMonth}, ${state.endMonth}),
        window_pct(noisy_df, 1, 36),
    ],
})`
		},
		{
			cell_type: 'markdown',
			source: `## 3. Histogram Binning Sensitivity`
		},
		{
			cell_type: 'code',
			source: `for b in [3, 6, 9, 18]:
    counts, _ = np.histogram(bin_df["score"], bins=b)
    print(f"bins={b:2d} -> empty gap bins visible: {int((counts == 0).sum())} | counts={counts.tolist()}")`
		}
	]);
}
