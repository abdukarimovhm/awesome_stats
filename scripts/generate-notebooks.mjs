#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DATA_DIR = resolve(ROOT, 'data');
const NOTEBOOKS_DIR = resolve(ROOT, 'notebooks');

const OWNER = 'abdukarimovhm';
const REPO = 'awesome_stats';
const BRANCH = 'main';
const RAW_BASE = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}`;
const REPO_URL = `https://github.com/${OWNER}/${REPO}`;

mkdirSync(DATA_DIR, { recursive: true });
mkdirSync(NOTEBOOKS_DIR, { recursive: true });

// ============================================================
// 1. CANONICAL DATASETS (synced with src/lib/stats/descriptive.ts)
// ============================================================
const SALARIES = [
	72, 78, 82, 85, 88, 90, 92, 94, 95, 98, 100, 102, 105, 108, 112, 116, 120, 126, 132, 335
];
const ESPRESSO = [
	23.0, 24.5, 25.0, 26.0, 26.5, 27.0, 27.0, 27.5, 28.0, 28.0, 28.5, 28.5, 29.0, 29.5, 30.0, 30.5,
	31.0, 32.0, 33.0
];
const TICKETS = [
	1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0, 6.0, 7.0, 8.5, 10.0, 12.0, 15.0, 19.0, 24.0, 34.0, 48.0
];
const EXAMS = [26, 30, 32, 34, 35, 37, 38, 40, 43, 77, 80, 82, 84, 85, 87, 88, 91, 94];

const TEAM_COMP = [
	['Amina', 'Engineering', 6, 138, 18],
	['Ben', 'Engineering', 2, 96, 8],
	['Chloe', 'Product', 5, 124, 14],
	['Diego', 'Design', 3, 98, null],
	['Elena', 'Engineering', 8, 156, 24],
	['Farid', 'Product', 2, 92, 6],
	['Grace', 'Design', 7, 128, 15],
	['Hiro', 'Engineering', 4, 118, null],
	['Ines', 'Product', 6, 134, 16],
	['Jamal', 'Design', 1, 84, 5],
	['Kira', 'Engineering', 5, 130, 15],
	['Leo', 'Product', 4, 114, 11]
];

function standardizeToTarget(raw, targetMean = 50, targetStd = 16) {
	const n = raw.length;
	const mean = raw.reduce((a, b) => a + b, 0) / n;
	const variance = raw.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
	const std = Math.sqrt(variance);
	return raw.map((v) => Number((targetMean + ((v - mean) / std) * targetStd).toFixed(2)));
}

const TWINS_A = standardizeToTarget(
	[22, 31, 36, 40, 43, 46, 48, 49, 50, 50, 51, 52, 54, 57, 60, 64, 69, 78]
);
const TWINS_B = standardizeToTarget(
	[28, 30, 31, 32, 33, 34, 35, 36, 38, 62, 64, 65, 66, 67, 68, 69, 70, 72]
);
const TWINS_C = standardizeToTarget(
	[38, 40, 41, 42, 43, 44, 45, 45, 46, 46, 47, 48, 49, 50, 51, 53, 55, 118]
);

