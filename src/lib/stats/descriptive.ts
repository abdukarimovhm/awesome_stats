export type DatasetId = 'salaries' | 'symmetric' | 'tickets' | 'bimodal';

export interface DataPoint {
	id: number;
	value: number;
	label?: string;
}

export interface DatasetPreset {
	id: DatasetId;
	label: string;
	shortLabel: string;
	columnName: string;
	unit: string;
	domain: [number, number];
	step: number;
	description: string;
	initialValues: { value: number; label?: string }[];
}

export interface DescriptiveSummary {
	count: number;
	mean: number;
	median: number;
	min: number;
	max: number;
	q1: number;
	q3: number;
	iqr: number;
	variance: number;
	std: number;
	/** Population std (ddof=0, NumPy default) for pandas vs NumPy comparison */
	stdPop: number;
	mad: number;
	skew: number;
	lowerFence: number;
	upperFence: number;
	whiskerLow: number;
	whiskerHigh: number;
	outlierIds: Set<number>;
	/** Sum of negative distances below mean (negative number) */
	negPull: number;
	/** Sum of positive distances above mean (positive number; |negPull| === posPull) */
	posPull: number;
	/** Percentage (0–100) of total sum-of-squares contributed by the single furthest point */
	maxPointVarShare: number;
	/** ID of the single point contributing the largest squared deviation */
	maxDevPointId: number | null;
	/** Total sum of squared deviations Σ(x - x̄)² */
	sumSqDev: number;
}

export const DATASET_PRESETS: Record<DatasetId, DatasetPreset> = {
	salaries: {
		id: 'salaries',
		label: 'Startup Team Salaries ($k)',
		shortLabel: 'Salaries (Outlier)',
		columnName: 'salary_k',
		unit: '$k',
		domain: [40, 380],
		step: 1,
		description:
			'19 engineers & analysts earning $72k–$132k, plus 1 executive outlier you can drag left or right.',
		initialValues: [
			{ value: 72 },
			{ value: 78 },
			{ value: 82 },
			{ value: 85 },
			{ value: 88 },
			{ value: 90 },
			{ value: 92 },
			{ value: 94 },
			{ value: 95 },
			{ value: 98 },
			{ value: 100 },
			{ value: 102 },
			{ value: 105 },
			{ value: 108 },
			{ value: 112 },
			{ value: 116 },
			{ value: 120 },
			{ value: 126 },
			{ value: 132 },
			{ value: 335, label: 'Exec outlier' }
		]
	},
	symmetric: {
		id: 'symmetric',
		label: 'Espresso Shot Time (sec)',
		shortLabel: 'Symmetric',
		columnName: 'shot_sec',
		unit: 's',
		domain: [15, 45],
		step: 0.5,
		description:
			'Well-calibrated espresso machine: symmetric around ~28s where Mean ≈ Median and no outliers exist.',
		initialValues: [
			{ value: 23.0 },
			{ value: 24.5 },
			{ value: 25.0 },
			{ value: 26.0 },
			{ value: 26.5 },
			{ value: 27.0 },
			{ value: 27.0 },
			{ value: 27.5 },
			{ value: 28.0 },
			{ value: 28.0 },
			{ value: 28.5 },
			{ value: 28.5 },
			{ value: 29.0 },
			{ value: 29.5 },
			{ value: 30.0 },
			{ value: 30.5 },
			{ value: 31.0 },
			{ value: 32.0 },
			{ value: 33.0 }
		]
	},
	tickets: {
		id: 'tickets',
		label: 'Support Resolution Time (hrs)',
		shortLabel: 'Right-Skewed',
		columnName: 'resolve_hrs',
		unit: 'h',
		domain: [0, 60],
		step: 0.5,
		description:
			'Most support tickets close in 2–10 hours, while tricky escalations stretch into a long right tail.',
		initialValues: [
			{ value: 1.5 },
			{ value: 2.0 },
			{ value: 2.5 },
			{ value: 3.0 },
			{ value: 3.5 },
			{ value: 4.0 },
			{ value: 4.5 },
			{ value: 5.0 },
			{ value: 6.0 },
			{ value: 7.0 },
			{ value: 8.5 },
			{ value: 10.0 },
			{ value: 12.0 },
			{ value: 15.0 },
			{ value: 19.0 },
			{ value: 24.0 },
			{ value: 34.0, label: 'Escalation' },
			{ value: 48.0, label: 'P1 Incident' }
		]
	},
	bimodal: {
		id: 'bimodal',
		label: 'Bootcamp Exam Scores (0–100)',
		shortLabel: 'Bimodal',
		columnName: 'exam_score',
		unit: 'pts',
		domain: [0, 100],
		step: 1,
		description:
			'Two distinct clusters around ~35 and ~85. The mean (~60) lands right in the empty gap where nobody scored!',
		initialValues: [
			{ value: 26 },
			{ value: 30 },
			{ value: 32 },
			{ value: 34 },
			{ value: 35 },
			{ value: 37 },
			{ value: 38 },
			{ value: 40 },
			{ value: 43 },
			{ value: 77 },
			{ value: 80 },
			{ value: 82 },
			{ value: 84 },
			{ value: 85 },
			{ value: 87 },
			{ value: 88 },
			{ value: 91 },
			{ value: 94 }
		]
	}
};

