export type ChartMode = 'dotplot' | 'bar' | 'histogram' | 'boxplot' | 'scatter';
export type ShapeDatasetId = 'symmetric' | 'skewed' | 'bimodal' | 'outlier';

export interface CafeCategory {
	drink: string;
	orders: number;
	color: string;
}

export interface StudyPoint {
	id: number;
	student: string;
	hours: number;
	score: number;
	note?: string;
}

export interface ShapeDataset {
	id: ShapeDatasetId;
	label: string;
	shortLabel: string;
	unit: string;
	xLabel: string;
	columnName: string;
	csvFile: string;
	shapeTag: string;
	takeaway: string;
	values: number[];
}

export interface FiveNumSummary {
	min: number;
	q1: number;
	median: number;
	q3: number;
	max: number;
	iqr: number;
	mean: number;
	lowerFence: number;
	upperFence: number;
	whiskerLow: number;
	whiskerHigh: number;
	outliers: number[];
}

export interface HistogramBin {
	x0: number;
	x1: number;
	count: number;
	values: number[];
}

export const CAFE_ORDERS: CafeCategory[] = [
	{ drink: 'Iced Latte', orders: 64, color: '#ff9900' },
	{ drink: 'Cold Brew', orders: 55, color: '#2074d5' },
	{ drink: 'Matcha', orders: 48, color: '#007faa' },
	{ drink: 'Espresso', orders: 31, color: '#7c5aed' },
	{ drink: 'Chai Tea', orders: 27, color: '#df2a5d' }
];

export const QUIZ_SCORES: number[] = [
	46, 51, 68, 71, 72, 74, 75, 76, 77, 78, 78, 79, 80, 80, 81, 82, 82, 83, 84, 85, 85, 86, 87, 88,
	90, 91, 93, 95
];

export const SHAPE_DATASETS: Record<ShapeDatasetId, ShapeDataset> = {
	symmetric: {
		id: 'symmetric',
		label: 'Quiz Scores (Balanced)',
		shortLabel: 'Symmetric',
		unit: 'pts',
		xLabel: 'Quiz Score (out of 100)',
		columnName: 'quiz_score',
		csvFile: 'data/charts_shapes.csv',
		shapeTag: 'ROUGHLY SYMMETRIC (1 PEAK)',
		takeaway: 'Most values cluster cleanly around the middle with balanced tails on both sides.',
		values: [
			64, 67, 69, 71, 72, 74, 75, 76, 77, 78, 78, 79, 80, 80, 80, 81, 82, 82, 83, 84, 85, 86, 88,
			89, 91, 93, 95, 97
		]
	},
	skewed: {
		id: 'skewed',
		label: 'Short Video Watch Time',
		shortLabel: 'Right-Skewed',
		unit: 'min',
		xLabel: 'Watch Session Length (minutes)',
		columnName: 'watch_minutes',
		csvFile: 'data/charts_shapes.csv',
		shapeTag: 'RIGHT-SKEWED (LONG RIGHT TAIL)',
		takeaway: 'Most sessions are quick (2–8 min), while a few marathon sessions stretch far right.',
		values: [
			1.5, 2.0, 2.2, 2.8, 3.1, 3.4, 3.8, 4.0, 4.5, 4.8, 5.2, 5.5, 6.0, 6.4, 7.1, 7.8, 8.5, 9.4,
			11.0, 12.8, 14.5, 17.0, 20.5, 24.0, 29.0, 34.5, 41.0, 48.0
		]
	},
	bimodal: {
		id: 'bimodal',
		label: 'School Commute (Walk vs. Bus)',
		shortLabel: 'Bimodal (2 Peaks)',
		unit: 'min',
		xLabel: 'Morning Commute (minutes)',
		columnName: 'commute_minutes',
		csvFile: 'data/charts_shapes.csv',
		shapeTag: 'BIMODAL (TWO SEPARATE GROUPS)',
		takeaway:
			'Two distinct clusters — walkers (6–13 min) and bus riders (28–39 min) — with an empty gap in the middle!',
		values: [
			6, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 13, 14, 15, 27, 29, 30, 31, 32, 33, 33, 34, 35, 36, 37,
			38, 39, 41
		]
	},
	outlier: {
		id: 'outlier',
		label: 'Weekend Job Earnings',
		shortLabel: 'Cluster + Outlier',
		unit: '$',
		xLabel: 'Weekend Earnings (USD)',
		columnName: 'weekend_earnings_usd',
		csvFile: 'data/charts_shapes.csv',
		shapeTag: 'TIGHT CLUSTER + EXTREME OUTLIER',
		takeaway:
			'Almost everyone earns $75–$145, except one huge outlier at $360 that sticks far outside the box-plot fence.',
		values: [
			76, 82, 85, 88, 90, 92, 95, 96, 98, 100, 102, 104, 106, 108, 110, 112, 115, 118, 120, 124,
			128, 132, 136, 142, 148, 154, 160, 360
		]
	}
};

