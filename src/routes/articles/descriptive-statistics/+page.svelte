<script lang="ts">
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Scrolly from '$lib/components/Scrolly.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import VisualChallenge from '$lib/components/VisualChallenge.svelte';
	import CodeSandbox from '$lib/components/CodeSandbox.svelte';
	import NotebookActions from '$lib/components/NotebookActions.svelte';
	import DescriptiveChart from '$lib/components/descriptive/DescriptiveChart.svelte';
	import SameSummaryDemo from '$lib/components/descriptive/SameSummaryDemo.svelte';
	import katexify from '$lib/math/katexify';
	import { tooltip } from '$lib/actions/tooltip';
	import { githubBlobUrl, githubTreeUrl } from '$lib/config/site';
	import {
		buildDescriptiveNotebook,
		downloadNotebook,
		downloadTextFile,
		pointsToCsv
	} from '$lib/python/notebook';
	import {
		DATASET_LIST,
		DATASET_PRESETS,
		buildDescriptivePythonCode,
		buildSameSummaryPythonCode,
		computeDescriptiveStats,
		createInitialPoints,
		type DataPoint,
		type DatasetId
	} from '$lib/stats/descriptive';

	// =========================================================
	// 1. SCROLLYTELLING STATE
	// =========================================================
	let scrollStep = $state(0);
	let lastScrollStep = -1;

	let scrollyPreset = $state<DatasetId>('salaries');
	let scrollyPoints = $state<DataPoint[]>(createInitialPoints('salaries'));
	let scrollyExecSalary = $state(335);

	let scrollyShowMean = $state(false);
	let scrollyShowMedian = $state(false);
	let scrollyShowFulcrum = $state(false);
	let scrollyShowStd = $state(false);
	let scrollyShowDevs = $state(false);
	let scrollyShowSquares = $state(false);
	let scrollyShowBox = $state(false);
	let scrollyShowQuartiles = $state(false);

	$effect(() => {
		const step = scrollStep;
		if (step === lastScrollStep) return;
		lastScrollStep = step;

		if (step === 0) {
			scrollyPreset = 'salaries';
			scrollyPoints = createInitialPoints('salaries');
			scrollyExecSalary = 335;
			scrollyShowMean = false;
			scrollyShowMedian = false;
			scrollyShowFulcrum = false;
			scrollyShowStd = false;
			scrollyShowDevs = false;
			scrollyShowSquares = false;
			scrollyShowBox = false;
			scrollyShowQuartiles = false;
		} else if (step === 1) {
			scrollyPreset = 'salaries';
			scrollyPoints = createInitialPoints('salaries').map((p) =>
				p.id === 20 ? { ...p, value: scrollyExecSalary } : p
			);
			scrollyShowMean = true;
			scrollyShowMedian = true;
			scrollyShowFulcrum = true;
			scrollyShowStd = false;
			scrollyShowDevs = false;
			scrollyShowSquares = false;
			scrollyShowBox = false;
			scrollyShowQuartiles = false;
		} else if (step === 2) {
			scrollyPreset = 'salaries';
			scrollyPoints = createInitialPoints('salaries').map((p) =>
				p.id === 20 ? { ...p, value: scrollyExecSalary } : p
			);
			scrollyShowMean = true;
			scrollyShowMedian = true;
			scrollyShowFulcrum = false;
			scrollyShowStd = true;
			scrollyShowDevs = true;
			scrollyShowSquares = true;
			scrollyShowBox = false;
			scrollyShowQuartiles = false;
		} else if (step === 3) {
			scrollyPreset = 'salaries';
			scrollyPoints = createInitialPoints('salaries').map((p) =>
				p.id === 20 ? { ...p, value: scrollyExecSalary } : p
			);
			scrollyShowMean = true;
			scrollyShowMedian = true;
			scrollyShowFulcrum = false;
			scrollyShowStd = false;
			scrollyShowDevs = false;
			scrollyShowSquares = false;
			scrollyShowBox = true;
			scrollyShowQuartiles = true;
		} else if (step === 4) {
			scrollyPreset = 'bimodal';
			scrollyPoints = createInitialPoints('bimodal');
			scrollyShowMean = true;
			scrollyShowMedian = true;
			scrollyShowFulcrum = false;
			scrollyShowStd = true;
			scrollyShowDevs = false;
			scrollyShowSquares = false;
			scrollyShowBox = true;
			scrollyShowQuartiles = false;
		}
	});

	function handleScrollyExecSlider(val: number) {
		scrollyExecSalary = val;
		if (scrollyPreset === 'salaries') {
			scrollyPoints = scrollyPoints.map((p) => (p.id === 20 ? { ...p, value: val } : p));
		}
	}

	function handleScrollyMovePoint(id: number, newValue: number) {
		scrollyPoints = scrollyPoints.map((p) => (p.id === id ? { ...p, value: newValue } : p));
		if (scrollyPreset === 'salaries' && id === 20) {
			scrollyExecSalary = Math.round(newValue);
		}
	}

	const scrollyStats = $derived(computeDescriptiveStats(scrollyPoints));

	// =========================================================
	// 2. INTERACTIVE FORMULA + PANDAS LAB STATE
	// =========================================================
	let labPreset = $state<DatasetId>('salaries');
	let labPoints = $state<DataPoint[]>(createInitialPoints('salaries'));
	let nextLabId = $state(100);
	let labShowStd = $state(true);
	let labShowSquares = $state(false);
	let labShowQuartiles = $state(false);
	let labShowBox = $state(true);
	let labZScoreMode = $state(false);
	let activeCodeTab = $state<'describe' | 'center' | 'spread' | 'outliers' | 'zscore'>('describe');

	const labConfig = $derived(DATASET_PRESETS[labPreset]);
	const labTexUnit = $derived(labConfig.unit.replaceAll('$', '\\$'));
	const labStats = $derived(computeDescriptiveStats(labPoints));

	function selectLabPreset(id: DatasetId) {
		labPreset = id;
		labPoints = createInitialPoints(id);
	}

	function moveLabPoint(id: number, newValue: number) {
		labPoints = labPoints.map((p) => (p.id === id ? { ...p, value: newValue } : p));
	}

	function addLabPointAt(value: number) {
		labPoints = [...labPoints, { id: nextLabId++, value }];
	}

	function removeLabPoint(id: number) {
		if (labPoints.length <= 4) return;
		labPoints = labPoints.filter((p) => p.id !== id);
	}

	function addLabOutlier() {
		const span = labConfig.domain[1] - labConfig.domain[0];
		const val = Number((labConfig.domain[1] - span * (0.04 + Math.random() * 0.08)).toFixed(1));
		labPoints = [...labPoints, { id: nextLabId++, value: val, label: 'Added outlier' }];
	}

	function trimLabOutliers() {
		if (labStats.outlierIds.size === 0) return;
		labPoints = labPoints.filter((p) => !labStats.outlierIds.has(p.id));
	}

	function resetLab() {
		labPoints = createInitialPoints(labPreset);
	}

	const labCodeStep = $derived(
		activeCodeTab === 'describe'
			? 0
			: activeCodeTab === 'center'
				? 1
				: activeCodeTab === 'spread'
					? 2
					: activeCodeTab === 'outliers'
						? 3
						: 5
	);

	const labPythonCode = $derived(buildDescriptivePythonCode(labCodeStep, labPreset, labPoints));
	const sameSummaryCode = buildSameSummaryPythonCode();
	const comparisonPythonCode = $derived(buildDescriptivePythonCode(4, labPreset, labPoints));

	function handleDownloadCanonicalNotebook() {
		const nb = buildDescriptiveNotebook({
			presetId: 'salaries',
			points: createInitialPoints('salaries'),
			useInlineLiveSnapshot: false
		});
		downloadNotebook('01-descriptive-statistics.ipynb', nb);
	}

	function handleDownloadLiveLabNotebook() {
		const nb = buildDescriptiveNotebook({
			presetId: labPreset,
			points: labPoints,
			useInlineLiveSnapshot: true
		});
		downloadNotebook(`01-descriptive-statistics-${labPreset}.ipynb`, nb);
	}

	function handleDownloadLabCsv() {
		const csv = pointsToCsv(labConfig.columnName, labPoints);
		downloadTextFile(`${labConfig.columnName}_custom.csv`, csv, 'text/csv;charset=utf-8');
	}

	const REFERENCES = [
		{
			label: 'Companion Jupyter Notebook & CSV Datasets (GitHub)',
			href: githubBlobUrl('notebooks/01-descriptive-statistics.ipynb'),
			detail: `Runnable .ipynb notebook + clean CSV files in data/ (${githubTreeUrl('data')})`
		},
		{
			label: '[1] Practical Statistics for Data Scientists',
			href: 'https://www.oreilly.com/library/view/practical-statistics-for/9781492072935/',
			detail: 'Peter Bruce, Andrew Bruce & Peter Gedeck (O’Reilly, 2nd Ed.)'
		},
		{
			label: '[2] Exploratory Data Analysis',
			href: 'https://en.wikipedia.org/wiki/Exploratory_data_analysis',
			detail: 'John W. Tukey (1977) — origin of the Box Plot and 1.5×IQR fence rule'
		},
		{
			label: '[3] Anscombe’s Quartet & Datasaurus Dozen',
			href: 'https://en.wikipedia.org/wiki/Anscombe%27s_quartet',
			detail: 'Why summary statistics alone never replace plotting your data'
		},
		{
			label: '[4] pandas User Guide — Descriptive Statistics',
			href: 'https://pandas.pydata.org/docs/user_guide/basics.html#descriptive-statistics',
			detail: 'Official pandas documentation for .describe(), .quantile(), .std(), and .skew()'
		}
	];
