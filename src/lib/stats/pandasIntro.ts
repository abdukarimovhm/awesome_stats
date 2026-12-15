export type Department = 'Engineering' | 'Product' | 'Design';
export type NaStrategy = 'skipna' | 'fill_zero' | 'fill_median';
export type AggMetric = 'mean' | 'median' | 'std';

export interface TeamRow {
	id: number;
	name: string;
	dept: Department;
	exp_yrs: number;
	salary_k: number;
	bonus_k: number | null; // null represents pandas NaN
}

export const DEPT_COLORS: Record<Department, string> = {
	Engineering: '#2074d5',
	Product: '#007faa',
	Design: '#7c5aed'
};

export const DEPARTMENTS: Department[] = ['Engineering', 'Product', 'Design'];

/**
 * Compact, memorable 12-row dataset where every row is readable on screen
 * AND naturally illustrates filtering, vectorization, groupby, and NaN handling.
 */
export const TEAM_ROWS: TeamRow[] = [
	{ id: 0, name: 'Amina', dept: 'Engineering', exp_yrs: 6, salary_k: 138, bonus_k: 18 },
	{ id: 1, name: 'Ben', dept: 'Engineering', exp_yrs: 2, salary_k: 96, bonus_k: 8 },
	{ id: 2, name: 'Chloe', dept: 'Product', exp_yrs: 5, salary_k: 124, bonus_k: 14 },
	{ id: 3, name: 'Diego', dept: 'Design', exp_yrs: 3, salary_k: 98, bonus_k: null },
	{ id: 4, name: 'Elena', dept: 'Engineering', exp_yrs: 8, salary_k: 156, bonus_k: 24 },
	{ id: 5, name: 'Farid', dept: 'Product', exp_yrs: 2, salary_k: 92, bonus_k: 6 },
	{ id: 6, name: 'Grace', dept: 'Design', exp_yrs: 7, salary_k: 128, bonus_k: 15 },
	{ id: 7, name: 'Hiro', dept: 'Engineering', exp_yrs: 4, salary_k: 118, bonus_k: null },
	{ id: 8, name: 'Ines', dept: 'Product', exp_yrs: 6, salary_k: 134, bonus_k: 16 },
	{ id: 9, name: 'Jamal', dept: 'Design', exp_yrs: 1, salary_k: 84, bonus_k: 5 },
	{ id: 10, name: 'Kira', dept: 'Engineering', exp_yrs: 5, salary_k: 130, bonus_k: 15 },
	{ id: 11, name: 'Leo', dept: 'Product', exp_yrs: 4, salary_k: 114, bonus_k: 11 }
];

function calcMean(vals: number[]): number {
	return vals.length === 0 ? 0 : vals.reduce((a, b) => a + b, 0) / vals.length;
}