// Deterministic Mulberry32 PRNG for reproducible ecommerce_orders.csv
function mulberry32(seed) {
	let a = seed >>> 0;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const rand = mulberry32(42);
const ORDERS = [];
while (ORDERS.length < 2000) {
	const u = Math.max(1e-9, 1 - rand());
	const val = -22 * Math.log(u);
	if (val <= 100) ORDERS.push(Number(val.toFixed(2)));
}

// Write CSVs
writeFileSync(
	resolve(DATA_DIR, 'startup_salaries.csv'),
	[
		'employee_id,role_group,salary_k',
		...SALARIES.map((v, i) => `${i + 1},${i === SALARIES.length - 1 ? 'executive' : 'team'},${v}`)
	].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'espresso_shots.csv'),
	['shot_id,shot_sec', ...ESPRESSO.map((v, i) => `${i + 1},${v.toFixed(1)}`)].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'support_tickets.csv'),
	[
		'ticket_id,severity,resolve_hrs',
		...TICKETS.map((v, i) => `${i + 1},${v >= 30 ? 'escalation' : 'standard'},${v.toFixed(1)}`)
	].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'bootcamp_exams.csv'),
	['student_id,exam_score', ...EXAMS.map((v, i) => `${i + 1},${v}`)].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'same_summary_twins.csv'),
	[
		'obs_id,A_symmetric,B_bimodal,C_outlier',
		...TWINS_A.map((a, i) => `${i + 1},${a.toFixed(2)},${TWINS_B[i].toFixed(2)},${TWINS_C[i].toFixed(2)}`)
	].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'ecommerce_orders.csv'),
	['order_id,order_value', ...ORDERS.map((v, i) => `${i + 1},${v.toFixed(2)}`)].join('\n') + '\n'
);

writeFileSync(
	resolve(DATA_DIR, 'team_compensation.csv'),
	[
		'name,dept,exp_yrs,salary_k,bonus_k',
		...TEAM_COMP.map(([name, dept, exp, sal, bon]) => `${name},${dept},${exp},${sal},${bon === null ? '' : bon}`)
	].join('\n') + '\n'
);

// ============================================================
// 2. NBFORMAT V4.5 BUILDER
// ============================================================
function toLines(text) {
	const raw = text.replace(/\r\n/g, '\n').split('\n');
	return raw.map((line, idx) => (idx < raw.length - 1 ? `${line}\n` : line));
}