export const SHAPE_LIST: ShapeDataset[] = Object.values(SHAPE_DATASETS);

export const STUDY_SCATTER: StudyPoint[] = [
	{ id: 1, student: 'Maya', hours: 1.0, score: 54 },
	{ id: 2, student: 'Noah', hours: 1.5, score: 58 },
	{ id: 3, student: 'Liam', hours: 2.0, score: 61 },
	{ id: 4, student: 'Zoe', hours: 2.2, score: 65 },
	{ id: 5, student: 'Ethan', hours: 2.5, score: 63 },
	{ id: 6, student: 'Ava', hours: 3.0, score: 69 },
	{ id: 7, student: 'Lucas', hours: 3.2, score: 67 },
	{ id: 8, student: 'Chloe', hours: 3.6, score: 73 },
	{ id: 9, student: 'Mateo', hours: 4.0, score: 75 },
	{ id: 10, student: 'Amira', hours: 4.2, score: 78 },
	{ id: 11, student: 'Kai', hours: 4.5, score: 74 },
	{ id: 12, student: 'Sofia', hours: 5.0, score: 80 },
	{ id: 13, student: 'Leo', hours: 5.2, score: 83 },
	{ id: 14, student: 'Hana', hours: 5.5, score: 81 },
	{ id: 15, student: 'Omar', hours: 6.0, score: 85 },
	{ id: 16, student: 'Priya', hours: 6.2, score: 88 },
	{ id: 17, student: 'Sam', hours: 6.5, score: 86 },
	{ id: 18, student: 'Elena', hours: 7.0, score: 91 },
	{ id: 19, student: 'Jay', hours: 7.2, score: 89 },
	{ id: 20, student: 'Nadia', hours: 7.5, score: 93 },
	{ id: 21, student: 'Ben', hours: 8.0, score: 95 },
	{ id: 22, student: 'Tessa', hours: 8.4, score: 94 },
	{ id: 23, student: 'Devon', hours: 8.8, score: 97 },
	{
		id: 24,
		student: 'Alex',
		hours: 7.8,
		score: 64,
		note: 'Pulled an all-nighter before the exam (outlier)'
	}
];

function quantileSorted(sorted: number[], p: number): number {
	const pos = (sorted.length - 1) * p;
	const base = Math.floor(pos);
	const rest = pos - base;
	if (sorted[base + 1] !== undefined) {
		return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
	}
	return sorted[base];
}

export function computeFiveNumberSummary(values: number[]): FiveNumSummary {
	const sorted = [...values].sort((a, b) => a - b);
	const min = sorted[0];
	const max = sorted[sorted.length - 1];
	const q1 = quantileSorted(sorted, 0.25);
	const median = quantileSorted(sorted, 0.5);
	const q3 = quantileSorted(sorted, 0.75);
	const iqr = q3 - q1;
	const mean = sorted.reduce((acc, v) => acc + v, 0) / sorted.length;
	const lowerFence = q1 - 1.5 * iqr;
	const upperFence = q3 + 1.5 * iqr;
	const inliers = sorted.filter((v) => v >= lowerFence && v <= upperFence);
	const outliers = sorted.filter((v) => v < lowerFence || v > upperFence);
	const whiskerLow = inliers[0] ?? min;
	const whiskerHigh = inliers[inliers.length - 1] ?? max;

	return {
		min,
		q1,
		median,
		q3,
		max,
		iqr,
		mean,
		lowerFence,
		upperFence,
		whiskerLow,
		whiskerHigh,
		outliers
	};
}