function calcMedian(vals: number[]): number {
	if (vals.length === 0) return 0;
	const s = [...vals].sort((a, b) => a - b);
	const mid = Math.floor(s.length / 2);
	return s.length % 2 === 1 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function calcStd(vals: number[]): number {
	if (vals.length < 2) return 0;
	const m = calcMean(vals);
	const v = vals.reduce((acc, x) => acc + (x - m) ** 2, 0) / (vals.length - 1);
	return Math.sqrt(v);
}

export interface GroupSummary {
	dept: Department;
	count: number;
	mean: number;
	median: number;
	std: number;
	rows: TeamRow[];
}

export function computeGroupByDept(rows: TeamRow[]): GroupSummary[] {
	return DEPARTMENTS.map((dept) => {
		const sub = rows.filter((r) => r.dept === dept);
		const salaries = sub.map((r) => r.salary_k);
		return {
			dept,
			count: sub.length,
			mean: calcMean(salaries),
			median: calcMedian(salaries),
			std: calcStd(salaries),
			rows: sub
		};
	}).filter((g) => g.count > 0);
}

export function computeSalaryZScores(rows: TeamRow[]): Map<number, number> {
	const salaries = rows.map((r) => r.salary_k);
	const m = calcMean(salaries);
	const sd = calcStd(salaries);
	const map = new Map<number, number>();
	for (const r of rows) {
		map.set(r.id, sd > 0 ? (r.salary_k - m) / sd : 0);
	}
	return map;
}

export interface BonusNaComparison {
	nonNullCount: number;
	totalCount: number;
	nanCount: number;
	skipnaMean: number;
	fillZeroMean: number;
	fillMedianMean: number;
	bonusMedian: number;
}

export function computeBonusNaStats(rows: TeamRow[]): BonusNaComparison {
	const present = rows.map((r) => r.bonus_k).filter((v): v is number => v !== null);
	const bonusMedian = calcMedian(present);
	const fillZero = rows.map((r) => r.bonus_k ?? 0);
	const fillMed = rows.map((r) => r.bonus_k ?? bonusMedian);

	return {
		nonNullCount: present.length,
		totalCount: rows.length,
		nanCount: rows.length - present.length,
		skipnaMean: calcMean(present),
		fillZeroMean: calcMean(fillZero),
		fillMedianMean: calcMean(fillMed),
		bonusMedian
	};
}

export function teamRowsToCsv(rows: TeamRow[]): string {
	const header = 'name,dept,exp_yrs,salary_k,bonus_k';
	const lines = rows.map(
		(r) => `${r.name},${r.dept},${r.exp_yrs},${r.salary_k},${r.bonus_k === null ? '' : r.bonus_k}`
	);
	return [header, ...lines].join('\n') + '\n';
}

export function buildPandasIntroPythonCode(opts: {
	tab: 'filter' | 'assign' | 'groupby' | 'missing';
	selectedDepts: Department[];
	minSalary: number;
	naStrategy: NaStrategy;
}): string {
	const { tab, selectedDepts, minSalary, naStrategy } = opts;
	const deptsPy = '[' + selectedDepts.map((d) => `"${d}"`).join(', ') + ']';

	const baseDataSnippet = `import numpy as np
import pandas as pd

df = pd.DataFrame({
    "name":     ["Amina", "Ben", "Chloe", "Diego", "Elena", "Farid", "Grace", "Hiro", "Ines", "Jamal", "Kira", "Leo"],
    "dept":     ["Engineering", "Engineering", "Product", "Design", "Engineering", "Product", "Design", "Engineering", "Product", "Design", "Engineering", "Product"],
    "exp_yrs":  [6, 2, 5, 3, 8, 2, 7, 4, 6, 1, 5, 4],
    "salary_k": [138, 96, 124, 98, 156, 92, 128, 118, 134, 84, 130, 114],
    "bonus_k":  [18, 8, 14, np.nan, 24, 6, 15, np.nan, 16, 5, 15, 11],
})`;

	if (tab === 'filter') {
		return `${baseDataSnippet}

# Boolean mask: use & (and), | (or), ~ (not) with parentheses — never Python 'and'/'or'!
mask = df["dept"].isin(${deptsPy}) & (df["salary_k"] >= ${minSalary})

print(f"Matched {mask.sum()} of {len(df)} rows")
df.loc[mask, ["name", "dept", "exp_yrs", "salary_k"]]`;
	}

	if (tab === 'assign') {
		return `${baseDataSnippet}

# Vectorized columns with .assign() — zero Python for-loops!
enriched = (
    df[df["dept"].isin(${deptsPy}) & (df["salary_k"] >= ${minSalary})]
    .assign(
        total_comp_k=lambda d: d["salary_k"] + d["bonus_k"].fillna(0),
        salary_z=lambda d: ((d["salary_k"] - d["salary_k"].mean()) / d["salary_k"].std()).round(2),
    )
    .sort_values("salary_k", ascending=False)
)
enriched[["name", "dept", "salary_k", "bonus_k", "total_comp_k", "salary_z"]]`;
	}

	if (tab === 'groupby') {
		return `${baseDataSnippet}

# Split -> Apply -> Combine in one clean chained pipeline
filtered = df[df["dept"].isin(${deptsPy}) & (df["salary_k"] >= ${minSalary})]

summary = (
    filtered
    .groupby("dept")["salary_k"]
    .agg(count="count", mean="mean", median="median", std="std")
    .round(2)
    .sort_values("mean", ascending=False)
)
summary`;
	}

	const strategyLine =
		naStrategy === 'skipna'
			? `bonus = df["bonus_k"]  # skipna=True by default -> ignores NaNs (n=10)`
			: naStrategy === 'fill_zero'
				? `bonus = df["bonus_k"].fillna(0)  # replaces NaNs with 0 (n=12)`
				: `bonus = df["bonus_k"].fillna(df["bonus_k"].median())  # fills NaNs with median (n=12)`;

	return `${baseDataSnippet}

# Missing values (NaN) silently change your denominator!
print("Missing values per column:")
print(df.isna().sum().to_dict())

${strategyLine}
print(f"Selected strategy (${naStrategy}) mean bonus: {bonus.mean():.2f} $k")

# Compare all three strategies side by side
pd.DataFrame({
    "Strategy": ["skipna=True (default)", "fillna(0)", "fillna(median)"],
    "Denominator (n)": [df["bonus_k"].count(), len(df), len(df)],
    "Mean Bonus ($k)": [
        round(df["bonus_k"].mean(), 2),
        round(df["bonus_k"].fillna(0).mean(), 2),
        round(df["bonus_k"].fillna(df["bonus_k"].median()).mean(), 2),
    ],
})`;
}