function makeNotebook(cells) {
	return {
		nbformat: 4,
		nbformat_minor: 5,
		metadata: {
			kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
			language_info: { name: 'python', version: '3.11' }
		},
		cells: cells.map((cell, idx) => {
			const id = `cell-${String(idx + 1).padStart(2, '0')}`;
			if (cell.cell_type === 'markdown') {
				return { cell_type: 'markdown', id, metadata: {}, source: toLines(cell.source) };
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

// ============================================================
// 2.5 LESSON 0 NOTEBOOK: INTRO TO PANDAS
// ============================================================
const nbPandasIntro = makeNotebook([
	{
		cell_type: 'markdown',
		source: `# Lesson 0: Intro to pandas for Python & Statistics Users

Companion notebook for **Awesome Stats** (${REPO_URL}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Dataset in \`../data/\`:** \`team_compensation.csv\` (12 rows, 5 columns, with 2 realistic \`NaN\` bonus cells).`
	},
	{
		cell_type: 'code',
		source: `from pathlib import Path
import numpy as np
import pandas as pd

LOCAL_CSV = Path("..") / "data/team_compensation.csv"
RAW_CSV_URL = "${RAW_BASE}/data/team_compensation.csv"

if LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({df.shape[0]} rows x {df.shape[1]} cols)")
else:
    try:
        df = pd.read_csv(RAW_CSV_URL)
        print(f"Loaded GitHub CSV: {RAW_CSV_URL} ({df.shape[0]} rows x {df.shape[1]} cols)")
    except Exception:
        df = pd.DataFrame({
            "name": ${JSON.stringify(TEAM_COMP.map((r) => r[0]))},
            "dept": ${JSON.stringify(TEAM_COMP.map((r) => r[1]))},
            "exp_yrs": ${JSON.stringify(TEAM_COMP.map((r) => r[2]))},
            "salary_k": ${JSON.stringify(TEAM_COMP.map((r) => r[3]))},
            "bonus_k": [${TEAM_COMP.map((r) => (r[4] === null ? 'np.nan' : String(r[4]))).join(', ')}],
        })
        print(f"Using built-in fallback DataFrame ({df.shape[0]} rows x {df.shape[1]} cols)")

df`
	},
	{
		cell_type: 'markdown',
		source: `## 1. Anatomy: DataFrame, Series & Index`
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
		source: `## 2. Boolean Masks & \`.loc[rows, cols]\``
	},
	{
		cell_type: 'code',
		source: `mask = df["dept"].isin(["Engineering", "Product", "Design"]) & (df["salary_k"] >= 115)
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
    df.groupby("dept")["salary_k"]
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

// ============================================================
// 3. LESSON 1 NOTEBOOK: DESCRIPTIVE STATISTICS
// ============================================================
const nbDescriptive = makeNotebook([
	{
		cell_type: 'markdown',
		source: `# Lesson 1: Descriptive Statistics — Center, Spread & Shape

Companion notebook for **Awesome Stats** (${REPO_URL}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Datasets in \`../data/\`:** \`startup_salaries.csv\`, \`espresso_shots.csv\`, \`support_tickets.csv\`, \`bootcamp_exams.csv\`, \`same_summary_twins.csv\`
- Every loader below automatically uses the local \`../data/\` CSV if you cloned the repo, or falls back to GitHub raw CSV / inline data so cells work anywhere (JupyterLab, VS Code, or Google Colab).`
	},
	{
		cell_type: 'code',
		source: `from pathlib import Path
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

LOCAL_CSV = Path("..") / "data/startup_salaries.csv"
RAW_CSV_URL = "${RAW_BASE}/data/startup_salaries.csv"
INLINE_FALLBACK = [${SALARIES.join(', ')}]

if LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({len(df)} rows)")
else:
    try:
        df = pd.read_csv(RAW_CSV_URL)
        print(f"Loaded GitHub CSV: {RAW_CSV_URL} ({len(df)} rows)")
    except Exception:
        df = pd.DataFrame({"salary_k": INLINE_FALLBACK})
        print(f"Using built-in fallback dataset ({len(df)} rows)")

s = df["salary_k"]
df.head()`
	},
	{
		cell_type: 'markdown',
		source: `## 1. Quick Overview with \`.describe()\``
	},
	{
		cell_type: 'code',
		source: `s.describe().round(2).to_frame(name="salary_k_summary")`
	},
	{
		cell_type: 'markdown',
		source: `## 2. Center: Mean vs. Median & Seesaw Balance Law

The sample mean $\\bar{x}$ is the balance fulcrum where signed distances sum to zero: $\\sum (x_i - \\bar{x}) = 0$.`
	},
	{
		cell_type: 'code',
		source: `mean_val = s.mean()
median_val = s.median()
trimmed_10 = s.sort_values().iloc[int(len(s) * 0.1) : int(len(s) * 0.9)].mean()

print(f"Sum of (x - mean) [seesaw balance]: {(s - mean_val).sum():+.6f}")
print(f"Mean (sensitive to outliers)      : {mean_val:.2f} $k")
print(f"Median (50th percentile)          : {median_val:.2f} $k")
print(f"Mean - Median gap                 : {mean_val - median_val:+.2f} $k")
print(f"10% Trimmed Mean                  : {trimmed_10:.2f} $k")`
	},
	{
		cell_type: 'markdown',
		source: `## 3. Spread: Variance Squares, \`ddof=1\` vs. \`ddof=0\`, IQR & MAD`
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
		source: `## 5. Z-Scores & Histogram + Box Plot`
	},
	{
		cell_type: 'code',
		source: `df_z = df.assign(
    z_score=((s - s.mean()) / s.std(ddof=1)).round(2),
    is_outlier=is_outlier,
)
print(df_z.sort_values("z_score", ascending=False).head(6).to_string(index=False))

fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(8, 4.2), sharex=True, gridspec_kw={"height_ratios": [2, 1]})
ax1.hist(s, bins=14, color="#ff9900", edgecolor="#232f3e", alpha=0.8)
ax1.axvline(s.mean(), color="#df2a5d", linestyle="--", linewidth=2, label=f"Mean = {s.mean():.1f}")
ax1.axvline(s.median(), color="#007faa", linewidth=2, label=f"Median = {s.median():.1f}")
ax1.legend()
ax1.set_title("Startup Team Salaries ($k)")

ax2.boxplot(s, vert=False, patch_artist=True, boxprops=dict(facecolor="#7c5aed33", edgecolor="#232f3e"))
ax2.set_xlabel("salary_k")
plt.tight_layout()
plt.show()`
	},
	{
		cell_type: 'markdown',
		source: `## 6. When Mean & Std Alone Lie (1D Anscombe Demo)`
	},
	{
		cell_type: 'code',
		source: `TWINS_LOCAL = Path("..") / "data/same_summary_twins.csv"
TWINS_URL = "${RAW_BASE}/data/same_summary_twins.csv"

if TWINS_LOCAL.exists():
    twins = pd.read_csv(TWINS_LOCAL).drop(columns=["obs_id"], errors="ignore")
else:
    try:
        twins = pd.read_csv(TWINS_URL).drop(columns=["obs_id"], errors="ignore")
    except Exception:
        twins = pd.DataFrame({
            "A_symmetric": [${TWINS_A.join(', ')}],
            "B_bimodal": [${TWINS_B.join(', ')}],
            "C_outlier": [${TWINS_C.join(', ')}],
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

// ============================================================
// 4. LESSON 2 NOTEBOOK: CENTRAL LIMIT THEOREM
// ============================================================
const nbClt = makeNotebook([
	{
		cell_type: 'markdown',
		source: `# Lesson 2: The Central Limit Theorem & Sampling Distributions

Companion notebook for **Awesome Stats** (${REPO_URL}), inspired by [Amazon MLU-Explain](https://mlu-explain.github.io/).

- **Dataset in \`../data/\`:** \`ecommerce_orders.csv\` (2,000 right-skewed order values, with automatic simulated fallback).`
	},
	{
		cell_type: 'code',
		source: `from pathlib import Path
import numpy as np
import pandas as pd
from scipy import stats
import matplotlib.pyplot as plt

rng = np.random.default_rng(42)
LOCAL_CSV = Path("..") / "data/ecommerce_orders.csv"
RAW_CSV_URL = "${RAW_BASE}/data/ecommerce_orders.csv"

if LOCAL_CSV.exists():
    df = pd.read_csv(LOCAL_CSV)
    print(f"Loaded local CSV: {LOCAL_CSV} ({len(df)} rows)")
else:
    try:
        df = pd.read_csv(RAW_CSV_URL)
        print(f"Loaded GitHub CSV: {RAW_CSV_URL} ({len(df)} rows)")
    except Exception:
        raw = rng.exponential(scale=22, size=15_000)
        df = pd.DataFrame({"order_value": raw[raw <= 100][:10_000]})
        print(f"Using simulated fallback dataset ({len(df)} rows)")

df["order_value"].describe().round(2).to_frame()`
	},
	{
		cell_type: 'markdown',
		source: `## 1. Simulate Repeated Sampling & Verify $\\bar{X}_n \\approx \\mathcal{N}(\\mu, \\sigma/\\sqrt{n})$`
	},
	{
		cell_type: 'code',
		source: `n = 30
k = 1000

values = df["order_value"].to_numpy()
draws = rng.choice(values, size=(k, n), replace=True)
sample_means = pd.Series(draws.mean(axis=1), name="sample_mean")

mu = df["order_value"].mean()
sigma = df["order_value"].std(ddof=0)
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
ax1.set_title("1. Skewed E-Commerce Order Values")
ax1.legend()

ax2.hist(sample_means, bins=35, density=True, color="#007faa", alpha=0.7, edgecolor="#232f3e")
x_grid = np.linspace(0, 100, 300)
ax2.plot(x_grid, stats.norm.pdf(x_grid, mu, theoretical_se), color="#df2a5d", linestyle="--", linewidth=2.5, label=f"Normal N(μ, σ/√{n})")
ax2.set_title(f"2. Sampling Distribution of Sample Mean (n={n}, {k} draws)")
ax2.set_xlabel("Order value ($)")
ax2.legend()

plt.tight_layout()
plt.show()`
	}
]);

writeFileSync(
	resolve(NOTEBOOKS_DIR, '00-intro-to-pandas.ipynb'),
	JSON.stringify(nbPandasIntro, null, 2) + '\n'
);
writeFileSync(
	resolve(NOTEBOOKS_DIR, '01-descriptive-statistics.ipynb'),
	JSON.stringify(nbDescriptive, null, 2) + '\n'
);
writeFileSync(
	resolve(NOTEBOOKS_DIR, '02-central-limit-theorem.ipynb'),
	JSON.stringify(nbClt, null, 2) + '\n'
);

// ============================================================
// ACT 1 ADDITIONS: READING CHARTS & HOW CHARTS LIE
// ============================================================
const CAFE_ORDERS = [
	['Iced Latte', 64],
	['Cold Brew', 55],
	['Matcha', 48],
	['Espresso', 31],
	['Chai Tea', 27]
];
const SHAPE_SYMMETRIC = [
	64, 67, 69, 71, 72, 74, 75, 76, 77, 78, 78, 79, 80, 80, 80, 81, 82, 82, 83, 84, 85, 86, 88, 89,
	91, 93, 95, 97
];
const SHAPE_SKEWED = [
	1.5, 2.0, 2.2, 2.8, 3.1, 3.4, 3.8, 4.0, 4.5, 4.8, 5.2, 5.5, 6.0, 6.4, 7.1, 7.8, 8.5, 9.4, 11.0,
	12.8, 14.5, 17.0, 20.5, 24.0, 29.0, 34.5, 41.0, 48.0
];
const SHAPE_BIMODAL = [
	6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 27, 29, 30, 31, 32, 33, 33, 34, 35, 36, 37, 38,
	39, 41
];
const SHAPE_OUTLIER = [
	76, 82, 85, 88, 90, 92, 95, 96, 98, 100, 102, 104, 106, 108, 110, 112, 115, 118, 120, 124, 128,
	132, 136, 142, 148, 154, 160, 360
];
const STUDY_SCATTER = [
	['Maya', 1.0, 54],
	['Noah', 1.5, 58],
	['Liam', 2.0, 61],
	['Zoe', 2.2, 65],
	['Ethan', 2.5, 63],
	['Ava', 3.0, 69],
	['Lucas', 3.2, 67],
	['Chloe', 3.6, 73],
	['Mateo', 4.0, 75],
	['Amira', 4.2, 78],
	['Kai', 4.5, 74],
	['Sofia', 5.0, 80],
	['Leo', 5.2, 83],
	['Hana', 5.5, 81],
	['Omar', 6.0, 85],
	['Priya', 6.2, 88],
	['Sam', 6.5, 86],
	['Elena', 7.0, 91],
	['Jay', 7.2, 89],
	['Nadia', 7.5, 93],
	['Ben', 8.0, 95],
	['Tessa', 8.4, 94],
	['Devon', 8.8, 97],
	['Alex', 7.8, 64]
];

const RETENTION = [
	['Q1', 94.8],
	['Q2', 95.4],
	['Q3', 96.1],
	['Q4', 97.2]
];
const DUAL_SERIES = [
	['Jan', 42, 210],
	['Feb', 48, 245],
	['Mar', 45, 190],
	['Apr', 56, 260],
	['May', 61, 215],
	['Jun', 58, 275],
	['Jul', 69, 205],
	['Aug', 64, 255],
	['Sep', 52, 280],
	['Oct', 59, 220],
	['Nov', 63, 268],
	['Dec', 67, 235]
];
const NOISY_36M = [
	99, 102, 100, 104, 101, 105, 108, 111, 114, 110, 104, 99, 95, 92, 88, 86, 84, 89, 94, 98, 103,
	108, 112, 115, 117, 119, 114, 109, 105, 102, 99, 101, 103, 100, 102, 101
];
const BIMODAL_BINNING = [
	16, 18, 19, 20, 21, 22, 23, 24, 24, 25, 26, 27, 28, 29, 31, 34, 37, 38, 55, 56, 58, 60, 61, 62,
	63, 64, 65, 66, 66, 67, 68, 69, 70, 72, 74, 77
];

writeFileSync(
	resolve(DATA_DIR, 'cafe_orders.csv'),
	['drink,orders', ...CAFE_ORDERS.map(([d, o]) => `${d},${o}`)].join('\n') + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'charts_shapes.csv'),
	[
		'row_id,quiz_score,watch_minutes,commute_minutes,weekend_earnings_usd',
		...SHAPE_SYMMETRIC.map(
			(v, i) => `${i + 1},${v},${SHAPE_SKEWED[i]},${SHAPE_BIMODAL[i]},${SHAPE_OUTLIER[i]}`
		)
	].join('\n') + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'study_hours_scores.csv'),
	['student,hours_studied,exam_score', ...STUDY_SCATTER.map(([s, h, sc]) => `${s},${h},${sc}`)].join(
		'\n'
	) + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'quarterly_retention.csv'),
	['quarter,retention_pct', ...RETENTION.map(([q, r]) => `${q},${r}`)].join('\n') + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'dual_axis_series.csv'),
	['month,arcade_tokens,library_books', ...DUAL_SERIES.map(([m, a, l]) => `${m},${a},${l}`)].join(
		'\n'
	) + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'noisy_metric_36m.csv'),
	['month,score', ...NOISY_36M.map((v, i) => `${i + 1},${v}`)].join('\n') + '\n'
);
writeFileSync(
	resolve(DATA_DIR, 'bimodal_binning.csv'),
	['row_id,score', ...BIMODAL_BINNING.map((v, i) => `${i + 1},${v}`)].join('\n') + '\n'
);

const nbChartsIntro = makeNotebook([
	{
		cell_type: 'markdown',
		source: `# Step 01: Reading Charts & Shapes — Your Visual Toolkit

Canonical companion notebook for **Awesome Stats** (${REPO_URL}).`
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

cafe_df = load_csv("../data/cafe_orders.csv", "${RAW_BASE}/data/cafe_orders.csv", {
    "drink": ${JSON.stringify(CAFE_ORDERS.map((d) => d[0]))},
    "orders": ${JSON.stringify(CAFE_ORDERS.map((d) => d[1]))},
})
shapes_df = load_csv("../data/charts_shapes.csv", "${RAW_BASE}/data/charts_shapes.csv", {
    "quiz_score": ${JSON.stringify(SHAPE_SYMMETRIC)},
    "watch_minutes": ${JSON.stringify(SHAPE_SKEWED)},
    "commute_minutes": ${JSON.stringify(SHAPE_BIMODAL)},
    "weekend_earnings_usd": ${JSON.stringify(SHAPE_OUTLIER)},
})
scatter_df = load_csv("../data/study_hours_scores.csv", "${RAW_BASE}/data/study_hours_scores.csv", {
    "student": ${JSON.stringify(STUDY_SCATTER.map((d) => d[0]))},
    "hours_studied": ${JSON.stringify(STUDY_SCATTER.map((d) => d[1]))},
    "exam_score": ${JSON.stringify(STUDY_SCATTER.map((d) => d[2]))},
})
print("Loaded café, shapes, and study scatter datasets.")`
	},
	{
		cell_type: 'code',
		source: `fig, axes = plt.subplots(1, 3, figsize=(13, 3.8))
cafe_df.plot.bar(x="drink", y="orders", legend=False, color="#ff9900", edgecolor="#232f3e", ax=axes[0])
axes[0].set_ylim(0, 75)
axes[0].set_title("Bar Chart (Honest 0 Baseline)")

axes[1].hist(shapes_df["commute_minutes"], bins=9, color="#ff9900", edgecolor="#232f3e")
axes[1].set_title("Bimodal Histogram (Walk vs. Bus)")

axes[2].scatter(scatter_df["hours_studied"], scatter_df["exam_score"], color="#7c5aed", edgecolor="#232f3e")
axes[2].set_title("Scatterplot (Hours vs. Score)")
plt.tight_layout()
plt.show()`
	}
]);

const nbChartLies = makeNotebook([
	{
		cell_type: 'markdown',
		source: `# Step 03: How Charts Lie (and How to Spot It)

Canonical companion notebook for **Awesome Stats** (${REPO_URL}).`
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

ret_df = load_csv("../data/quarterly_retention.csv", "${RAW_BASE}/data/quarterly_retention.csv", {
    "quarter": ["Q1", "Q2", "Q3", "Q4"],
    "retention_pct": [94.8, 95.4, 96.1, 97.2],
})
dual_df = load_csv("../data/dual_axis_series.csv", "${RAW_BASE}/data/dual_axis_series.csv", {
    "month": ${JSON.stringify(DUAL_SERIES.map((d) => d[0]))},
    "arcade_tokens": ${JSON.stringify(DUAL_SERIES.map((d) => d[1]))},
    "library_books": ${JSON.stringify(DUAL_SERIES.map((d) => d[2]))},
})
noisy_df = load_csv("../data/noisy_metric_36m.csv", "${RAW_BASE}/data/noisy_metric_36m.csv", {
    "month": list(range(1, 37)),
    "score": ${JSON.stringify(NOISY_36M)},
})
bin_df = load_csv("../data/bimodal_binning.csv", "${RAW_BASE}/data/bimodal_binning.csv", {
    "score": ${JSON.stringify(BIMODAL_BINNING)},
})
print("Loaded all How Charts Lie audit datasets!")`
	},
	{
		cell_type: 'code',
		source: `# Audit 1: Tufte's Lie Factor for cropped y-axis
for y_min in [0, 80, 92, 94]:
    f, l = ret_df["retention_pct"].iloc[0], ret_df["retention_pct"].iloc[-1]
    data_pct = (l - f) / f
    vis_pct = ((l - y_min) - (f - y_min)) / (f - y_min)
    print(f"y_min={y_min:2d}% -> Lie Factor = {vis_pct / data_pct:5.2f}x")

# Audit 2: Dual-axis true Pearson r
print("Dual-axis true r:", round(dual_df["arcade_tokens"].corr(dual_df["library_books"]), 3))

# Audit 3: Cherry-picked windows vs. full 36 months
for label, s, e in [("Crash spin", 9, 17), ("Boom spin", 17, 26), ("Honest full", 1, 36)]:
    sub = noisy_df[(noisy_df["month"] >= s) & (noisy_df["month"] <= e)]
    pct = (sub["score"].iloc[-1] - sub["score"].iloc[0]) / sub["score"].iloc[0] * 100
    print(f"{label:12s} (M{s}-M{e}): {pct:+.1f}%")`
	}
]);

writeFileSync(
	resolve(NOTEBOOKS_DIR, '03-reading-charts-and-shapes.ipynb'),
	JSON.stringify(nbChartsIntro, null, 2) + '\n'
);
writeFileSync(
	resolve(NOTEBOOKS_DIR, '04-how-charts-lie.ipynb'),
	JSON.stringify(nbChartLies, null, 2) + '\n'
);

console.log('Generated 14 CSV files in data/ and 5 Jupyter notebooks in notebooks/.');