export const DATASET_LIST: DatasetPreset[] = [
	DATASET_PRESETS.salaries,
	DATASET_PRESETS.symmetric,
	DATASET_PRESETS.tickets,
	DATASET_PRESETS.bimodal
];

export function createInitialPoints(presetId: DatasetId): DataPoint[] {
	return DATASET_PRESETS[presetId].initialValues.map((item, idx) => ({
		id: idx + 1,
		value: item.value,
		label: item.label
	}));
}

/**
 * Exact rescaler so a raw shape matches a target sample mean and sample std (ddof=1).
 * Used to construct 1D "Same Mean & Std, Totally Different Shape" datasets (Anscombe-style).
 */
function standardizeToTarget(raw: number[], targetMean = 50, targetStd = 18): number[] {
	const n = raw.length;
	const mean = raw.reduce((a, b) => a + b, 0) / n;
	const variance = raw.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1);
	const std = Math.sqrt(variance);
	return raw.map((v) => Number((targetMean + ((v - mean) / std) * targetStd).toFixed(2)));
}

export interface TwinDistribution {
	id: string;
	name: string;
	tagline: string;
	values: number[];
	color: string;
}

export const SAME_SUMMARY_TWINS: TwinDistribution[] = [
	{
		id: 'bell',
		name: 'A. Symmetric Bell',
		tagline: 'Single peak centered right on the mean',
		values: standardizeToTarget(
			[22, 31, 36, 40, 43, 46, 48, 49, 50, 50, 51, 52, 54, 57, 60, 64, 69, 78],
			50,
			16
		),
		color: '#007faa'
	},
	{
		id: 'bimodal',
		name: 'B. Two-Peak Split',
		tagline: 'Zero observations near the mean itself',
		values: standardizeToTarget(
			[28, 30, 31, 32, 33, 34, 35, 36, 38, 62, 64, 65, 66, 67, 68, 69, 70, 72],
			50,
			16
		),
		color: '#7c5aed'
	},
	{
		id: 'skewed-outlier',
		name: 'C. Tight Cluster + 1 Outlier',
		tagline: '17 tight values + 1 whale creating all the spread',
		values: standardizeToTarget(
			[38, 40, 41, 42, 43, 44, 45, 45, 46, 46, 47, 48, 49, 50, 51, 53, 55, 118],
			50,
			16
		),
		color: '#df2a5d'
	}
];

/**
 * Linear interpolation quantile matching pandas Series.quantile(q, interpolation='linear').
 */
export function quantileLinear(sorted: number[], q: number): number {
	if (sorted.length === 0) return 0;
	if (sorted.length === 1) return sorted[0];
	const pos = (sorted.length - 1) * q;
	const lo = Math.floor(pos);
	const hi = Math.ceil(pos);
	const frac = pos - lo;
	return sorted[lo] + (sorted[hi] - sorted[lo]) * frac;
}

/**
 * Returns quartile bucket 0 (<=Q1), 1 (Q1..Med), 2 (Med..Q3), 3 (>Q3).
 */
export function getQuartileBucket(value: number, stats: DescriptiveSummary): 0 | 1 | 2 | 3 {
	if (value <= stats.q1) return 0;
	if (value <= stats.median) return 1;
	if (value <= stats.q3) return 2;
	return 3;
}

/**
 * Computes descriptive statistics matching pandas Series methods
 * (sample std/var with ddof=1, population std with ddof=0, linear quartiles, adjusted Fisher-Pearson skew).
 */
