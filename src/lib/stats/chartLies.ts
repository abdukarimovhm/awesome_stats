export type CrimeMode = 'truncated-axis' | 'area-radius' | 'dual-axis' | 'cherry-pick' | 'binning';

export interface QuarterPoint {
	quarter: string;
	retention: number;
}

export interface DualAxisMonth {
	month: string;
	monthIdx: number;
	arcadeTokens: number;
	libraryBooks: number;
}

export interface MonthlyMetric {
	month: number;
	label: string;
	value: number;
}

export const RETENTION_QUARTERS: QuarterPoint[] = [
	{ quarter: 'Q1', retention: 94.8 },
	{ quarter: 'Q2', retention: 95.4 },
	{ quarter: 'Q3', retention: 96.1 },
	{ quarter: 'Q4', retention: 97.2 }
];

// Two intentionally weakly-correlated series (true Pearson r ≈ 0.14)
export const DUAL_AXIS_SERIES: DualAxisMonth[] = [
	{ month: 'Jan', monthIdx: 1, arcadeTokens: 42, libraryBooks: 210 },
	{ month: 'Feb', monthIdx: 2, arcadeTokens: 48, libraryBooks: 245 },
	{ month: 'Mar', monthIdx: 3, arcadeTokens: 45, libraryBooks: 190 },
	{ month: 'Apr', monthIdx: 4, arcadeTokens: 56, libraryBooks: 260 },
	{ month: 'May', monthIdx: 5, arcadeTokens: 61, libraryBooks: 215 },
	{ month: 'Jun', monthIdx: 6, arcadeTokens: 58, libraryBooks: 275 },
	{ month: 'Jul', monthIdx: 7, arcadeTokens: 69, libraryBooks: 205 },
	{ month: 'Aug', monthIdx: 8, arcadeTokens: 64, libraryBooks: 255 },
	{ month: 'Sep', monthIdx: 9, arcadeTokens: 52, libraryBooks: 280 },
	{ month: 'Oct', monthIdx: 10, arcadeTokens: 59, libraryBooks: 220 },
	{ month: 'Nov', monthIdx: 11, arcadeTokens: 63, libraryBooks: 268 },
	{ month: 'Dec', monthIdx: 12, arcadeTokens: 67, libraryBooks: 235 }
];

// 36 months oscillating around ~100: overall ~flat (+2%), with a sharp dip (M9->M17) and rebound (M17->M26)
export const NOISY_METRIC_36M: MonthlyMetric[] = [
	99, 102, 100, 104, 101, 105, 108, 111, 114, 110, 104, 99, 95, 92, 88, 86, 84, 89, 94, 98, 103,
	108, 112, 115, 117, 119, 114, 109, 105, 102, 99, 101, 103, 100, 102, 101
].map((value, idx) => ({
	month: idx + 1,
	label: `M${idx + 1}`,
	value
}));

// Clearly bimodal sample (36 values): Group A around 16-38, empty valley 39-54, Group B around 55-77
export const BINNING_SAMPLE: number[] = [
	16, 18, 19, 20, 21, 22, 23, 24, 24, 25, 26, 27, 28, 29, 31, 34, 37, 38, 55, 56, 58, 60, 61, 62,
	63, 64, 65, 66, 66, 67, 68, 69, 70, 72, 74, 77
];

export interface TruncatedMetrics {
	yMin: number;
	firstVal: number;
	lastVal: number;
	dataPctChange: number;
	visualPctChange: number;
	lieFactor: number;
	verdict: 'HONEST' | 'EXAGGERATED' | 'SEVERE DISTORTION';
}

export function computeTruncatedMetrics(yMin: number): TruncatedMetrics {
	const firstVal = RETENTION_QUARTERS[0].retention;
	const lastVal = RETENTION_QUARTERS[RETENTION_QUARTERS.length - 1].retention;
	const clampedMin = Math.min(Math.max(0, yMin), 94.0);
	const dataPctChange = ((lastVal - firstVal) / firstVal) * 100;
	const firstHeight = firstVal - clampedMin;
	const lastHeight = lastVal - clampedMin;
	const visualPctChange = ((lastHeight - firstHeight) / firstHeight) * 100;
	const lieFactor = visualPctChange / dataPctChange;

	const verdict =
		lieFactor <= 1.05 ? 'HONEST' : lieFactor < 3 ? 'EXAGGERATED' : 'SEVERE DISTORTION';

	return {
		yMin: clampedMin,
		firstVal,
		lastVal,
		dataPctChange,
		visualPctChange,
		lieFactor,
		verdict
	};
}

