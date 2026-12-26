<script lang="ts">
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Scrolly from '$lib/components/Scrolly.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import VisualChallenge from '$lib/components/VisualChallenge.svelte';
	import CodeSandbox from '$lib/components/CodeSandbox.svelte';
	import NotebookActions from '$lib/components/NotebookActions.svelte';
	import DataFrameStage, { type StageMode } from '$lib/components/pandas/DataFrameStage.svelte';
	import katexify from '$lib/math/katexify';
	import { tooltip } from '$lib/actions/tooltip';
	import { githubBlobUrl, githubTreeUrl } from '$lib/config/site';
	import {
		buildPandasIntroNotebook,
		downloadNotebook,
		downloadTextFile
	} from '$lib/python/notebook';
	import {
		DEPARTMENTS,
		TEAM_ROWS,
		buildPandasIntroPythonCode,
		computeBonusNaStats,
		teamRowsToCsv,
		type AggMetric,
		type Department,
		type NaStrategy
	} from '$lib/stats/pandasIntro';

	// =========================================================
	// 1. SCROLLYTELLING STATE
	// =========================================================
	let scrollStep = $state(0);
	let scrollyMinSalary = $state(115);
	let scrollyNaStrategy = $state<NaStrategy>('skipna');

	const scrollyMode: StageMode = $derived(
		scrollStep === 0
			? 'anatomy'
			: scrollStep === 1
				? 'mask'
				: scrollStep === 2
					? 'vectorize'
					: scrollStep === 3
						? 'groupby'
						: 'missing'
	);

	const scrollyMatchedCount = $derived(
		TEAM_ROWS.filter((r) => r.salary_k >= scrollyMinSalary).length
	);
	const bonusStats = computeBonusNaStats(TEAM_ROWS);

	// =========================================================
	// 2. INTERACTIVE PIPELINE LAB STATE
	// =========================================================
	let labDepts = $state<Department[]>(['Engineering', 'Product', 'Design']);
	let labMinSalary = $state(90);
	let labAggMetric = $state<AggMetric>('mean');
	let labNaStrategy = $state<NaStrategy>('skipna');
	let activeTab = $state<'filter' | 'assign' | 'groupby' | 'missing'>('groupby');

	function toggleLabDept(dept: Department) {
		if (labDepts.includes(dept)) {
			if (labDepts.length === 1) return; // keep at least 1 active
			labDepts = labDepts.filter((d) => d !== dept);
		} else {
			labDepts = [...labDepts, dept];
		}
	}

	const labStageMode: StageMode = $derived(
		activeTab === 'filter'
			? 'mask'
			: activeTab === 'assign'
				? 'vectorize'
				: activeTab === 'groupby'
					? 'groupby'
					: 'missing'
	);

	const labPythonCode = $derived(
		buildPandasIntroPythonCode({
			tab: activeTab,
			selectedDepts: labDepts,
			minSalary: labMinSalary,
			naStrategy: labNaStrategy
		})
	);

	function handleDownloadCanonicalNotebook() {
		const nb = buildPandasIntroNotebook();
		downloadNotebook('00-intro-to-pandas.ipynb', nb);
	}

	function handleDownloadLiveLabNotebook() {
		const nb = buildPandasIntroNotebook({
			selectedDepts: labDepts,
			minSalary: labMinSalary,
			naStrategy: labNaStrategy
		});
		downloadNotebook(`00-intro-to-pandas-min${labMinSalary}.ipynb`, nb);
	}

	function handleDownloadCsv() {
		const filtered = TEAM_ROWS.filter(
			(r) => labDepts.includes(r.dept) && r.salary_k >= labMinSalary
		);
		downloadTextFile('team_compensation_filtered.csv', teamRowsToCsv(filtered), 'text/csv;charset=utf-8');
	}

	const PYTHON_TO_PANDAS = [
		{
			task: 'Select one column',
			python: '[r["salary_k"] for r in rows]',
			pandas: 'df["salary_k"]'
		},
		{
			task: 'Filter rows by condition',
			python: '[r for r in rows if r["salary_k"] >= 115]',
			pandas: 'df[df["salary_k"] >= 115]'
		},
		{
			task: 'Filter rows + pick columns',
			python: '[{k: r[k] for k in cols} for r in rows if ...]',
			pandas: 'df.loc[mask, ["name", "salary_k"]]'
		},
		{
			task: 'Add computed column',
			python: 'for r in rows: r["z"] = (r["x"] - m) / s',
			pandas: 'df.assign(z=lambda d: (d["x"] - d["x"].mean()) / d["x"].std())'
		},
		{
			task: 'Group & summarize stats',
			python: 'defaultdict(list) + manual loop',
			pandas: 'df.groupby("dept")["salary_k"].agg(["count", "mean", "median"])'
		},
		{
			task: 'Count missing values',
			python: 'sum(r["bonus_k"] is None for r in rows)',
			pandas: 'df["bonus_k"].isna().sum()'
		}
	];

	const REFERENCES = [
		{
			label: 'Companion Jupyter Notebook & CSV Dataset (GitHub)',
			href: githubBlobUrl('notebooks/00-intro-to-pandas.ipynb'),
			detail: `Runnable .ipynb notebook + team_compensation.csv in data/ (${githubTreeUrl('data')})`
		},
		{
			label: '[1] pandas Official User Guide — 10 Minutes to pandas',
			href: 'https://pandas.pydata.org/docs/user_guide/10min.html',
			detail: 'Core DataFrame, indexing, grouping, and missing-data conventions'
		},
		{
			label: '[2] Python for Data Analysis (3rd Ed.)',
			href: 'https://wesmckinney.com/book/',
			detail: 'Wes McKinney (creator of pandas) — free online edition'
		},
		{
			label: '[3] Split–Apply–Combine Strategy for Data Analysis',
			href: 'https://www.jstatsoft.org/article/view/v040i01',
			detail: 'Hadley Wickham (2011) — the conceptual backbone behind .groupby()'
		}
	];
