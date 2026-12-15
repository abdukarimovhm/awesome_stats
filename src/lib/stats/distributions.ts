export type DistributionId = 'skewed' | 'bimodal' | 'uniform' | 'ushaped';

export interface DistributionConfig {
	id: DistributionId;
	label: string;
	shortLabel: string;
	domainLabel: string;
	description: string;
	color: string;
	/** Exact or high-precision analytical/numeric mean on [0, 100] */
	mean: number;
	/** Exact or high-precision standard deviation on [0, 100] */
	std: number;
	/** Sample one observation in [0, 100] */
	sampleOne: () => number;
	/** Normalized density height on [0, 100] for plotting */
	pdf: (x: number) => number;
	/** Equivalent NumPy/pandas snippet generating a 10,000-row population */
	pythonPopulationSnippet: string;
	columnName: string;
}

// Box-Muller normal helper
function randn(): number {
	let u = 0;
	let v = 0;
	while (u === 0) u = Math.random();
	while (v === 0) v = Math.random();
	return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

export function normalPdf(x: number, mu: number, sigma: number): number {
	if (sigma <= 0) return 0;
	const z = (x - mu) / sigma;
	return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

function clamp(v: number, min = 0, max = 100): number {
	return Math.max(min, Math.min(max, v));
}

// Compute accurate mean/std for a PDF on [0, 100] via Simpson/midpoint integration
function integrateMoments(pdf: (x: number) => number): { mean: number; std: number; area: number } {
	const steps = 1000;
	const dx = 100 / steps;
	let area = 0;
	let m1 = 0;
	for (let i = 0; i < steps; i++) {
		const x = (i + 0.5) * dx;
		const p = pdf(x);
		area += p * dx;
		m1 += x * p * dx;
	}
	const mean = m1 / area;
	let m2 = 0;
	for (let i = 0; i < steps; i++) {
		const x = (i + 0.5) * dx;
		const p = pdf(x) / area;
		m2 += (x - mean) * (x - mean) * p * dx;
	}
	return { mean, std: Math.sqrt(m2), area };
}

// Raw unnormalized PDFs
const rawSkewed = (x: number) => (x < 0 || x > 100 ? 0 : Math.exp(-x / 22) / 22);
const skewedMoments = integrateMoments(rawSkewed);

const rawBimodal = (x: number) =>
	0.52 * normalPdf(x, 24, 8.5) + 0.48 * normalPdf(x, 74, 9.5);
const bimodalMoments = integrateMoments(rawBimodal);

const rawUniform = (x: number) => (x >= 10 && x <= 90 ? 1 / 80 : 0);
const uniformMoments = integrateMoments(rawUniform);

const rawUshaped = (x: number) => {
	const t = clamp(x, 1.5, 98.5) / 100;
	// Beta(0.45, 0.45) shape
	return Math.pow(t, -0.55) * Math.pow(1 - t, -0.55);
};
const ushapedMoments = integrateMoments(rawUshaped);

// Fast inverse-CDF sampler helper for U-shaped Beta(0.45, 0.45) via rejection / arcsine-like mix
function sampleUshaped(): number {
	// Beta(0.5, 0.5) is sin^2(pi/2 * U), very close to Beta(0.45, 0.45); refine with rejection for exactness
	while (true) {
		const u = Math.random();
		const x = 100 * Math.sin((Math.PI / 2) * u) ** 2;
		if (x >= 1.5 && x <= 98.5) return x;
	}
}

export const DISTRIBUTIONS: Record<DistributionId, DistributionConfig> = {
	skewed: {
		id: 'skewed',
		label: 'Right-Skewed (Order Values)',
		shortLabel: 'Skewed',
		domainLabel: 'Order value ($)',
		description: 'Most customers spend $5–$25, with a long tail of big orders.',
		color: '#d97706',
		mean: skewedMoments.mean,
		std: skewedMoments.std,
		sampleOne: () => {
			// Truncated Exponential(scale=22) on [0, 100]
			while (true) {
				const v = -22 * Math.log(1 - Math.random());
				if (v <= 100) return v;
			}
		},
		pdf: (x) => rawSkewed(x) / skewedMoments.area,
		columnName: 'order_value',
		pythonPopulationSnippet: `raw = rng.exponential(scale=22, size=15_000)
pop = raw[raw <= 100][:10_000]
df = pd.DataFrame({"order_value": pop})`
	},
	bimodal: {
		id: 'bimodal',
		label: 'Bimodal (Session Length)',
		shortLabel: 'Bimodal',
		domainLabel: 'Session duration (sec)',
		description: 'Two distinct user habits: quick bounces (~24s) and engaged readers (~74s).',
		color: '#7c3aed',
		mean: bimodalMoments.mean,
		std: bimodalMoments.std,
		sampleOne: () => {
			while (true) {
				const v = Math.random() < 0.52 ? 24 + randn() * 8.5 : 74 + randn() * 9.5;
				if (v >= 0 && v <= 100) return v;
			}
		},
		pdf: (x) => rawBimodal(x) / bimodalMoments.area,
		columnName: 'session_sec',
		pythonPopulationSnippet: `a = rng.normal(24, 8.5, size=5_200)
b = rng.normal(74, 9.5, size=4_800)
pop = np.clip(np.concatenate([a, b]), 0, 100)
df = pd.DataFrame({"session_sec": pop})`
	},
	uniform: {
		id: 'uniform',
		label: 'Uniform (Wait Time)',
		shortLabel: 'Uniform',
		domainLabel: 'Bus wait time (sec)',
		description: 'Every value between 10 and 90 is equally likely — completely flat.',
		color: '#0284c7',
		mean: uniformMoments.mean,
		std: uniformMoments.std,
		sampleOne: () => 10 + Math.random() * 80,
		pdf: (x) => rawUniform(x) / uniformMoments.area,
		columnName: 'wait_sec',
		pythonPopulationSnippet: `pop = rng.uniform(10, 90, size=10_000)
df = pd.DataFrame({"wait_sec": pop})`
	},
	ushaped: {
		id: 'ushaped',
		label: 'U-Shaped (Polarized Reviews)',
		shortLabel: 'U-Shaped',
		domainLabel: 'Review score (0–100)',
		description: 'People either love it or hate it — almost nobody sits in the middle.',
		color: '#e11d48',
		mean: ushapedMoments.mean,
		std: ushapedMoments.std,
		sampleOne: sampleUshaped,
		pdf: (x) => rawUshaped(x) / ushapedMoments.area,
		columnName: 'review_score',
		pythonPopulationSnippet: `pop = rng.beta(0.5, 0.5, size=10_000) * 100
df = pd.DataFrame({"review_score": pop})`
	}
};

export const DISTRIBUTION_LIST: DistributionConfig[] = [
	DISTRIBUTIONS.skewed,
	DISTRIBUTIONS.bimodal,
	DISTRIBUTIONS.uniform,
	DISTRIBUTIONS.ushaped
];

export function drawSample(distId: DistributionId, n: number): { values: number[]; mean: number } {
	const dist = DISTRIBUTIONS[distId];
	const values: number[] = new Array(n);
	let sum = 0;
	for (let i = 0; i < n; i++) {
		const v = dist.sampleOne();
		values[i] = v;
		sum += v;
	}
	return { values, mean: sum / n };
}

export function buildStepPythonCode(step: number, distId: DistributionId, n: number, numDraws: number): string {
	const dist = DISTRIBUTIONS[distId];
	const col = dist.columnName;
	const k = Math.max(numDraws, 500);

	if (step === 0) {
		return `import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
${dist.pythonPopulationSnippet}

# Inspect the raw population — notice how non-normal it is!
summary = pd.DataFrame({
    "metric": ["mean (μ)", "std (σ)", "median", "skewness"],
    "value": [
        round(df["${col}"].mean(), 2),
        round(df["${col}"].std(), 2),
        round(df["${col}"].median(), 2),
        round(df["${col}"].skew(), 2),
    ],
})
summary`;
	}

	if (step === 1) {
		return `import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
${dist.pythonPopulationSnippet}

# Draw ONE random sample of size n=${n} using pandas
sample = df["${col}"].sample(n=${n}, random_state=7)

print(f"Population mean (μ): {df['${col}'].mean():.2f}")
print(f"Sample mean (x̄, n=${n}): {sample.mean():.2f}")
sample.to_frame(name="drawn_${col}").head(8)`;
	}

	if (step === 2) {
		return `import numpy as np
import pandas as pd

rng = np.random.default_rng(42)
${dist.pythonPopulationSnippet}

# Repeat drawing n=${n} observations ${k} times
sample_means = pd.Series([
    df["${col}"].sample(n=${n}, replace=True).mean()
    for _ in range(${k})
], name="sample_mean")

print(f"Raw population skewness : {df['${col}'].skew():+.3f}")
print(f"Sample means skewness   : {sample_means.skew():+.3f}  <-- much more symmetric!")
sample_means.describe().round(2).to_frame()`;
	}

	return `import numpy as np
import pandas as pd
from scipy import stats

rng = np.random.default_rng(42)
${dist.pythonPopulationSnippet}

# Vectorized sampling: ${k} samples of size n=${n}
values = df["${col}"].to_numpy()
draws = rng.choice(values, size=(${k}, ${n}), replace=True)
sample_means = pd.Series(draws.mean(axis=1), name="sample_mean")

mu = df["${col}"].mean()
sigma = df["${col}"].std(ddof=0)
theoretical_se = sigma / np.sqrt(${n})

# Check normality of the sampling distribution (Shapiro-Wilk)
_, shapiro_p = stats.shapiro(sample_means.iloc[:500])

pd.DataFrame({
    "Quantity": ["Mean", "Standard Error (σ/√n)", "Skewness", "Shapiro-Wilk p-value"],
    "Theoretical CLT": [round(mu, 2), round(theoretical_se, 2), 0.00, "> 0.05 (Normal)"],
    "Empirical (${k} draws)": [
        round(sample_means.mean(), 2),
        round(sample_means.std(ddof=1), 2),
        round(sample_means.skew(), 3),
        round(shapiro_p, 4),
    ],
})`;
}
