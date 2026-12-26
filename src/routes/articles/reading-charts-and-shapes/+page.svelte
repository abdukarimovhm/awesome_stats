<script lang="ts">
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Scrolly from '$lib/components/Scrolly.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import VisualChallenge from '$lib/components/VisualChallenge.svelte';
	import CodeSandbox from '$lib/components/CodeSandbox.svelte';
	import NotebookActions from '$lib/components/NotebookActions.svelte';
	import ChartToolkitStage from '$lib/components/charts/ChartToolkitStage.svelte';
	import { tooltip } from '$lib/actions/tooltip';
	import {
		buildChartsIntroNotebook,
		downloadNotebook,
		downloadTextFile,
		shapeValuesToCsv
	} from '$lib/python/notebook';
	import {
		SHAPE_DATASETS,
		SHAPE_LIST,
		buildChartsIntroPythonCode,
		computeFiveNumberSummary,
		type ChartMode,
		type ShapeDatasetId
	} from '$lib/stats/chartsIntro';

	// =========================================================
	// 1. SCROLLYTELLING STATE
	// =========================================================
	let scrollStep = $state(0);
	let scrollyBins = $state(8);

	const scrollyConfig = $derived.by((): {
		mode: ChartMode;
		shapeId: ShapeDatasetId;
		binCount: number;
		showTrendHint: boolean;
		showDotsOnBox: boolean;
	} => {
		if (scrollStep === 0) {
			return {
				mode: 'dotplot',
				shapeId: 'symmetric',
				binCount: scrollyBins,
				showTrendHint: false,
				showDotsOnBox: true
			};
		}
		if (scrollStep === 1) {
			return {
				mode: 'bar',
				shapeId: 'symmetric',
				binCount: scrollyBins,
				showTrendHint: false,
				showDotsOnBox: true
			};
		}
		if (scrollStep === 2) {
			return {
				mode: 'histogram',
				shapeId: 'bimodal',
				binCount: scrollyBins,
				showTrendHint: false,
				showDotsOnBox: true
			};
		}
		if (scrollStep === 3) {
			return {
				mode: 'boxplot',
				shapeId: 'outlier',
				binCount: scrollyBins,
				showTrendHint: false,
				showDotsOnBox: true
			};
		}
		return {
			mode: 'scatter',
			shapeId: 'symmetric',
			binCount: scrollyBins,
			showTrendHint: true,
			showDotsOnBox: true
		};
	});

	// =========================================================
	// 2. INTERACTIVE CHART & SHAPE EXPLORER LAB STATE
	// =========================================================
	let labMode = $state<ChartMode>('histogram');
	let labShape = $state<ShapeDatasetId>('bimodal');
	let labBins = $state(9);
	let labShowTrend = $state(true);
	let labShowDotsOnBox = $state(true);

	const labDataset = $derived(SHAPE_DATASETS[labShape]);
	const labSummary = $derived(computeFiveNumberSummary(labDataset.values));
	const labPythonCode = $derived(buildChartsIntroPythonCode(labMode, labShape, labBins));

	const CHART_TABS: { id: ChartMode; label: string; question: string }[] = [
		{ id: 'dotplot', label: 'Dot Plot', question: 'See every individual value' },
		{ id: 'bar', label: 'Bar Chart', question: 'Compare categories' },
		{ id: 'histogram', label: 'Histogram', question: 'See the overall shape' },
		{ id: 'boxplot', label: 'Box Plot', question: 'Spot quartiles & outliers' },
		{ id: 'scatter', label: 'Scatterplot', question: 'Compare 2 numbers (x, y)' }
	];

	function handleDownloadCanonicalNotebook() {
		downloadNotebook(
			'03-reading-charts-and-shapes.ipynb',
			buildChartsIntroNotebook({ mode: 'histogram', shapeId: 'bimodal', binCount: 8 })
		);
	}

	function handleDownloadLabNotebook() {
		downloadNotebook(
			`reading-charts-${labMode}-${labShape}.ipynb`,
			buildChartsIntroNotebook({ mode: labMode, shapeId: labShape, binCount: labBins })
		);
	}

	function handleDownloadLabCsv() {
		downloadTextFile(
			`${labDataset.columnName}.csv`,
			shapeValuesToCsv(labDataset.columnName, labDataset.values),
			'text/csv;charset=utf-8'
		);
	}

	const references = [
		{
			label: 'Fundamentals of Data Visualization (Free Online)',
			href: 'https://clauswilke.com/dataviz/',
			detail: 'Claus O. Wilke — choosing honest visual encodings for categories, distributions & pairs'
		},
		{
			label: 'The Cartoon Guide to Statistics',
			href: 'https://en.wikipedia.org/wiki/Larry_Gonick',
			detail: 'Larry Gonick & Woollcott Smith — visual, high-school-friendly statistical intuition'
		},
		{
			label: 'The Art of Statistics: How to Learn from Data',
			href: 'https://www.penguin.co.uk/books/294857/the-art-of-statistics-by-spiegelhalter-david/9780241258767',
			detail: 'David Spiegelhalter — why plotting raw data always comes before formulas'
		}
	];