export interface BubbleMetrics {
	ratio: number;
	scaleBy: 'area' | 'radius';
	valA: number;
	valB: number;
	visualAreaRatio: number;
	lieFactor: number;
}

export function computeBubbleMetrics(ratio: number, scaleBy: 'area' | 'radius'): BubbleMetrics {
	const valA = 10;
	const valB = Number((valA * ratio).toFixed(1));
	const visualAreaRatio = scaleBy === 'radius' ? ratio * ratio : ratio;
	const dataChange = ratio - 1;
	const visualChange = visualAreaRatio - 1;
	const lieFactor = dataChange > 0 ? visualChange / dataChange : 1;

	return {
		ratio,
		scaleBy,
		valA,
		valB,
		visualAreaRatio,
		lieFactor
	};
}

export function computeDualAxisCorrelation(): number {
	const n = DUAL_AXIS_SERIES.length;
	const mx = DUAL_AXIS_SERIES.reduce((a, d) => a + d.arcadeTokens, 0) / n;
	const my = DUAL_AXIS_SERIES.reduce((a, d) => a + d.libraryBooks, 0) / n;
	let num = 0;
	let dx2 = 0;
	let dy2 = 0;
	for (const d of DUAL_AXIS_SERIES) {
		const dx = d.arcadeTokens - mx;
		const dy = d.libraryBooks - my;
		num += dx * dy;
		dx2 += dx * dx;
		dy2 += dy * dy;
	}
	return num / Math.sqrt(dx2 * dy2);
}

export interface WindowMetrics {
	startMonth: number;
	endMonth: number;
	windowPctChange: number;
	fullPctChange: number;
	windowStartVal: number;
	windowEndVal: number;
	headline: string;
}

export function computeCherryPickMetrics(startMonth: number, endMonth: number): WindowMetrics {
	const s = Math.max(1, Math.min(startMonth, 34));
	const e = Math.max(s + 2, Math.min(endMonth, 36));
	const windowStartVal = NOISY_METRIC_36M[s - 1].value;
	const windowEndVal = NOISY_METRIC_36M[e - 1].value;
	const windowPctChange = ((windowEndVal - windowStartVal) / windowStartVal) * 100;

	const fullStart = NOISY_METRIC_36M[0].value;
	const fullEnd = NOISY_METRIC_36M[NOISY_METRIC_36M.length - 1].value;
	const fullPctChange = ((fullEnd - fullStart) / fullStart) * 100;

	let headline = 'FLAT / NOISY (HONEST VIEW)';
	if (windowPctChange >= 18) headline = '“EXPLOSIVE BOOM!” (CHERRY-PICKED)';
	else if (windowPctChange <= -15) headline = '“TOTAL COLLAPSE!” (CHERRY-PICKED)';
	else if (e - s < 30) headline = 'PARTIAL SLICE — CHECK FULL CONTEXT';

	return {
		startMonth: s,
		endMonth: e,
		windowPctChange,
		fullPctChange,
		windowStartVal,
		windowEndVal,
		headline
	};
}

export interface ChartLiesState {
	mode: CrimeMode;
	yMin: number;
	bubbleRatio: number;
	bubbleScaleBy: 'area' | 'radius';
	rightStretch: number;
	rightShift: number;
	startMonth: number;
	endMonth: number;
	binCount: number;
}