export function computeDescriptiveStats(points: DataPoint[]): DescriptiveSummary {
	const n = points.length;
	if (n === 0) {
		return {
			count: 0,
			mean: 0,
			median: 0,
			min: 0,
			max: 0,
			q1: 0,
			q3: 0,
			iqr: 0,
			variance: 0,
			std: 0,
			stdPop: 0,
			mad: 0,
			skew: 0,
			lowerFence: 0,
			upperFence: 0,
			whiskerLow: 0,
			whiskerHigh: 0,
			outlierIds: new Set(),
			negPull: 0,
			posPull: 0,
			maxPointVarShare: 0,
			maxDevPointId: null,
			sumSqDev: 0
		};
	}

	const sorted = points.map((p) => p.value).sort((a, b) => a - b);
	const mean = sorted.reduce((acc, v) => acc + v, 0) / n;
	const q1 = quantileLinear(sorted, 0.25);
	const median = quantileLinear(sorted, 0.5);
	const q3 = quantileLinear(sorted, 0.75);
	const iqr = q3 - q1;

	let sumSqDev = 0;
	let negPull = 0;
	let posPull = 0;
	let maxSq = -1;
	let maxDevPointId: number | null = null;

	for (const p of points) {
		const diff = p.value - mean;
		if (diff < 0) negPull += diff;
		else posPull += diff;
		const sq = diff * diff;
		sumSqDev += sq;
		if (sq > maxSq) {
			maxSq = sq;
			maxDevPointId = p.id;
		}
	}

	const variance = n > 1 ? sumSqDev / (n - 1) : 0;
	const std = Math.sqrt(variance);
	const stdPop = Math.sqrt(sumSqDev / n);
	const maxPointVarShare = sumSqDev > 0 ? (maxSq / sumSqDev) * 100 : 0;

	const absDevs = sorted.map((v) => Math.abs(v - median)).sort((a, b) => a - b);
	const mad = quantileLinear(absDevs, 0.5);

	let skew = 0;
	if (n >= 3 && std > 0) {
		const m3Sum = sorted.reduce((acc, v) => acc + ((v - mean) / std) ** 3, 0);
		skew = (n / ((n - 1) * (n - 2))) * m3Sum;
	}

	const lowerFence = q1 - 1.5 * iqr;
	const upperFence = q3 + 1.5 * iqr;

	const outlierIds = new Set<number>();
	let whiskerLow = sorted[n - 1];
	let whiskerHigh = sorted[0];

	for (const p of points) {
		if (p.value < lowerFence || p.value > upperFence) {
			outlierIds.add(p.id);
		} else {
			if (p.value < whiskerLow) whiskerLow = p.value;
			if (p.value > whiskerHigh) whiskerHigh = p.value;
		}
	}

	if (outlierIds.size === n) {
		whiskerLow = sorted[0];
		whiskerHigh = sorted[n - 1];
	}

	return {
		count: n,
		mean,
		median,
		min: sorted[0],
		max: sorted[n - 1],
		q1,
		q3,
		iqr,
		variance,
		std,
		stdPop,
		mad,
		skew,
		lowerFence,
		upperFence,
		whiskerLow,
		whiskerHigh,
		outlierIds,
		negPull,
		posPull,
		maxPointVarShare,
		maxDevPointId,
		sumSqDev
	};
}

function formatPythonArray(values: number[]): string {
	const rounded = values.map((v) => (Number.isInteger(v) ? String(v) : v.toFixed(1)));
	const lines: string[] = [];
	const perLine = 8;
	for (let i = 0; i < rounded.length; i += perLine) {
		lines.push('    ' + rounded.slice(i, i + perLine).join(', '));
	}
	return '[\n' + lines.join(',\n') + '\n]';
}