export function buildHistogramBins(values: number[], numBins: number): HistogramBin[] {
	const min = Math.min(...values);
	const max = Math.max(...values);
	const span = Math.max(max - min, 1e-6);
	const step = span / numBins;
	const bins: HistogramBin[] = Array.from({ length: numBins }, (_, i) => ({
		x0: min + i * step,
		x1: min + (i + 1) * step,
		count: 0,
		values: []
	}));

	for (const v of values) {
		const rawIdx = Math.floor((v - min) / step);
		const idx = Math.min(numBins - 1, Math.max(0, rawIdx));
		bins[idx].count += 1;
		bins[idx].values.push(v);
	}
	return bins;
}

export function computePearsonR(points: StudyPoint[]): number {
	const n = points.length;
	const mx = points.reduce((a, p) => a + p.hours, 0) / n;
	const my = points.reduce((a, p) => a + p.score, 0) / n;
	let num = 0;
	let dx2 = 0;
	let dy2 = 0;
	for (const p of points) {
		const dx = p.hours - mx;
		const dy = p.score - my;
		num += dx * dy;
		dx2 += dx * dx;
		dy2 += dy * dy;
	}
	return num / Math.sqrt(dx2 * dy2);
}

export function buildChartsIntroPythonCode(
	mode: ChartMode,
	shapeId: ShapeDatasetId,
	binCount: number
): string {
	if (mode === 'bar') {
		const drinks = CAFE_ORDERS.map((d) => `'${d.drink}'`).join(', ');
		const counts = CAFE_ORDERS.map((d) => d.orders).join(', ');
		return `import pandas as pd

# Bar charts compare CATEGORIES (each drink gets its own bar starting at 0)
df = pd.DataFrame({
    "drink": [${drinks}],
    "orders": [${counts}],
})
df["share_pct"] = (df["orders"] / df["orders"].sum() * 100).round(1)
df = df.sort_values("orders", ascending=False)
print(f"Total morning orders: {df['orders'].sum()}")
df`;
	}

	if (mode === 'scatter') {
		const hours = STUDY_SCATTER.map((p) => p.hours).join(', ');
		const scores = STUDY_SCATTER.map((p) => p.score).join(', ');
		return `import pandas as pd
import numpy as np

# Scatterplots compare TWO numeric columns at once (x = hours, y = score)
df = pd.DataFrame({
    "hours_studied": [${hours}],
    "exam_score": [${scores}],
})

r = df["hours_studied"].corr(df["exam_score"])
slope, intercept = np.polyfit(df["hours_studied"], df["exam_score"], 1)
print(f"Correlation r = {r:.3f}")
print(f"Quick trend line: score ≈ {slope:.2f} * hours + {intercept:.1f}")
df.describe().round(2)`;
	}

	const ds = SHAPE_DATASETS[shapeId];
	const vals = ds.values.join(', ');
	if (mode === 'histogram') {
		return `import pandas as pd
import numpy as np

# Histogram groups continuous numbers into ${binCount} equal-width bins
s = pd.Series([${vals}], name="${ds.columnName}")
counts, edges = np.histogram(s, bins=${binCount})

hist_table = pd.DataFrame({
    "bin_start": edges[:-1].round(1),
    "bin_end": edges[1:].round(1),
    "count": counts,
})
print(f"Dataset: ${ds.label} (n={len(s)}, mean={s.mean():.1f}, median={s.median():.1f})")
hist_table`;
	}

	// dotplot or boxplot
	return `import pandas as pd

# Dot plots show every observation; Box plots summarize the 5-number split
s = pd.Series([${vals}], name="${ds.columnName}")
q1, med, q3 = s.quantile([0.25, 0.50, 0.75])
iqr = q3 - q1
upper_fence = q3 + 1.5 * iqr
outliers = s[(s < q1 - 1.5 * iqr) | (s > upper_fence)].tolist()

summary = pd.DataFrame({
    "metric": ["min", "Q1 (25%)", "median (50%)", "Q3 (75%)", "max", "IQR", "mean"],
    "value": [s.min(), q1, med, q3, s.max(), iqr, s.mean()],
}).round(2)

print(f"Dataset: ${ds.label} | Outliers beyond 1.5*IQR: {outliers}")
summary`;
}
