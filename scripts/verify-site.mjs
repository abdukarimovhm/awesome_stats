#!/usr/bin/env node
/**
 * Automated verification suite for Awesome Stats:
 * 1. Statistical math invariants on canonical CSV datasets
 * 2. Jupyter notebook (nbformat v4) & CSV structural checks
 * 3. Built static site internal link & asset integrity audit
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DATA_DIR = join(ROOT, 'data');
const NOTEBOOKS_DIR = join(ROOT, 'notebooks');
const BUILD_DIR = join(ROOT, 'build');
const BASE_PATH = (process.env.BASE_PATH ?? '').replace(/\/+$/, '');

function parseCsv(filePath) {
	const raw = readFileSync(filePath, 'utf-8').trim();
	const lines = raw.split(/\r?\n/);
	assert.ok(lines.length >= 2, `CSV has fewer than 2 lines: ${filePath}`);
	const headers = lines[0].split(',');
	const rows = lines.slice(1).map((line, idx) => {
		const cols = line.split(',');
		assert.equal(
			cols.length,
			headers.length,
			`Column count mismatch in ${filePath} line ${idx + 2}: expected ${headers.length}, got ${cols.length}`
		);
		const obj = {};
		headers.forEach((h, i) => {
			obj[h] = cols[i];
		});
		return obj;
	});
	return { headers, rows };
}

function mean(arr) {
	return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function sampleStd(arr) {
	const m = mean(arr);
	return Math.sqrt(arr.reduce((acc, v) => acc + (v - m) ** 2, 0) / (arr.length - 1));
}

function quantile(arr, p) {
	const sorted = [...arr].sort((a, b) => a - b);
	const pos = (sorted.length - 1) * p;
	const base = Math.floor(pos);
	const rest = pos - base;
	return sorted[base + 1] !== undefined
		? sorted[base] + rest * (sorted[base + 1] - sorted[base])
		: sorted[base];
}

function pearsonR(xs, ys) {
	const mx = mean(xs);
	const my = mean(ys);
	let num = 0;
	let dx2 = 0;
	let dy2 = 0;
	for (let i = 0; i < xs.length; i++) {
		const dx = xs[i] - mx;
		const dy = ys[i] - my;
		num += dx * dy;
		dx2 += dx * dx;
		dy2 += dy * dy;
	}
	return num / Math.sqrt(dx2 * dy2);
}

// ============================================================
// 1. CSV SCHEMA & STATISTICAL INVARIANTS
// ============================================================
const csvFiles = readdirSync(DATA_DIR)
	.filter((f) => f.endsWith('.csv'))
	.sort();
assert.ok(csvFiles.length >= 14, `Expected >= 14 CSV files, found ${csvFiles.length}`);

for (const file of csvFiles) {
	const { rows } = parseCsv(join(DATA_DIR, file));
	assert.ok(rows.length >= 4, `Expected >= 4 rows in ${file}, got ${rows.length}`);
}

// Startup salaries: mean pulled above median by outlier
{
	const { rows } = parseCsv(join(DATA_DIR, 'startup_salaries.csv'));
	const vals = rows.map((r) => Number(r.salary_k));
	const m = mean(vals);
	const med = quantile(vals, 0.5);
	const q1 = quantile(vals, 0.25);
	const q3 = quantile(vals, 0.75);
	const upperFence = q3 + 1.5 * (q3 - q1);
	const outliers = vals.filter((v) => v > upperFence);
	assert.ok(m > med + 10, `Expected skewed mean (${m}) > median (${med}) + 10`);
	assert.equal(outliers.length, 1, `Expected 1 upper outlier in startup_salaries.csv, got ${outliers.length}`);
}

// Same-summary twins: identical mean & std across distinct shapes
{
	const { rows } = parseCsv(join(DATA_DIR, 'same_summary_twins.csv'));
	for (const col of ['A_symmetric', 'B_bimodal', 'C_outlier']) {
		const vals = rows.map((r) => Number(r[col]));
		assert.ok(Math.abs(mean(vals) - 50) < 0.2, `Twin ${col} mean drifted: ${mean(vals)}`);
		assert.ok(Math.abs(sampleStd(vals) - 16) < 0.2, `Twin ${col} std drifted: ${sampleStd(vals)}`);
	}
}

// Quarterly retention: Tufte Lie Factor invariant
{
	const { rows } = parseCsv(join(DATA_DIR, 'quarterly_retention.csv'));
	const first = Number(rows[0].retention_pct);
	const last = Number(rows[rows.length - 1].retention_pct);
	const dataGain = (last - first) / first;
	const lfHonest = (((last - 0) - (first - 0)) / (first - 0)) / dataGain;
	const lfCropped = (((last - 93) - (first - 93)) / (first - 93)) / dataGain;
	assert.ok(Math.abs(lfHonest - 1) < 1e-9, `Honest Lie Factor must be 1.0, got ${lfHonest}`);
	assert.ok(lfCropped > 50, `Cropped y_min=93 Lie Factor expected > 50x, got ${lfCropped}`);
}

// Dual-axis series: true Pearson r must remain weak
{
	const { rows } = parseCsv(join(DATA_DIR, 'dual_axis_series.csv'));
	const r = pearsonR(
		rows.map((d) => Number(d.arcade_tokens)),
		rows.map((d) => Number(d.library_books))
	);
	assert.ok(Math.abs(r) < 0.25, `Expected weakly correlated dual-axis series, got r=${r}`);
}

// Cherry-picked 36m metric: flat overall, crash & boom slices exist
{
	const { rows } = parseCsv(join(DATA_DIR, 'noisy_metric_36m.csv'));
	const vals = rows.map((d) => Number(d.score));
	const pct = (s, e) => ((vals[e - 1] - vals[s - 1]) / vals[s - 1]) * 100;
	assert.ok(Math.abs(pct(1, 36)) < 5, `Full 36m should be near flat, got ${pct(1, 36)}%`);
	assert.ok(pct(9, 17) <= -20, `M9-M17 crash spin should be <= -20%, got ${pct(9, 17)}%`);
	assert.ok(pct(17, 26) >= 35, `M17-M26 boom spin should be >= +35%, got ${pct(17, 26)}%`);
}

// Study scatter: positive correlation
{
	const { rows } = parseCsv(join(DATA_DIR, 'study_hours_scores.csv'));
	const r = pearsonR(
		rows.map((d) => Number(d.hours_studied)),
		rows.map((d) => Number(d.exam_score))
	);
	assert.ok(r > 0.75, `Expected strong positive study correlation, got r=${r}`);
}

// Bimodal binning: 3 bins hides gap, 9 bins reveals gap
{
	const { rows } = parseCsv(join(DATA_DIR, 'bimodal_binning.csv'));
	const vals = rows.map((d) => Number(d.score));
	const emptyBins = (k) => {
		const min = Math.min(...vals);
		const max = Math.max(...vals);
		const step = (max - min) / k;
		const counts = Array(k).fill(0);
		for (const v of vals) {
			counts[Math.min(k - 1, Math.floor((v - min) / step))] += 1;
		}
		return counts.filter((c) => c === 0).length;
	};
	assert.equal(emptyBins(3), 0, '3 bins should hide the bimodal valley');
	assert.ok(emptyBins(9) >= 1, '9 bins should expose the empty bimodal valley');
	assert.ok(emptyBins(10) >= 2, '10 bins should expose >= 2 empty valley bins');
}

console.log(`✓ Math & CSV invariants passed across ${csvFiles.length} datasets`);

// ============================================================
// 2. NOTEBOOK SCHEMA AUDIT
// ============================================================
const nbFiles = readdirSync(NOTEBOOKS_DIR)
	.filter((f) => f.endsWith('.ipynb'))
	.sort();
assert.ok(nbFiles.length >= 5, `Expected >= 5 notebooks, found ${nbFiles.length}`);

for (const file of nbFiles) {
	const nb = JSON.parse(readFileSync(join(NOTEBOOKS_DIR, file), 'utf-8'));
	assert.equal(nb.nbformat, 4, `Notebook ${file} must be nbformat 4`);
	assert.ok(Array.isArray(nb.cells) && nb.cells.length >= 3, `Notebook ${file} must have >= 3 cells`);
	for (const cell of nb.cells) {
		assert.ok(Array.isArray(cell.source) && cell.source.length > 0, `Empty cell in ${file}`);
	}
}
console.log(`✓ Notebook schema checks passed across ${nbFiles.length} notebooks`);

// ============================================================
// 3. BUILT STATIC SITE LINK & ASSET AUDIT
// ============================================================
assert.ok(existsSync(BUILD_DIR), 'build/ directory not found — run pnpm run build first.');
assert.ok(existsSync(join(BUILD_DIR, 'og-image.png')), 'Missing build/og-image.png');
assert.ok(existsSync(join(BUILD_DIR, '.nojekyll')), 'Missing build/.nojekyll');

function collectHtmlPages(dir, out = []) {
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		const st = statSync(full);
		if (st.isDirectory()) {
			collectHtmlPages(full, out);
		} else if (entry === 'index.html') {
			out.push(full);
		}
	}
	return out;
}

const builtPages = collectHtmlPages(BUILD_DIR);
assert.ok(builtPages.length >= 21, `Expected >= 21 built pages (app + 14 MLU), found ${builtPages.length}`);

let checkedLinks = 0;
for (const page of builtPages) {
	const html = readFileSync(page, 'utf-8');
	const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
	for (const ref of refs) {
		if (
			ref.startsWith('http://') ||
			ref.startsWith('https://') ||
			ref.startsWith('#') ||
			ref.startsWith('mailto:') ||
			ref.startsWith('data:')
		) {
			continue;
		}
		const clean = ref.split('#')[0].split('?')[0];
		if (!clean || clean === './' || clean === '../') continue;

		let target;
		if (BASE_PATH && clean.startsWith(`${BASE_PATH}/`)) {
			target = join(BUILD_DIR, clean.slice(BASE_PATH.length + 1));
		} else if (clean.startsWith('/')) {
			target = join(BUILD_DIR, clean.slice(1));
		} else {
			target = normalize(join(dirname(page), clean));
		}

		if (target.endsWith('/') || (existsSync(target) && statSync(target).isDirectory())) {
			target = join(target, 'index.html');
		}

		assert.ok(existsSync(target), `Broken internal ref in ${page}: "${ref}" -> ${target}`);
		checkedLinks += 1;
	}
}

console.log(`✓ Static site link audit passed (${builtPages.length} pages, ${checkedLinks} internal refs verified)`);

// ============================================================
// 4. SCROLLYTELLING & STICKY-POSITION REGRESSION GUARDS
// ============================================================
const appCss = readFileSync(join(ROOT, 'src', 'app.css'), 'utf-8');
const bodyBlockMatch = appCss.match(/body\s*\{[^}]*\}/);
assert.ok(bodyBlockMatch, 'Expected body {} rule in src/app.css');
assert.ok(
	!/overflow(?:-x)?\s*:\s*hidden/.test(bodyBlockMatch[0]),
	'src/app.css body {} must NOT use overflow-x: hidden (breaks position: sticky in scrollytelling). Use overflow-x: clip instead.'
);

let scrollyPagesChecked = 0;
for (const page of builtPages) {
	if (!page.includes(`${join('build', 'articles')}`)) continue;
	const html = readFileSync(page, 'utf-8');
	if (!html.includes('id="scrolly"')) continue;
	const stepMatches = html.match(/data-step="\d+"/g) ?? [];
	assert.ok(
		stepMatches.length >= 4,
		`Scrolly page ${page} has only ${stepMatches.length} data-step attributes (expected >= 4)`
	);
	scrollyPagesChecked += 1;
}
assert.ok(scrollyPagesChecked >= 5, `Expected >= 5 scrolly article pages, checked ${scrollyPagesChecked}`);
console.log(`✓ Scrollytelling & sticky-CSS regression guards passed across ${scrollyPagesChecked} lessons`);