export function buildChartLiesPythonCode(state: ChartLiesState): string {
	if (state.mode === 'truncated-axis') {
		return `import pandas as pd

# Audit a truncated y-axis using Tufte's Lie Factor
df = pd.DataFrame({
    "quarter": ["Q1", "Q2", "Q3", "Q4"],
    "retention_pct": [94.8, 95.4, 96.1, 97.2],
})

y_min = ${state.yMin.toFixed(1)}
first_val, last_val = df["retention_pct"].iloc[0], df["retention_pct"].iloc[-1]

data_change = (last_val - first_val) / first_val
visual_change = ((last_val - y_min) - (first_val - y_min)) / (first_val - y_min)
lie_factor = visual_change / data_change

print(f"Real data gain:   +{data_change * 100:.2f}%")
print(f"Visual bar gain:  +{visual_change * 100:.1f}% (with y_min={y_min})")
print(f"Tufte Lie Factor: {lie_factor:.2f}x  (1.0x = honest)")
df`;
	}

	if (state.mode === 'area-radius') {
		return `import math
import pandas as pd

# Audit bubble / pictogram scaling: area (honest) vs. radius (squared illusion)
val_a = 10.0
val_b = ${(10 * state.bubbleRatio).toFixed(1)}
scale_by = "${state.bubbleScaleBy}"

true_ratio = val_b / val_a
visual_area_ratio = true_ratio ** 2 if scale_by == "radius" else true_ratio
lie_factor = (visual_area_ratio - 1) / (true_ratio - 1)

audit = pd.DataFrame({
    "metric": ["True value ratio (B / A)", "Visual area ratio", "Tufte Lie Factor"],
    "value": [round(true_ratio, 2), round(visual_area_ratio, 2), round(lie_factor, 2)],
})
print(f"Mode: scaling by {scale_by.upper()}")
audit`;
	}

	if (state.mode === 'dual-axis') {
		const x = DUAL_AXIS_SERIES.map((d) => d.arcadeTokens).join(', ');
		const y = DUAL_AXIS_SERIES.map((d) => d.libraryBooks).join(', ');
		return `import pandas as pd

# Dual-axis visual tricks never change the true mathematical correlation!
df = pd.DataFrame({
    "month": ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
    "arcade_tokens": [${x}],
    "library_books": [${y}],
})

r = df["arcade_tokens"].corr(df["library_books"])
print(f"Right-axis stretch=${state.rightStretch.toFixed(2)}, shift=${state.rightShift.toFixed(0)}")
print(f"True Pearson correlation r = {r:.3f} (barely correlated!)")
df.head(6)`;
	}

	if (state.mode === 'cherry-pick') {
		const vals = NOISY_METRIC_36M.map((d) => d.value).join(', ');
		return `import pandas as pd

# Compare a cherry-picked window against the full 36-month timeline
df = pd.DataFrame({
    "month": list(range(1, 37)),
    "score": [${vals}],
})

start_m, end_m = ${state.startMonth}, ${state.endMonth}
sliced = df[(df["month"] >= start_m) & (df["month"] <= end_m)]

win_pct = (sliced["score"].iloc[-1] - sliced["score"].iloc[0]) / sliced["score"].iloc[0] * 100
full_pct = (df["score"].iloc[-1] - df["score"].iloc[0]) / df["score"].iloc[0] * 100

print(f"Cherry-picked window (M{start_m} -> M{end_m}): {win_pct:+.1f}%")
print(f"Honest full 36 months (M1 -> M36):   {full_pct:+.1f}%")
pd.DataFrame({
    "view": [f"Selected (M{start_m}-M{end_m})", "Full 36 months (M1-M36)"],
    "start": [sliced["score"].iloc[0], df["score"].iloc[0]],
    "end": [sliced["score"].iloc[-1], df["score"].iloc[-1]],
    "pct_change": [round(win_pct, 1), round(full_pct, 1)],
})`;
	}

	// binning
	const vals = BINNING_SAMPLE.join(', ');
	return `import numpy as np
import pandas as pd

# Same 36 data points — check how bin count changes the apparent shape
s = pd.Series([${vals}], name="score")
counts, edges = np.histogram(s, bins=${state.binCount})

bins_df = pd.DataFrame({
    "bin_start": edges[:-1].round(1),
    "bin_end": edges[1:].round(1),
    "count": counts,
})
empty_bins = int((counts == 0).sum())
print(f"Bins={${state.binCount}} | Empty gap bins visible: {empty_bins}")
bins_df`;
}