</script>

<svelte:head>
	<title>Reading Charts &amp; Shapes — Awesome Stats</title>
	<meta
		name="description"
		content="A visual, high-school-friendly introduction to dot plots, bar charts, histograms, box plots, and scatterplots — learn which chart fits your data and how to read shapes before touching formulas."
	/>
</svelte:head>

<div class="article-page charts-page">
	<Logo accentColor="var(--primary)" />

	<header class="article-header">
		<p class="article-kicker">
			ACT 1 &middot; STEP 01 &middot;
			<a href={`${base}/guide/`}>Visual Learning Guide</a>
		</p>
		<h1 id="intro-hed">READING CHARTS &amp; SHAPES</h1>
		<p id="intro-sub">
			Your visual toolkit before any formulas: meet the five essential charts, learn which one fits
			your question, and train your eye to spot clusters, skew, gaps, and outliers.
		</p>

		<NotebookActions
			notebookPath="notebooks/03-reading-charts-and-shapes.ipynb"
			caption="Every visual chart below also works in Python — run it live in your browser or grab the Jupyter notebook."
			onDownloadNotebook={handleDownloadCanonicalNotebook}
		/>
	</header>

	<!-- INTRO PROSE -->
	<section class="intro-prose">
		<p class="body-text">
			Before you ever compute a mean, a standard deviation, or a p-value, there is one golden rule
			every great statistician obeys: <span class="bold">plot the data first.</span> Spreadsheets
			are terrible for human brains &mdash; stare at 30 numbers in a column and your eyes glaze
			over. Turn those exact same 30 numbers into dots or bars, and patterns jump out in half a
			second.
		</p>
		<p class="body-text" style="margin-top: 1.15rem;">
			The secret to reading (and making) charts isn’t memorizing fancy software menus. It comes down
			to asking <span class="bold">one simple question</span>
			<span
				class="info-tooltip"
				title="This chart-selection framework is adapted from Claus Wilke’s Fundamentals of Data Visualization."
				use:tooltip
				>[i]</span
			>: <em>what kind of data am I looking at?</em>
		</p>

		<!-- Crisp 3-row Cheat Sheet Table -->
		<div class="matcher-table-wrap">
			<table class="matcher-table">
				<thead>
					<tr>
						<th>What you have</th>
						<th>Example</th>
						<th>Best charts</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td><strong>Categories</strong> (names + counts)</td>
						<td>Café drink orders, favorite classes, phone brands</td>
						<td><strong>Bar Chart</strong> (always start at 0!)</td>
					</tr>
					<tr>
						<td><strong>One numeric column</strong></td>
						<td>Quiz scores, commute times, weekend earnings</td>
						<td><strong>Dot Plot</strong>, <strong>Histogram</strong>, <strong>Box Plot</strong></td>
					</tr>
					<tr>
						<td><strong>Two numeric columns</strong></td>
						<td>Hours studied vs. exam score, height vs. shoe size</td>
						<td><strong>Scatterplot</strong> (doorway to regression)</td>
					</tr>
				</tbody>
			</table>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- SCROLLYTELLING TOUR OF THE 5 ESSENTIAL CHARTS -->
	<section id="scrolly">
		<div class="scrolly-container">
			<div class="steps-container">
				<Scrolly bind:value={scrollStep}>
					<div class="step" class:active={scrollStep === 0} data-step="0">
						<div class="step-content">
							<p class="step-kicker">CHART 1 OF 5 &middot; ONE NUMBER</p>
							<h3>Start Honest: The Dot Plot</h3>
							<p>
								When you have a small list of numbers (like 28 quiz scores), the most honest chart
								in the world is a <strong>dot plot</strong>. Every single student is literally one
								dot stacked along a number line.
							</p>
							<p>
								Nothing is averaged away or hidden. In two seconds you see the main pile around
								<code>75–85</code>, the middle value (median), and how spread out the class is.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 1} data-step="1">
						<div class="step-content">
							<p class="step-kicker">CHART 2 OF 5 &middot; CATEGORIES</p>
							<h3>Comparing Groups: The Bar Chart</h3>
							<p>
								What if the x-axis isn’t a continuous number line, but separate labels like
								<strong>Iced Latte</strong>, <strong>Cold Brew</strong>, and <strong>Matcha</strong>?
								That’s a job for a <strong>bar chart</strong>.
							</p>
							<p>
								Notice the gaps between bars (categories aren’t connected) and the blue line at the
								bottom: <strong>an honest bar chart always starts at 0</strong> so bar height matches
								the true ratio. Remember this rule for Step 03 (<em>How Charts Lie</em>)!
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 2} data-step="2">
						<div class="step-content">
							<p class="step-kicker">CHART 3 OF 5 &middot; OVERALL SHAPE</p>
							<h3>Seeing the Shape: The Histogram</h3>
							<p>
								With hundreds of numbers, stacking dots gets crowded. A <strong>histogram</strong>
								groups nearby numbers into touching equal-width buckets (<strong>bins</strong>) and
								counts how many land in each bucket.
							</p>
							<p>
								Look at these morning school commutes: instantly you spot
								<strong>two separate peaks (bimodal)</strong> &mdash; walkers (~10 min) and bus
								riders (~34 min) with an empty gap between them! Try dragging the bin slider below:
							</p>
							<div class="inline-slider-box">
								<label for="scrolly-bins">
									Number of bins: <strong>{scrollyBins}</strong>
								</label>
								<input
									id="scrolly-bins"
									type="range"
									min="4"
									max="16"
									step="1"
									bind:value={scrollyBins}
									class="slider"
								/>
							</div>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 3} data-step="3">
						<div class="step-content">
							<p class="step-kicker">CHART 4 OF 5 &middot; COMPACT SUMMARY</p>
							<h3>The 5-Number X-Ray: The Box Plot</h3>
							<p>
								A <strong>box plot</strong> looks mysterious in textbooks until you see it stacked
								directly underneath the raw dots.
							</p>
							<p>
								The purple box simply wraps the <strong>middle 50%</strong> of the data (from the
								25th percentile <code>Q1</code> to the 75th percentile <code>Q3</code>), the thick
								blue bar marks the <strong>median</strong>, whiskers stretch to typical high/low
								values, and anything past <code>1.5&times;IQR</code> pops out in red as an
								<strong>outlier</strong>.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 4} data-step="4">
						<div class="step-content">
							<p class="step-kicker">CHART 5 OF 5 &middot; TWO NUMBERS</p>
							<h3>Connecting Two Variables: The Scatterplot</h3>
							<p>
								Now give each student <em>two</em> numbers: <strong>hours studied (x)</strong> and
								<strong>exam score (y)</strong>. A <strong>scatterplot</strong> places every
								student at their <code>(x, y)</code> coordinate.
							</p>
							<p>
								You immediately see three things at once: <strong>direction</strong> (upward),
								<strong>strength</strong> (how tightly dots hug the diagonal), and
								<strong>exceptions</strong> (hover the red dot: 7.8 hours studied, but an
								all-nighter tanked the score!). This exact plot is where
								<strong>Linear Regression</strong> begins.
							</p>
						</div>
					</div>

					<div class="spacer"></div>
				</Scrolly>
			</div>

			<div class="charts-container">
				<ChartToolkitStage
					mode={scrollyConfig.mode}
					shapeId={scrollyConfig.shapeId}
					binCount={scrollyConfig.binCount}
					showTrendHint={scrollyConfig.showTrendHint}
					showDotsOnBox={scrollyConfig.showDotsOnBox}
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- INTERACTIVE CHART & SHAPE EXPLORER LAB -->
	<section class="lab-section">
		<h2 class="body-header">Interactive Chart &amp; Shape Playground</h2>
		<p class="body-text">
			Switch between all five charts below, test four classic real-world data shapes, and drag the
			histogram bin slider to see how your choice of chart reveals &mdash; or hides &mdash; the
			story in the data.
		</p>

		<div class="lab-shell">
			<!-- Chart Type Tabs -->
			<div class="lab-tabs" role="tablist" aria-label="Choose chart type">
				{#each CHART_TABS as tab}
					<button
						type="button"
						role="tab"
						aria-selected={labMode === tab.id}
						class="lab-tab"
						class:lab-tab--active={labMode === tab.id}
						onclick={() => (labMode = tab.id)}
					>
						<span class="tab-name">{tab.label}</span>
						<span class="tab-q">{tab.question}</span>
					</button>
				{/each}
			</div>

			<div class="lab-grid">
				<!-- Left Controls Column -->
				<div class="lab-controls">
					{#if labMode === 'dotplot' || labMode === 'histogram' || labMode === 'boxplot'}
						<div class="control-group">
							<p class="control-label">1. Pick a Distribution Shape</p>
							<div class="shape-buttons">
								{#each SHAPE_LIST as ds}
									<button
										type="button"
										class="mlu-btn-secondary"
										class:active={labShape === ds.id}
										onclick={() => (labShape = ds.id)}
									>
										{ds.shortLabel}
									</button>
								{/each}
							</div>
							<p class="control-hint">{labDataset.takeaway}</p>
						</div>

						{#if labMode === 'histogram'}
							<div class="control-group">
								<label class="control-label" for="lab-bins">
									2. Histogram Bins: <strong>{labBins}</strong>
								</label>
								<input
									id="lab-bins"
									type="range"
									min="4"
									max="16"
									step="1"
									bind:value={labBins}
									class="slider"
								/>
								<p class="control-hint">
									Try dragging down to 4 bins on <em>Bimodal</em> &mdash; notice how too few bins
									erase the gap between walkers and bus riders!
								</p>
							</div>
						{/if}

						{#if labMode === 'boxplot'}
							<div class="control-group">
								<label class="checkbox-row">
									<input type="checkbox" bind:checked={labShowDotsOnBox} />
									<span>Show raw individual dots above the box plot</span>
								</label>
								<p class="control-hint">
									Notice on <em>Bimodal</em>: a box plot alone hides two separate clusters! That’s
									why pairing dots + box plot is so revealing.
								</p>
							</div>
						{/if}

						<!-- Live 5-Number Summary Box -->
						<div class="summary-box">
							<p class="summary-title">LIVE 5-NUMBER SUMMARY ({labDataset.unit})</p>
							<div class="summary-nums">
								<div><span>Min</span><strong>{labSummary.min.toFixed(1)}</strong></div>
								<div><span>Q1</span><strong>{labSummary.q1.toFixed(1)}</strong></div>
								<div><span>Median</span><strong>{labSummary.median.toFixed(1)}</strong></div>
								<div><span>Q3</span><strong>{labSummary.q3.toFixed(1)}</strong></div>
								<div><span>Max</span><strong>{labSummary.max.toFixed(1)}</strong></div>
								<div><span>Mean</span><strong>{labSummary.mean.toFixed(1)}</strong></div>
							</div>
						</div>
					{:else if labMode === 'bar'}
						<div class="control-group">
							<p class="control-label">Why a Bar Chart Works Here</p>
							<p class="control-hint">
								Drink names (<em>Iced Latte</em>, <em>Matcha</em>, <em>Chai Tea</em>) are
								<strong>categories</strong>, not points on a number line. You can reorder the bars
								from tallest to shortest without changing the data &mdash; something you can
								<em>never</em> do on a histogram!
							</p>
						</div>
					{:else if labMode === 'scatter'}
						<div class="control-group">
							<label class="checkbox-row">
								<input type="checkbox" bind:checked={labShowTrend} />
								<span>Show gentle trend line (foreshadowing y = mx + b)</span>
							</label>
							<p class="control-hint">
								Hover any dot on the chart to read both coordinates <code>(hours, score)</code>.
								Notice how a single unusual student (the red all-nighter outlier) stands out
								immediately in 2D even though neither their hours nor their score alone looks
								extreme!
							</p>
						</div>
					{/if}
				</div>

				<!-- Right Visualization Column -->
				<div class="lab-stage">
					<ChartToolkitStage
						mode={labMode}
						shapeId={labShape}
						binCount={labBins}
						showTrendHint={labShowTrend}
						showDotsOnBox={labShowDotsOnBox}
					/>
				</div>
			</div>
		</div>

		<!-- Synced Python + pandas Sandbox -->
		<div class="sandbox-wrap">
			<CodeSandbox
				code={labPythonCode}
				title={`PYTHON + PANDAS · ${labMode.toUpperCase()} AUDIT`}
				subtitle="Synced live to your active chart and bin controls — click Run in Browser to reproduce these exact summaries."
				packages={['numpy', 'pandas']}
			/>
		</div>

		<NotebookActions
			variant="lab"
			notebookPath="notebooks/03-reading-charts-and-shapes.ipynb"
			downloadLabel="↓ Download Current View (.ipynb)"
			csvLabel="↓ Export Active Shape CSV"
			caption="Take this dataset offline into JupyterLab, VS Code, or Google Colab."
			onDownloadNotebook={handleDownloadLabNotebook}
			onDownloadCsv={labMode === 'bar' || labMode === 'scatter' ? undefined : handleDownloadLabCsv}
		/>
	</section>

	<VisualChallenge slug="reading-charts-and-shapes" />

	<Resources
		{references}
		nextLesson={{
			label: 'Up Next · Act 1 · Step 02',
			title: 'Descriptive Statistics: Center, Spread & Shape',
			href: `${base}/articles/descriptive-statistics/`
		}}
	/>
</div>

<style>
	.charts-page {
		--primary: var(--smile);
	}

	.article-header {
		max-width: 720px;
		margin: 1.5rem auto 2.5rem;
		padding: 0 1.25rem;
		text-align: center;
	}

	.article-kicker {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 1.2px;
		color: #465464;
		margin: 0 0 0.75rem;
	}

	.article-kicker a {
		color: var(--squidink);
		text-decoration: underline;
		text-decoration-color: var(--primary);
	}

	#intro-hed {
		font-family: var(--font-heavy);
		font-size: 4.1rem;
		line-height: 1.04;
		letter-spacing: 1.4px;
		color: var(--squidink);
		margin: 0;
		text-transform: uppercase;
	}

	#intro-sub {
		font-size: 1.25rem;
		line-height: 1.55;
		color: #465464;
		margin: 1.25rem auto 0;
		max-width: 620px;
	}

	.intro-prose {
		padding: 0 1.25rem;
	}

	.matcher-table-wrap {
		max-width: var(--max-width);
		margin: 1.75rem auto 0;
		overflow-x: auto;
	}

	.matcher-table {
		width: 100%;
		border-collapse: collapse;
		background: var(--white);
		border: 3px solid var(--squidink);
		font-size: 15.5px;
	}

	.matcher-table th {
		background: var(--squidink);
		color: var(--white);
		font-family: var(--font-mono);
		font-size: 13px;
		text-transform: uppercase;
		letter-spacing: 0.7px;
		text-align: left;
		padding: 10px 12px;
	}

	.matcher-table td {
		padding: 10px 12px;
		border-top: 1.5px solid #cbd2d4;
		line-height: 1.45;
		vertical-align: top;
	}

	/* Scrollytelling layout (SKILL.md Section 5) */
	#scrolly {
		max-width: 1440px;
		margin: 0 auto;
		padding: 0 1.5rem;
	}

	.scrolly-container {
		display: flex;
		align-items: flex-start;
		gap: 2.5rem;
	}

	.steps-container {
		flex: 1 1 40%;
		z-index: 10;
	}

	.charts-container {
		position: sticky;
		top: 12vh;
		width: 55%;
		flex: 1 1 55%;
	}

	.step {
		min-height: 92vh;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.step-content {
		background: var(--bg);
		border: 4px solid var(--squidink);
		padding: 1.25rem 1.4rem;
		max-width: 500px;
		width: 100%;
		font-size: 17px;
		line-height: 1.6;
		opacity: 0.45;
		transition: opacity 200ms ease;
	}

	.step.active .step-content {
		opacity: 1;
	}

	.step-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.8px;
		color: #b45309;
		margin: 0 0 0.35rem;
	}

	.step-content h3 {
		font-family: var(--font-heavy);
		font-size: 22px;
		margin: 0 0 0.65rem;
		color: var(--squidink);
	}

	.step-content p {
		margin: 0 0 0.75rem;
	}

	.step-content p:last-child {
		margin-bottom: 0;
	}

	.inline-slider-box {
		margin-top: 0.85rem;
		padding: 0.75rem 0.9rem;
		background: var(--white);
		border: 2px solid var(--squidink);
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-family: var(--font-mono);
		font-size: 14px;
		font-variant-numeric: tabular-nums;
	}

	.spacer {
		height: 30vh;
	}

	/* Interactive Lab */
	.lab-section {
		padding: 0 1.25rem;
	}

	.lab-shell {
		max-width: 1140px;
		margin: 2rem auto 0;
	}

	.lab-tabs {
		display: grid;
		grid-template-columns: repeat(5, 1fr);
		gap: 0.45rem;
		border-bottom: 3px solid var(--squidink);
		padding-bottom: 0.65rem;
		margin-bottom: 1.5rem;
	}

	.lab-tab {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.15rem;
		padding: 0.65rem 0.8rem;
		border: 2px solid var(--squidink);
		background: var(--white);
		color: var(--squidink);
		cursor: pointer;
		text-align: left;
		border-radius: 0;
	}

	.lab-tab:hover {
		background: rgba(255, 153, 0, 0.15);
	}

	.lab-tab--active {
		background: var(--squidink);
		color: var(--white);
	}

	.lab-tab--active:hover {
		background: var(--squidink);
	}

	.tab-name {
		font-family: var(--font-heavy);
		font-size: 15px;
	}

	.tab-q {
		font-family: var(--font-mono);
		font-size: 11.5px;
		opacity: 0.78;
	}

	.lab-grid {
		display: grid;
		grid-template-columns: 36% 62%;
		gap: 2%;
		align-items: start;
	}

	.lab-controls {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
	}

	.control-group {
		background: var(--white);
		border: 2px solid var(--squidink);
		padding: 1rem 1.1rem;
	}

	.control-label {
		display: block;
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.6px;
		margin: 0 0 0.65rem;
		color: var(--squidink);
	}

	.shape-buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin-bottom: 0.65rem;
	}

	.control-hint {
		font-size: 14.5px;
		line-height: 1.5;
		color: #465464;
		margin: 0.45rem 0 0;
	}

	.checkbox-row {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		font-family: var(--font-sans);
		font-size: 15px;
		font-weight: 600;
		cursor: pointer;
	}

	.summary-box {
		background: var(--white);
		border: 3px solid var(--squidink);
		padding: 0.9rem 1rem;
	}

	.summary-title {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.8px;
		color: #465464;
		margin: 0 0 0.65rem;
	}

	.summary-nums {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0.65rem;
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
	}

	.summary-nums div {
		display: flex;
		flex-direction: column;
		padding: 0.4rem 0.5rem;
		background: var(--paper);
		border: 1px solid #cbd2d4;
	}

	.summary-nums span {
		font-size: 11px;
		text-transform: uppercase;
		color: #5b6a7a;
	}

	.summary-nums strong {
		font-size: 16px;
		color: var(--squidink);
	}

	.sandbox-wrap {
		max-width: 960px;
		margin: 2.25rem auto 0;
	}

	@media screen and (max-width: 950px) {
		#intro-hed {
			font-size: 2.75rem;
		}

		.scrolly-container {
			flex-direction: column-reverse;
			gap: 1rem;
		}

		.charts-container {
			width: 100%;
			top: 1rem;
			background: var(--bg);
			padding: 0.5rem 0;
			z-index: 5;
		}

		.step {
			min-height: 75vh;
		}

		.step-content {
			background: rgba(241, 243, 243, 0.95);
		}

		.lab-tabs {
			grid-template-columns: repeat(2, 1fr);
		}

		.lab-grid {
			grid-template-columns: 100%;
			gap: 1.5rem;
		}
	}
</style>