export function buildDescriptivePythonCode(
	step: number,
	presetId: DatasetId,
	points: DataPoint[]
): string {
	const preset = DATASET_PRESETS[presetId];
	const col = preset.columnName;
	const vals = points.map((p) => p.value);
	const arr = formatPythonArray(vals);

	if (step === 0) {
		return `import pandas as pd

# Exact values currently shown on the chart (${vals.length} rows)
df = pd.DataFrame({"${col}": ${arr}})

# Start every analysis with .describe() — count, mean, std, quartiles
df["${col}"].describe().round(2).to_frame(name="summary")`;
	}

	if (step === 1) {
		return `import pandas as pd

df = pd.DataFrame({"${col}": ${arr}})
s = df["${col}"]

mean_val = s.mean()
median_val = s.median()
trimmed_10 = s.sort_values().iloc[int(len(s)*0.1) : int(len(s)*0.9)].mean()

# Verify the seesaw balance law: sum of signed distances from mean is 0!
print(f"Sum of (x - mean)            : {(s - mean_val).sum():+.6f}")
print(f"Mean (sensitive to outliers) : {mean_val:.2f} ${preset.unit}")
print(f"Median (50th percentile)     : {median_val:.2f} ${preset.unit}")
print(f"Mean - Median gap            : {mean_val - median_val:+.2f} ${preset.unit}")

pd.DataFrame({
    "Estimator": ["Mean", "Median", "10% Trimmed Mean"],
    "Value (${preset.unit})": [round(mean_val, 2), round(median_val, 2), round(trimmed_10, 2)],
})`;
	}

	if (step === 2) {
		return `import numpy as np
import pandas as pd

df = pd.DataFrame({"${col}": ${arr}})
s = df["${col}"]

# Squared deviations: see how much variance the single largest point creates!
sq_dev = (s - s.mean()) ** 2
max_share = 100 * sq_dev.max() / sq_dev.sum()

q1, q3 = s.quantile([0.25, 0.75])
iqr_val = q3 - q1
mad_val = (s - s.median()).abs().median()

print(f"Largest single point accounts for {max_share:.1f}% of total variance!")

pd.DataFrame({
    "Spread Metric": ["Sample Std (pandas ddof=1)", "Pop Std (NumPy ddof=0)", "IQR (Q3 - Q1)", "MAD"],
    "Call": ["s.std()", "np.std(s)", "Q3 - Q1", "(s - med).abs().median()"],
    "Value": [round(s.std(ddof=1), 2), round(np.std(s, ddof=0), 2), round(iqr_val, 2), round(mad_val, 2)],
})`;
	}

	if (step === 3) {
		return `import pandas as pd

df = pd.DataFrame({"${col}": ${arr}})
s = df["${col}"]

# Tukey's 1.5 × IQR box-plot fences
q1, med, q3 = s.quantile([0.25, 0.50, 0.75])
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr

is_outlier = (s < lower_fence) | (s > upper_fence)
outliers = df[is_outlier]

print(f"Q1={q1:.2f}, Median={med:.2f}, Q3={q3:.2f}, IQR={iqr:.2f}")
print(f"Tukey fences: [{lower_fence:.2f}, {upper_fence:.2f}] -> {len(outliers)} outlier(s) found")

df.assign(is_outlier=is_outlier).sort_values("${col}", ascending=False).head(6)`;
	}

	if (step === 5) {
		return `import numpy as np
import pandas as pd

df = pd.DataFrame({"${col}": ${arr}})
s = df["${col}"]

# Z-score = how many standard deviations away from the mean
df["z_score"] = ((s - s.mean()) / s.std(ddof=1)).round(2)

# Classic Python gotcha: pandas std uses ddof=1, NumPy std uses ddof=0!
print(f"pandas s.std()  [ddof=1, n-1]: {s.std():.4f}")
print(f"numpy  np.std() [ddof=0, n  ]: {np.std(s):.4f}")

df.sort_values("z_score", ascending=False).head(6)`;
	}

	return `import pandas as pd

df = pd.DataFrame({"${col}": ${arr}})
s = df["${col}"]

q1, med, q3 = s.quantile([0.25, 0.50, 0.75])
iqr = q3 - q1
clean = s[(s >= q1 - 1.5 * iqr) & (s <= q3 + 1.5 * iqr)]

pd.DataFrame({
    "Metric": ["Count", "Mean", "Median", "Std Dev", "IQR", "Skewness"],
    "All Rows": [len(s), round(s.mean(), 2), round(med, 2), round(s.std(), 2), round(iqr, 2), round(s.skew(), 2)],
    "Without Outliers": [
        len(clean),
        round(clean.mean(), 2),
        round(clean.median(), 2),
        round(clean.std(), 2),
        round(clean.quantile(0.75) - clean.quantile(0.25), 2),
        round(clean.skew(), 2),
    ],
})`;
}

export function buildSameSummaryPythonCode(): string {
	const a = formatPythonArray(SAME_SUMMARY_TWINS[0].values);
	const b = formatPythonArray(SAME_SUMMARY_TWINS[1].values);
	const c = formatPythonArray(SAME_SUMMARY_TWINS[2].values);

	return `import pandas as pd

# Three completely different shapes with IDENTICAL mean (50.0) & std (16.0)!
df = pd.DataFrame({
    "A_symmetric": ${a},
    "B_bimodal": ${b},
    "C_outlier": ${c},
})

# Notice how .mean() and .std() look identical — only quantiles & skew expose the truth!
pd.DataFrame({
    "mean": df.mean().round(2),
    "std": df.std().round(2),
    "median": df.median().round(2),
    "IQR": (df.quantile(0.75) - df.quantile(0.25)).round(2),
    "skew": df.skew().round(2),
})`;
}