</script>

<svelte:head>
	<title>Intro to pandas — Awesome Stats</title>
	<meta
		name="description"
		content="A visual introduction to pandas for Python and statistics learners: DataFrames, Boolean Masks, Vectorization, Split-Apply-Combine, and Missing Values."
	/>
</svelte:head>

<div class="article-page" style="--primary: #2074d5; --secondary: #2074d5;">
	<Logo accentColor="#2074d5" />

	<section id="intro">
		<h1 id="intro-hed">Intro To pandas</h1>
		<h2 id="intro-sub">
			A Visual Bridge From Python Lists &amp; Basic Stats To Idiomatic DataFrames
		</h2>
		<h3 id="intro__date">
			Code Bridge 00 &middot; Optional Python Setup &middot;
			<a href={`${base}/guide/`}>Visual Learning Guide</a>
		</h3>

		<NotebookActions
			notebookPath="notebooks/00-intro-to-pandas.ipynb"
			downloadLabel="↓ Download Notebook (.ipynb)"
			onDownloadNotebook={handleDownloadCanonicalNotebook}
		/>
	</section>

	<!-- INTRO PROSE (680px single-column + [ℹ] hover footnotes) -->
	<section class="prose-section">
		<p class="body-text">
			If you already know Python (<code>lists</code>, <code>dicts</code>, <code>for</code> loops)
			and some basic statistics (means, medians, standard deviations), you can technically compute
			almost anything in plain Python. So why does virtually every data workflow start with
			<code>import pandas as pd</code>?
		</p>
		<br />
		<p class="body-text">
			<span class="bold">Think Columns, Not Loops</span>
			<br />
			In plain Python, tabular data usually feels row-oriented — a list of dictionaries where you
			write loops to filter, transform, and aggregate. <span class="bold">pandas</span> flips that
			mental model:<sup
				><span
					class="info-tooltip"
					title="Under the hood, each numeric pandas column is backed by a contiguous NumPy array in C memory — making column-wise math both cleaner to write and 10–100x faster than Python loops."
					use:tooltip>[&#8505;]</span
				></sup
			>
			a <code>DataFrame</code> is a dictionary of aligned 1D columns (called <code>Series</code>)
			that all share a common row label called the <code>Index</code>.
		</p>
		<br />
		<p class="body-text">
			Once you internalize <span class="bold">five visual primitives</span> — Anatomy, Boolean
			Masks, Vectorized Columns, Split–Apply–Combine, and Missing Data (<code>NaN</code>) — 90% of
			real statistical work in pandas becomes second nature. Let's walk through all five on a single
			12-person compensation table.
		</p>
	</section>

	<!-- ========================================================= -->
	<!-- PART 1: 5-STEP SIDE-BY-SIDE SCROLLYTELLING                -->
	<!-- ========================================================= -->
	<h2 class="body-header">How pandas Works, Visually</h2>
	<p class="body-text">
		Scroll through the five steps below. Watch the same 12-row <code>DataFrame</code> transform from
		raw columns into a filtered slice, a vectorized Z-score table, a grouped summary, and a missing-value
		comparison.
	</p>

	<section id="scrolly">
		<div class="scrolly-container">
			<div class="steps-container">
				<Scrolly bind:value={scrollStep}>
					<!-- Step 0: Anatomy -->
					<div class="step" class:active={scrollStep === 0} data-step="0">
						<div class="step-content">
							<span class="step-kicker">STEP 1 / 5 &middot; ANATOMY</span>
							<p>
								<span class="bold">A DataFrame Is Aligned Series + An Index</span>
								<br /><br />
								Each vertical column is a <code>pandas.Series</code> holding one data type
								(<code>int64</code>, <code>float64</code>, or text). The purple column on the left is
								the <code>Index</code> — every column stays locked to it.
								<br /><br />
								<strong>Try it:</strong> Click any column header on the table to slice
								<code>df["col"]</code> and inspect its dtype, non-null count, and summary stats.
							</p>
						</div>
					</div>

					<!-- Step 1: Boolean Mask + Live Slider -->
					<div class="step" class:active={scrollStep === 1} data-step="1">
						<div class="step-content">
							<span class="step-kicker">STEP 2 / 5 &middot; FILTERING</span>
							<p>
								<span class="bold">Boolean Masks Replace <code>if</code> Loops</span>
								<br /><br />
								Writing <code>df["salary_k"] &gt;= {scrollyMinSalary}</code> does not filter rows
								immediately — it produces a <code>Series</code> of <code>True</code> /
								<code>False</code> values (a <span class="bold">boolean mask</span>). Passing that
								mask into <code>df.loc[mask, cols]</code> keeps only the <code>True</code> rows.
							</p>

							<div class="step-slider-box">
								<label for="pandas-sal-slider">
									<code>df["salary_k"] &gt;= {scrollyMinSalary}</code>
								</label>
								<input
									id="pandas-sal-slider"
									type="range"
									min="80"
									max="150"
									step="2"
									bind:value={scrollyMinSalary}
									class="slider"
								/>
								<div class="step-live-readout">
									<strong>{scrollyMatchedCount}</strong> of {TEAM_ROWS.length} rows are
									<code>True</code>
								</div>
							</div>

							<p class="step-code-note">
								Tip: Combine masks with <code>&amp;</code>, <code>|</code>, <code>~</code> +
								parentheses — never Python <code>and</code> / <code>or</code>!
							</p>
						</div>
					</div>

					<!-- Step 2: Vectorization & .assign() -->
					<div class="step" class:active={scrollStep === 2} data-step="2">
						<div class="step-content">
							<span class="step-kicker">STEP 3 / 5 &middot; VECTORIZATION</span>
							<p>
								<span class="bold">Compute Entire Columns At Once</span>
								<br /><br />
								Want total compensation or every employee's salary Z-score {@html katexify(
									`z = (x - \\bar{x}) / s`,
									false
								)}? In pandas, arithmetic broadcasts across the entire column in one expression:
								<br /><br />
								<code>(df["salary_k"] - df["salary_k"].mean()) / df["salary_k"].std()</code>
								<br /><br />
								Using <code>df.assign(...)</code> returns a clean new DataFrame with the two amber
								columns added, without mutating your original table.
							</p>
						</div>
					</div>

					<!-- Step 3: Split-Apply-Combine -->
					<div class="step" class:active={scrollStep === 3} data-step="3">
						<div class="step-content">
							<span class="step-kicker">STEP 4 / 5 &middot; GROUPBY</span>
							<p>
								<span class="bold">Split &rarr; Apply &rarr; Combine</span>
								<br /><br />
								In Lesson 1 we warned never to average distinct subgroups together.
								<code>df.groupby("dept")["salary_k"].agg(["count", "mean", "median", "std"])</code>
								solves this in three visual stages:
								<br /><br />
								1. <span class="bold">Split</span> rows by department.<br />
								2. <span class="bold">Apply</span> summary stats to each bucket independently.<br />
								3. <span class="bold">Combine</span> the results into a tidy summary table.
							</p>
						</div>
					</div>

					<!-- Step 4: Missing Values (NaN) -->
					<div class="step" class:active={scrollStep === 4} data-step="4">
						<div class="step-content">
							<span class="step-kicker">STEP 5 / 5 &middot; MISSING DATA</span>
							<p>
								<span class="bold">The Silent <code>NaN</code> Trap</span>
								<br /><br />
								Diego and Hiro have <code>NaN</code> (missing) in <code>bonus_k</code>. By default,
								<code>df["bonus_k"].mean()</code> silently uses <code>skipna=True</code> — dividing
								by {@html katexify(`n = ${bonusStats.nonNullCount}`, false)} instead of
								{@html katexify(`n = ${bonusStats.totalCount}`, false)}!
								<br /><br />
								Switch strategies below to see how <code>fillna(0)</code> drags the mean down to
								<code>${bonusStats.fillZeroMean.toFixed(2)}k</code> while
								<code>fillna(median)</code> preserves the center:
							</p>

							<div class="step-na-buttons">
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={scrollyNaStrategy === 'skipna'}
									onclick={() => (scrollyNaStrategy = 'skipna')}
								>
									skipna (n=10)
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={scrollyNaStrategy === 'fill_zero'}
									onclick={() => (scrollyNaStrategy = 'fill_zero')}
								>
									fillna(0)
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={scrollyNaStrategy === 'fill_median'}
									onclick={() => (scrollyNaStrategy = 'fill_median')}
								>
									fillna(median)
								</button>
							</div>
						</div>
					</div>

					<div class="spacer"></div>
				</Scrolly>
			</div>

			<!-- Sticky RIGHT side: Visual DataFrame / Split-Apply-Combine / NaN Stage -->
			<div class="charts-container">
				<DataFrameStage
					mode={scrollyMode}
					minSalary={scrollStep === 0 ? 0 : scrollyMinSalary}
					naStrategy={scrollyNaStrategy}
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- ========================================================= -->
	<!-- PART 2: INTERACTIVE PANDAS PIPELINE LAB                   -->
	<!-- ========================================================= -->
	<section class="lab-section">
		<h2 class="body-header">Interactive Pipeline Lab</h2>
		<p class="body-text">
			Filter departments, drag the salary cutoff, switch aggregation metrics or <code>NaN</code>
			strategies, and watch both the visual DataFrame and the chained <code>pandas</code> code below
			update together. Click <strong>▶ RUN IN BROWSER</strong> to execute real pandas via Pyodide.
		</p>

		<div id="lab-container">
			<div class="lab-controls">
				<div class="control-block">
					<span class="control-heading">1. DEPARTMENTS (<code>.isin()</code>)</span>
					<div class="btn-group">
						{#each DEPARTMENTS as dept}
							<button
								type="button"
								class="mlu-btn-secondary"
								class:active={labDepts.includes(dept)}
								onclick={() => toggleLabDept(dept)}
							>
								{dept}
							</button>
						{/each}
					</div>
				</div>

				<div class="control-block">
					<label for="lab-sal-slider" class="control-heading">
						2. MINIMUM SALARY: <strong>${labMinSalary}k</strong>
					</label>
					<input
						id="lab-sal-slider"
						type="range"
						min="80"
						max="140"
						step="2"
						bind:value={labMinSalary}
						class="slider"
					/>
				</div>

				<div class="control-block">
					<span class="control-heading">3. GROUPBY BAR METRIC</span>
					<div class="btn-group">
						{#each ['mean', 'median', 'std'] as m}
							<button
								type="button"
								class="mlu-btn-secondary"
								class:active={labAggMetric === m}
								onclick={() => (labAggMetric = m as AggMetric)}
							>
								{m}()
							</button>
						{/each}
					</div>
				</div>

				<div class="control-block">
					<span class="control-heading">4. MISSING BONUS STRATEGY</span>
					<div class="btn-group">
						<button
							type="button"
							class="mlu-btn-secondary"
							class:active={labNaStrategy === 'skipna'}
							onclick={() => (labNaStrategy = 'skipna')}
						>
							skipna
						</button>
						<button
							type="button"
							class="mlu-btn-secondary"
							class:active={labNaStrategy === 'fill_zero'}
							onclick={() => (labNaStrategy = 'fill_zero')}
						>
							fillna(0)
						</button>
						<button
							type="button"
							class="mlu-btn-secondary"
							class:active={labNaStrategy === 'fill_median'}
							onclick={() => (labNaStrategy = 'fill_median')}
						>
							fillna(median)
						</button>
					</div>
				</div>
			</div>

			<div class="lab-stage-col">
				<DataFrameStage
					mode={labStageMode}
					selectedDepts={labDepts}
					minSalary={labMinSalary}
					aggMetric={labAggMetric}
					naStrategy={labNaStrategy}
				/>
			</div>
		</div>

		<NotebookActions
			variant="lab"
			notebookPath="notebooks/00-intro-to-pandas.ipynb"
			downloadLabel={`↓ Export Lab Notebook (.ipynb)`}
			csvLabel={`↓ Export Filtered CSV`}
			caption="Exports a runnable Jupyter notebook with your current department/salary/NaN settings — or open the canonical notebook & CSVs on GitHub / Colab."
			onDownloadNotebook={handleDownloadLiveLabNotebook}
			onDownloadCsv={handleDownloadCsv}
		/>

		<!-- Sharp MLU Tabs synced to the live lab -->
		<div id="tab-container">
			<ul class="mlu-tabs" role="tablist">
				<li class:active={activeTab === 'filter'}>
					<button type="button" role="tab" onclick={() => (activeTab = 'filter')}>
						1. Filter &amp; .loc
					</button>
				</li>
				<li class:active={activeTab === 'assign'}>
					<button type="button" role="tab" onclick={() => (activeTab = 'assign')}>
						2. Vectorized .assign()
					</button>
				</li>
				<li class:active={activeTab === 'groupby'}>
					<button type="button" role="tab" onclick={() => (activeTab = 'groupby')}>
						3. groupby().agg()
					</button>
				</li>
				<li class:active={activeTab === 'missing'}>
					<button type="button" role="tab" onclick={() => (activeTab = 'missing')}>
						4. Missing Data (NaN)
					</button>
				</li>
			</ul>
			<div class="tab-box">
				<CodeSandbox
					code={labPythonCode}
					title={`PANDAS PIPELINE — ${activeTab.toUpperCase()}`}
					subtitle="Synced with your active department, salary, and NaN controls above."
					packages={['numpy', 'pandas']}
					syncBadge="LIVE SYNC"
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- ========================================================= -->
	<!-- PART 3: PYTHON -> PANDAS MENTAL MODEL TRANSLATION TABLE   -->
	<!-- ========================================================= -->
	<section class="prose-section">
		<h2 class="body-header">Python &rarr; pandas Cheat Sheet</h2>
		<p class="body-text">
			Whenever you feel tempted to write a Python <code>for</code> loop over rows, check this
			six-row translation table first:
		</p>

		<div class="cheat-wrap">
			<table class="cheat-table">
				<thead>
					<tr>
						<th>Goal</th>
						<th>Plain Python</th>
						<th>Idiomatic pandas</th>
					</tr>
				</thead>
				<tbody>
					{#each PYTHON_TO_PANDAS as row}
						<tr>
							<td class="goal-col">{row.task}</td>
							<td><code>{row.python}</code></td>
							<td class="pd-col"><code>{row.pandas}</code></td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		<br />
		<p class="body-text">
			<span class="bold">Ready for statistics?</span> Now that you can slice, vectorize, group, and
			handle <code>NaN</code> values fluently in pandas, jump into Act 1 starting with
			<a href={`${base}/articles/reading-charts-and-shapes/`}>Step 01: Reading Charts &amp; Shapes</a
			> (or head straight to
			<a href={`${base}/articles/descriptive-statistics/`}>Step 02: Descriptive Statistics</a>).
		</p>
	</section>

	<VisualChallenge slug="intro-to-pandas" />

	<Resources
		references={REFERENCES}
		nextLesson={{
			label: 'Up Next · Act 1 · Step 01',
			title: 'Reading Charts & Shapes: Your Visual Toolkit',
			href: `${base}/articles/reading-charts-and-shapes/`
		}}
	/>
</div>

<style>
	#intro {
		max-width: 740px;
		margin: 1rem auto 2.5rem;
		text-align: center;
		padding: 1rem 1rem 0;
	}

	#intro-hed {
		font-family: var(--font-heavy);
		font-size: 5rem;
		line-height: 1.03;
		margin: 0.5rem auto 0;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		color: var(--squidink);
	}

	#intro-sub {
		font-size: 1.45rem;
		line-height: 1.55;
		color: var(--squidink);
		text-align: center;
		margin: 1.35rem auto;
		opacity: 0.82;
		font-family: var(--font-sans);
		font-weight: 400;
		max-width: 640px;
	}

	#intro__date {
		font-size: 1.05rem;
		color: var(--squidink);
		margin: 1rem 0 1.5rem;
		font-family: var(--font-mono);
		font-weight: 400;
	}

	#intro__date a {
		color: var(--primary);
		font-family: var(--font-heavy);
		text-decoration: underline;
	}

	.prose-section {
		padding-bottom: 1rem;
	}

	/* SCROLLYTELLING */
	#scrolly {
		max-width: 1500px;
		margin: 1.75rem auto 0;
	}

	.scrolly-container {
		display: flex;
		align-items: flex-start;
		text-align: center;
	}

	.steps-container {
		flex: 1 1 40%;
		z-index: 10;
	}

	.charts-container {
		position: sticky;
		top: 8vh;
		width: 56%;
		margin-right: 3%;
		padding-top: 0.5rem;
	}

	.step {
		min-height: 92vh;
		display: flex;
		place-items: center;
		justify-content: center;
		padding: 1.5rem 0;
	}

	.step-content {
		font-size: 17px;
		background: var(--bg);
		border-radius: 1px;
		padding: 1.35rem 1.5rem;
		display: flex;
		flex-direction: column;
		justify-content: center;
		text-align: left;
		width: 86%;
		margin: auto;
		max-width: 520px;
		font-family: var(--font-sans);
		line-height: 1.6;
		border: 4px solid var(--squidink);
		opacity: 0.45;
		transition: opacity 250ms ease, background-color 250ms ease;
	}

	.step.active .step-content {
		opacity: 1;
		background: var(--white);
	}

	.step-kicker {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		letter-spacing: 1.2px;
		color: var(--primary);
		margin-bottom: 0.5rem;
	}

	.step-content p {
		margin: 0;
		color: var(--squidink);
	}

	.step-slider-box {
		margin: 1rem 0 0.75rem;
		padding: 0.85rem;
		background: var(--paper);
		border: 2px solid var(--squidink);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;
	}

	.step-slider-box label {
		font-size: 14.5px;
	}

	.step-live-readout {
		font-family: var(--font-mono);
		font-size: 14.5px;
		color: var(--squidink);
	}

	.step-code-note {
		margin-top: 0.5rem !important;
		font-size: 14px;
		color: #3f4d5c;
	}

	.step-na-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin-top: 1rem;
	}

	.spacer {
		height: 30vh;
	}

	/* INTERACTIVE LAB */
	#lab-container {
		display: grid;
		grid-template-columns: 36% 64%;
		column-gap: 1.75rem;
		align-items: start;
		margin: 2.25rem auto 0;
		max-width: 1200px;
		padding: 0 1.5rem;
	}

	.lab-controls {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
		padding: 1.2rem;
		background: var(--white);
		border: 3px solid var(--squidink);
	}

	.control-block {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.control-heading {
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		letter-spacing: 0.5px;
		color: var(--squidink);
		font-variant-numeric: tabular-nums;
	}

	.btn-group {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.lab-stage-col {
		width: 100%;
	}

	/* MLU-EXPLAIN TABS */
	#tab-container {
		width: 95%;
		max-width: 1140px;
		margin: 2rem auto 0;
	}

	.mlu-tabs {
		display: flex;
		flex-wrap: wrap;
		padding: 0;
		margin: 0;
		list-style: none;
		border-bottom: 2px solid var(--primary);
	}

	.mlu-tabs li {
		margin-bottom: -2px;
	}

	.mlu-tabs button {
		font-family: var(--font-mono);
		font-size: 14.5px;
		font-weight: 700;
		color: var(--squidink);
		background: transparent;
		border: 2px solid transparent;
		padding: 0.65rem 1.05rem;
		cursor: pointer;
	}

	.mlu-tabs button:hover {
		color: var(--primary);
	}

	.mlu-tabs li.active button {
		color: var(--squidink);
		background: var(--paper);
		border-color: var(--primary) var(--primary) var(--paper);
	}

	.tab-box {
		padding: 1.5rem;
		border: 2px solid var(--primary);
		border-top: 0;
		background: var(--paper);
	}

	/* CHEAT SHEET TABLE */
	.cheat-wrap {
		max-width: 960px;
		margin: 1.75rem auto 0;
		padding: 0 1rem;
		overflow-x: auto;
	}

	.cheat-table {
		width: 100%;
		border-collapse: collapse;
		background: var(--white);
		border: 3px solid var(--squidink);
		font-family: var(--font-sans);
		font-size: 15px;
	}

	.cheat-table th,
	.cheat-table td {
		padding: 0.75rem 0.9rem;
		border: 1px solid #cfd6d8;
		text-align: left;
		vertical-align: top;
	}

	.cheat-table th {
		background: var(--squidink);
		color: var(--white);
		font-family: var(--font-mono);
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.6px;
	}

	.cheat-table code {
		font-family: var(--font-mono);
		font-size: 13.5px;
		background: #eef2f4;
		padding: 2px 5px;
		border: 1px solid #d4dada;
	}

	.goal-col {
		font-weight: 600;
		white-space: nowrap;
	}

	.pd-col code {
		color: #004e98;
		background: #eaf3fd;
		border-color: #b9d5f7;
	}

	@media screen and (max-width: 980px) {
		#intro-hed {
			font-size: 2.9rem;
		}

		.scrolly-container {
			flex-direction: column-reverse;
		}

		.charts-container {
			top: 0.75rem;
			width: 96%;
			margin: auto;
			background: rgba(241, 243, 243, 0.96);
		}

		.step {
			min-height: 110vh;
		}

		.step-content {
			width: 92%;
			background: rgba(241, 243, 243, 0.95);
		}

		#lab-container {
			grid-template-columns: 100%;
			row-gap: 1.5rem;
		}

		.tab-box {
			padding: 0.75rem;
		}
	}
</style>