</script>

<svelte:head>
	<title>Descriptive Statistics — Awesome Stats</title>
	<meta
		name="description"
		content="A visual, interactive explanation of Descriptive Statistics (Mean, Median, Std Dev, Variance Squares, IQR, Box Plots, Z-Scores & Skewness) paired with live Python & pandas."
	/>
</svelte:head>

<div class="article-page">
	<Logo />

	<section id="intro">
		<h1 id="intro-hed">Descriptive Statistics</h1>
		<h2 id="intro-sub">
			A Visual Introduction To Center, Spread, Outliers &amp; Shape — With Python &amp; pandas
		</h2>
		<h3 id="intro__date">
			Act 1 &middot; Step 02 &middot;
			<a href={`${base}/articles/reading-charts-and-shapes/`}>&larr; Step 01: Reading Charts</a>
			&middot;
			<a href={`${base}/articles/intro-to-pandas/`}>Code Bridge 00: pandas</a>
		</h3>

		<NotebookActions
			notebookPath="notebooks/01-descriptive-statistics.ipynb"
			downloadLabel="↓ Download Notebook (.ipynb)"
			onDownloadNotebook={handleDownloadCanonicalNotebook}
		/>
	</section>

	<!-- INTRO PROSE (600px single-column + color-linked KaTeX + [ℹ] hover footnotes) -->
	<section class="prose-section">
		<p class="body-text">
			Every real-world dataset starts as a raw column of numbers: customer salaries, server response
			times, exam scores, or daily order values. Before fitting a model or running a hypothesis
			test, we need a compact language to summarize what that column looks like. That is the job of
			<span class="bold">Descriptive Statistics</span>.
		</p>
		<br />
		<p class="body-text">
			<span class="bold">Three Questions Every Summary Answers</span>
			<br />
			Whenever you call <code>df["x"].describe()</code> in pandas<sup
				><span
					class="info-tooltip"
					title="pandas Series.describe() prints count, mean, std, min, 25%, 50%, 75%, and max in a single table."
					use:tooltip>[&#8505;]</span
				></sup
			>, you are probing three properties of a sample {@html katexify(`x_1, x_2, \\dots, x_n`, false)}:
		</p>

		<ul class="body-text notation-list">
			<li>
				<span class="bold">1. Center:</span> Where does a "typical" value sit? Measured by the
				sample mean {@html katexify(`\\color{#df2a5d}{\\bar{x}}`, false)}, the median
				{@html katexify(`\\color{#007faa}{Q_2}`, false)}, or (for categories) the
				<span class="bold">mode</span>.<sup
					><span
						class="info-tooltip"
						title="The mode is simply the most frequent value — the only measure of center that works for non-numeric categorical columns via df['col'].mode() or .value_counts()."
						use:tooltip>[&#8505;]</span
					></sup
				>
			</li>
			<li>
				<span class="bold">2. Spread:</span> How tightly clustered or widely scattered are the
				observations? Measured by sample standard deviation {@html katexify(`\\color{#ff9900}{s}`, false)}
				or the interquartile range {@html katexify(`\\color{#7c5aed}{\\text{IQR}} = Q_3 - Q_1`, false)}.
			</li>
			<li>
				<span class="bold">3. Shape:</span> Is the distribution symmetric, pulled by outliers,
				skewed in one tail, or split into multiple peaks?
			</li>
		</ul>

		<br />
		<p class="body-text">
			The two classic parametric formulas you will encounter everywhere are the sample mean and
			sample standard deviation:<sup
				><span
					class="info-tooltip"
					title="Notice the n - 1 denominator (Bessel's correction). pandas s.std() uses ddof=1 by default, whereas NumPy np.std() defaults to ddof=0!"
					use:tooltip>[&#8505;]</span
				></sup
			>
		</p>

		<div class="body-text math-block">
			{@html katexify(
				`\\color{#df2a5d}{\\bar{x}} = \\frac{1}{n}\\sum_{i=1}^{n} x_i \\qquad\\qquad \\color{#ff9900}{s} = \\sqrt{\\frac{1}{n - 1}\\sum_{i=1}^{n}(x_i - \\color{#df2a5d}{\\bar{x}})^2}`,
				true
			)}
		</div>

		<p class="body-text">
			On paper, those formulas look harmless. In practice, a single extreme row in a DataFrame can
			bend {@html katexify(`\\color{#df2a5d}{\\bar{x}}`, false)} and
			{@html katexify(`\\color{#ff9900}{s}`, false)} completely out of shape. Let's watch that happen
			visually.
		</p>
	</section>

	<!-- ========================================================= -->
	<!-- PART 1: PURE MLU-EXPLAIN SIDE-BY-SIDE SCROLLYTELLING      -->
	<!-- ========================================================= -->
	<h2 class="body-header">How It Works, Briefly</h2>
	<p class="body-text">
		Scroll through five steps on a dataset of 20 startup salaries ($k) to see how the seesaw fulcrum,
		variance squares, quartile slices, and shape behave. You can also drag any dot directly on the
		chart as you read.
	</p>

	<section id="scrolly">
		<div class="scrolly-container">
			<div class="steps-container">
				<Scrolly bind:value={scrollStep}>
					<!-- Step 0 -->
					<div class="step" class:active={scrollStep === 0} data-step="0">
						<div class="step-content">
							<span class="step-kicker">STEP 1 / 5</span>
							<p>
								<span class="bold">Start with the raw observations</span>
								<br /><br />
								Here are 20 salaries at a small startup (<code>df["salary_k"]</code>). Nineteen team
								members earn between <code>$72k</code> and <code>$132k</code>, while one executive
								earns <code>$335k</code>.
								<br /><br />
								Before computing any single summary statistic, plotting the raw dots immediately
								reveals that lone point sitting far to the right.
							</p>
						</div>
					</div>

					<!-- Step 1: Seesaw Fulcrum + Executive Salary Slider -->
					<div class="step" class:active={scrollStep === 1} data-step="1">
						<div class="step-content">
							<span class="step-kicker">STEP 2 / 5</span>
							<p>
								<span class="bold">Center: The Mean Is A Seesaw Fulcrum</span>
								<br /><br />
								Think of the <span class="bold" style="color: #df2a5d">Mean</span> ({@html katexify(
									`\\color{#df2a5d}{\\bar{x}}`,
									false
								)}) as the physical balance triangle (&#9650;) where the pull to the left equals the
								pull to the right: {@html katexify(`\\sum (x_i - \\bar{x}) = 0`, false)}.
								<br /><br />
								Drag the executive salary below — watch the fulcrum slide right to stay balanced
								while the <span class="bold" style="color: #007faa">Median</span> refuses to budge:
							</p>

							<div class="step-slider-box">
								<label for="exec-slider">
									Executive Salary: <strong>${scrollyExecSalary}k</strong>
								</label>
								<input
									id="exec-slider"
									type="range"
									min="130"
									max="380"
									step="1"
									value={scrollyExecSalary}
									oninput={(e) => handleScrollyExecSlider(Number(e.currentTarget.value))}
									class="slider"
								/>
								<div class="step-live-math">
									{@html katexify(
										`\\color{#df2a5d}{\\bar{x} = ${scrollyStats.mean.toFixed(1)}} \\quad\\text{vs.}\\quad \\color{#007faa}{\\text{Median} = ${scrollyStats.median.toFixed(1)}}`,
										false
									)}
								</div>
								<div class="step-pull-note">
									Left pull {scrollyStats.negPull.toFixed(0)} + Right pull +{scrollyStats.posPull.toFixed(
										0
									)} = <strong>0</strong>
								</div>
							</div>

							<p class="step-code-note">
								In pandas: <code>s.mean()</code> vs. <code>s.median()</code>
							</p>
						</div>
					</div>

					<!-- Step 2: Visual Variance Squares -->
					<div class="step" class:active={scrollStep === 2} data-step="2">
						<div class="step-content">
							<span class="step-kicker">STEP 3 / 5</span>
							<p>
								<span class="bold">Spread: Variance Literally Builds Squares</span>
								<br /><br />
								Variance squares every distance from the mean: {@html katexify(
									`(x_i - \\color{#df2a5d}{\\bar{x}})^2`,
									false
								)}. Look at the red squares drawn on the chart — their areas are proportional to
								each point's contribution to variance.
								<br /><br />
								That <span class="bold">single executive outlier</span> builds a giant square
								responsible for
								<span class="bold" style="color: #df2a5d"
									>{scrollyStats.maxPointVarShare.toFixed(0)}% of the entire dataset's variance</span
								>, inflating {@html katexify(`\\color{#ff9900}{s = ${scrollyStats.std.toFixed(1)}}`, false)}!
							</p>
						</div>
					</div>

					<!-- Step 3: 4-Quartile Color Slicing + Box Plot -->
					<div class="step" class:active={scrollStep === 3} data-step="3">
						<div class="step-content">
							<span class="step-kicker">STEP 4 / 5</span>
							<p>
								<span class="bold">Robust Spread: 4 Equal Quarters &amp; Box Plots</span>
								<br /><br />
								Now look at the dots colored into <span class="bold">four 25% buckets</span>. The
								middle two buckets form the indigo box — the
								<span class="bold" style="color: #7c5aed">Interquartile Range</span>:
								{@html katexify(
									`\\color{#7c5aed}{\\text{IQR}} = Q_3 - Q_1 = ${scrollyStats.q3.toFixed(1)} - ${scrollyStats.q1.toFixed(1)} = ${scrollyStats.iqr.toFixed(1)}`,
									false
								)}.
								<br /><br />
								Tukey's rule places fences at {@html katexify(
									`Q_1 - 1.5\\cdot\\text{IQR}`,
									false
								)} and {@html katexify(`Q_3 + 1.5\\cdot\\text{IQR}`, false)} (purple dashed line).
								The executive sits far outside — cleanly flagged without warping the box.
							</p>
						</div>
					</div>

					<!-- Step 4: Bimodal Shape -->
					<div class="step" class:active={scrollStep === 4} data-step="4">
						<div class="step-content">
							<span class="step-kicker">STEP 5 / 5</span>
							<p>
								<span class="bold">Shape: When One Average Lies (Bimodal Data)</span>
								<br /><br />
								Look at these bootcamp exam scores: half the students scored around 35, and half
								scored around 85.
								<br /><br />
								Both {@html katexify(`\\color{#df2a5d}{\\bar{x} \\approx 60}`, false)} and
								{@html katexify(`\\color{#007faa}{\\text{Median} \\approx 60}`, false)} land straight
								in the empty valley where <i>zero students actually scored</i>. Summary numbers compress
								data — shape tells you whether a single summary even makes sense.
							</p>
						</div>
					</div>

					<div class="spacer"></div>
				</Scrolly>
			</div>

			<!-- Sticky RIGHT side: 100% pure borderless D3 SVG canvas -->
			<div class="charts-container">
				<DescriptiveChart
					presetId={scrollyPreset}
					points={scrollyPoints}
					showMean={scrollyShowMean}
					showMedian={scrollyShowMedian}
					showFulcrum={scrollyShowFulcrum}
					showStdBand={scrollyShowStd}
					showDeviations={scrollyShowDevs}
					showSquaredDevs={scrollyShowSquares}
					showBoxPlot={scrollyShowBox}
					showQuartileTint={scrollyShowQuartiles}
					interactive={true}
					onMovePoint={handleScrollyMovePoint}
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- ========================================================= -->
	<!-- PART 2: INTERACTIVE FORMULA + PANDAS LAB (1000px split)   -->
	<!-- ========================================================= -->
	<section class="lab-section">
		<h2 class="body-header">Interactive Lab: Sculpt Data &amp; Run pandas</h2>
		<p class="body-text">
			Drag any dot, <span class="bold">click empty space on the chart to drop a new point</span>,
			or <span class="bold">double-click any dot to delete it</span>. Toggle
			<code>Variance Squares</code>, <code>Quartile Colors</code>, or switch the X-axis to
			<code>Z-Score (σ)</code> — every change stays synced with the live KaTeX formulas and the
			<code>pandas</code> code below.
		</p>

		<div id="lab-container">
			<div id="equations-container">
				<div class="preset-row">
					{#each DATASET_LIST as d}
						<button
							type="button"
							class="mlu-btn-secondary"
							class:active={labPreset === d.id}
							onclick={() => selectLabPreset(d.id)}
						>
							{d.shortLabel}
						</button>
					{/each}
				</div>

				<div class="action-row">
					<button type="button" class="mlu-btn" onclick={addLabOutlier}>+ Outlier</button>
					<button
						type="button"
						class="mlu-btn-secondary"
						onclick={trimLabOutliers}
						disabled={labStats.outlierIds.size === 0}
					>
						Trim Outliers ({labStats.outlierIds.size})
					</button>
					<button type="button" class="mlu-btn-secondary" onclick={resetLab}>Reset</button>
				</div>

				<div class="toggle-row">
					<label>
						<input type="checkbox" bind:checked={labShowStd} /> ±1 SD
					</label>
					<label>
						<input type="checkbox" bind:checked={labShowSquares} /> Variance Squares
					</label>
					<label>
						<input type="checkbox" bind:checked={labShowQuartiles} /> Quartile Colors
					</label>
					<label>
						<input type="checkbox" bind:checked={labShowBox} /> Box Plot
					</label>
					<label>
						<input type="checkbox" bind:checked={labZScoreMode} /> Z-Score Axis (σ)
					</label>
				</div>

				<!-- Color-linked live KaTeX formulas -->
				<div class="live-equations">
					<div class="eq-row">
						{@html katexify(
							`\\color{#df2a5d}{\\bar{x}} = \\frac{1}{${labStats.count}}\\sum x_i = \\color{#df2a5d}{${labStats.mean.toFixed(2)}\\;\\text{${labTexUnit}}}`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\color{#007faa}{\\text{Median}} = Q_2 = \\color{#007faa}{${labStats.median.toFixed(2)}\\;\\text{${labTexUnit}}}`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\color{#ff9900}{s} = \\sqrt{\\frac{\\sum (x_i - \\bar{x})^2}{${Math.max(labStats.count - 1, 1)}}} = \\color{#ff9900}{${labStats.std.toFixed(2)}} \\quad (\\text{ddof=0: } ${labStats.stdPop.toFixed(2)})`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\color{#7c5aed}{\\text{IQR}} = Q_3 - Q_1 = ${labStats.q3.toFixed(1)} - ${labStats.q1.toFixed(1)} = \\color{#7c5aed}{${labStats.iqr.toFixed(2)}}`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\text{Fences} = [${labStats.lowerFence.toFixed(1)},\\; ${labStats.upperFence.toFixed(1)}] \\quad \\text{Skew} = ${labStats.skew >= 0 ? '+' : ''}${labStats.skew.toFixed(2)}`,
							false
						)}
					</div>
				</div>
			</div>

			<div id="lab-chart-col">
				<DescriptiveChart
					presetId={labPreset}
					points={labPoints}
					showMean={true}
					showMedian={true}
					showFulcrum={!labShowBox}
					showStdBand={labShowStd}
					showDeviations={labShowSquares}
					showSquaredDevs={labShowSquares}
					showBoxPlot={labShowBox}
					showQuartileTint={labShowQuartiles}
					zScoreMode={labZScoreMode}
					interactive={true}
					onMovePoint={moveLabPoint}
					onAddPointAt={addLabPointAt}
					onRemovePoint={removeLabPoint}
				/>
			</div>
		</div>

		<!-- Export live lab session as .ipynb or .csv + GitHub/Colab links -->
		<NotebookActions
			variant="lab"
			notebookPath="notebooks/01-descriptive-statistics.ipynb"
			downloadLabel={`↓ Export Current Lab (.ipynb · n=${labPoints.length})`}
			csvLabel={`↓ Export Current Data (.csv)`}
			caption={`Downloads a runnable Jupyter notebook pre-loaded with your exact ${labPoints.length} current points (${labConfig.label}) — or jump straight to the canonical notebook & CSVs on GitHub.`}
			onDownloadNotebook={handleDownloadLiveLabNotebook}
			onDownloadCsv={handleDownloadLabCsv}
		/>

		<!-- MLU-Style Sharp Tabbed Python / pandas Explorer -->
		<div id="tab-container">
			<ul class="mlu-tabs" role="tablist">
				<li class:active={activeCodeTab === 'describe'}>
					<button type="button" role="tab" onclick={() => (activeCodeTab = 'describe')}>
						1. df.describe()
					</button>
				</li>
				<li class:active={activeCodeTab === 'center'}>
					<button type="button" role="tab" onclick={() => (activeCodeTab = 'center')}>
						2. Mean &amp; Balance
					</button>
				</li>
				<li class:active={activeCodeTab === 'spread'}>
					<button type="button" role="tab" onclick={() => (activeCodeTab = 'spread')}>
						3. Variance &amp; IQR
					</button>
				</li>
				<li class:active={activeCodeTab === 'outliers'}>
					<button type="button" role="tab" onclick={() => (activeCodeTab = 'outliers')}>
						4. Tukey Fences
					</button>
				</li>
				<li class:active={activeCodeTab === 'zscore'}>
					<button type="button" role="tab" onclick={() => (activeCodeTab = 'zscore')}>
						5. Z-Scores &amp; ddof
					</button>
				</li>
			</ul>
			<div class="tab-box">
				<CodeSandbox
					code={labPythonCode}
					title={`PANDAS WORKFLOW — ${labConfig.label}`}
					subtitle={`Synced to the exact ${labPoints.length} points on the chart above. Click, drag, or delete dots and re-run!`}
					packages={['numpy', 'pandas']}
					syncBadge={`n=${labPoints.length} LIVE`}
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- ========================================================= -->
	<!-- PART 3: WHEN .describe() LIES — SAME MEAN & STD DEMO      -->
	<!-- ========================================================= -->
	<section class="prose-section">
		<h2 class="body-header">When Mean &amp; Std Alone Lie</h2>
		<p class="body-text">
			In 1973, statistician Francis Anscombe famously constructed four scatterplots with identical
			means, variances, and regression lines that looked completely different. The exact same trap
			happens in a single column of data.
		</p>
		<br />
		<p class="body-text">
			All three datasets below share the <span class="bold">exact same sample mean (50.0)</span>
			and <span class="bold">exact same standard deviation (16.0)</span> — yet they tell three
			totally different stories. Only the plot, quantiles, and skewness expose the difference:
		</p>

		<SameSummaryDemo />

		<div class="inline-code-wrap">
			<CodeSandbox
				code={sameSummaryCode}
				title="VERIFY IN PANDAS — IDENTICAL MEAN & STD, DIFFERENT SHAPE"
				subtitle="Run in browser to confirm all three columns report mean = 50.00 and std = 16.00."
				packages={['numpy', 'pandas']}
				syncBadge="PYODIDE READY"
			/>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- ========================================================= -->
	<!-- PART 4: PRACTICAL RULES, ddof GOTCHA & CATEGORICALS       -->
	<!-- ========================================================= -->
	<section class="prose-section">
		<h2 class="body-header">Choosing The Right Summary</h2>
		<p class="body-text">
			In everyday Python data work, there is rarely one "correct" summary — only the pair that
			honestly reflects your column's shape:
		</p>
		<br />
		<p class="body-text">
			<span class="bold">1. Symmetric, well-behaved data &rarr; Mean &amp; Std Dev</span>
			<br />
			When your distribution is roughly bell-shaped without extreme outliers,
			{@html katexify(`\\color{#df2a5d}{\\bar{x}}`, false)} and
			{@html katexify(`\\color{#ff9900}{s}`, false)} use every observation efficiently and connect
			directly to Z-scores ({@html katexify(`z = (x - \\bar{x}) / s`, false)}), confidence
			intervals, and t-tests. In pandas: <code>df["x"].agg(["mean", "std"])</code>.
		</p>
		<br />
		<p class="body-text">
			<span class="bold">2. Skewed or outlier-heavy data &rarr; Median &amp; IQR</span>
			<br />
			For salaries, revenue, or API latency, a tiny fraction of whales can double the mean. Report
			{@html katexify(`\\color{#007faa}{\\text{Median}}`, false)} alongside
			{@html katexify(`\\color{#7c5aed}{\\text{IQR}}`, false)} — or explicit tail percentiles via
			<code>s.quantile([0.25, 0.5, 0.75, 0.95, 0.99])</code>.
		</p>
		<br />
		<p class="body-text">
			<span class="bold">3. Bimodal or categorical columns &rarr; Split or count</span>
			<br />
			If a histogram has two peaks, split by subgroup first with
			<code>df.groupby("segment")["x"].describe()</code>. For non-numeric categorical columns (like
			<code>country</code> or <code>plan_tier</code>), mean and median don't exist — use the
			<span class="bold">mode</span> and frequency tables via
			<code>df["plan"].value_counts(normalize=True)</code>.
		</p>
		<br />
		<p class="body-text">
			<span class="bold">4. Watch out for the pandas vs. NumPy <code>ddof</code> gotcha</span>
			<br />
			By default, <code>df["x"].std()</code> divides by {@html katexify(`n - 1`, false)}
			(<code>ddof=1</code>, unbiased sample standard deviation), while <code>np.std(df["x"])</code>
			divides by {@html katexify(`n`, false)} (<code>ddof=0</code>, population standard deviation).
			On small datasets like {@html katexify(`n = 20`, false)}, they differ visibly — always pass
			<code>ddof=1</code> explicitly in NumPy when matching pandas!
		</p>
		<br />
		<p class="body-text">
			<span class="bold">5. Always check sensitivity before dropping outliers</span>
			<br />
			Never silently delete outliers (in fraud, revenue, or P1 outages, the outlier <i>is</i> the
			story). Instead, compare summaries before and after trimming in pandas:
		</p>

		<div class="inline-code-wrap">
			<CodeSandbox
				code={comparisonPythonCode}
				title="SENSITIVITY CHECK — ALL ROWS VS. WITHOUT OUTLIERS"
				subtitle="Synced with your interactive lab points above. Run to inspect how trimming affects every metric."
				packages={['numpy', 'pandas']}
				syncBadge={`n=${labPoints.length} LIVE`}
			/>
		</div>
	</section>

	<VisualChallenge slug="descriptive-statistics" />

	<Resources
		references={REFERENCES}
		nextLesson={{
			label: 'Up Next · Act 1 · Step 03',
			title: 'How Charts Lie (and How to Spot It)',
			href: `${base}/articles/how-charts-lie/`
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

	.notation-list {
		margin-top: 0.75rem;
		padding-left: 0;
		list-style: none;
	}

	.notation-list li {
		padding: 0.35rem 0;
	}

	.math-block {
		text-align: center;
		padding: 0.5rem 0;
	}

	/* SCROLLYTELLING */
	#scrolly {
		max-width: 1500px;
		margin: 1.5rem auto 0;
	}

	.scrolly-container {
		display: flex;
		align-items: flex-start;
		text-align: center;
	}

	.steps-container {
		flex: 1 1 42%;
		z-index: 10;
	}

	.charts-container {
		position: sticky;
		top: 10vh;
		width: 52%;
		margin-right: 4%;
		padding-top: 0.5rem;
	}

	.step {
		min-height: 94vh;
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
		width: 84%;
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
		margin: 1.1rem 0 0.85rem;
		padding: 0.9rem;
		background: var(--paper);
		border: 2px solid var(--squidink);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		font-variant-numeric: tabular-nums;
	}

	.step-slider-box label {
		font-size: 15px;
		font-family: var(--font-mono);
		color: var(--squidink);
	}

	.step-live-math {
		margin-top: 0.25rem;
		font-size: 16px;
		color: var(--squidink);
	}

	.step-pull-note {
		font-size: 13.5px;
		font-family: var(--font-mono);
		color: #3f4d5c;
	}

	.step-code-note {
		margin-top: 0.55rem !important;
		font-size: 14.5px;
		color: #3f4d5c;
	}

	.spacer {
		height: 30vh;
	}

	/* INTERACTIVE 2-COLUMN LAB */
	.lab-section {
		padding-top: 0.5rem;
	}

	#lab-container {
		display: grid;
		grid-template-columns: 42% 58%;
		column-gap: 2rem;
		align-items: center;
		margin: 2.5rem auto;
		max-width: 1180px;
		padding: 0 1.5rem;
	}

	#equations-container {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		text-align: center;
	}

	.preset-row,
	.action-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.45rem;
	}

	.toggle-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.65rem 1.05rem;
		font-size: 14px;
		font-family: var(--font-sans);
		font-weight: 500;
		color: var(--squidink);
	}

	.toggle-row label {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		cursor: pointer;
	}

	.live-equations {
		background: var(--white);
		border: 3px solid var(--squidink);
		padding: 1.15rem 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.8rem;
		font-variant-numeric: tabular-nums;
	}

	.eq-row {
		font-size: 15.5px;
		line-height: 1.75;
		color: var(--squidink);
		overflow: visible;
	}

	#lab-chart-col {
		width: 100%;
	}

	/* MLU-EXPLAIN TABS */
	#tab-container {
		width: 95%;
		max-width: 1140px;
		margin: 2.75rem auto 0;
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

	.inline-code-wrap {
		max-width: 840px;
		margin: 2rem auto 0;
		padding: 0 1rem;
	}

	@media screen and (max-width: 950px) {
		#intro-hed {
			font-size: 2.9rem;
		}

		#intro-sub {
			font-size: 1.1rem;
		}

		.scrolly-container {
			flex-direction: column-reverse;
		}

		.charts-container {
			top: 0.75rem;
			width: 95%;
			margin: auto;
			background: rgba(241, 243, 243, 0.94);
			padding: 0.5rem 0;
		}

		.step {
			min-height: 110vh;
		}

		.step-content {
			width: 92%;
			max-width: 680px;
			font-size: 15px;
			background: rgba(241, 243, 243, 0.94);
		}

		#lab-container {
			grid-template-columns: 100%;
			row-gap: 1.75rem;
		}

		.tab-box {
			padding: 0.75rem;
		}

		.mlu-tabs button {
			font-size: 11.5px;
			padding: 0.45rem 0.55rem;
		}
	}
</style>
