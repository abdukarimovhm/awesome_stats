<script lang="ts">
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Scrolly from '$lib/components/Scrolly.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import VisualChallenge from '$lib/components/VisualChallenge.svelte';
	import CodeSandbox from '$lib/components/CodeSandbox.svelte';
	import NotebookActions from '$lib/components/NotebookActions.svelte';
	import ChartCrimeStage from '$lib/components/chart-lies/ChartCrimeStage.svelte';
	import katexify from '$lib/math/katexify';
	import { tooltip } from '$lib/actions/tooltip';
	import {
		buildChartLiesNotebook,
		chartLiesDatasetCsv,
		downloadNotebook,
		downloadTextFile
	} from '$lib/python/notebook';
	import {
		buildChartLiesPythonCode,
		computeBubbleMetrics,
		computeCherryPickMetrics,
		computeTruncatedMetrics,
		type CrimeMode
	} from '$lib/stats/chartLies';

	// =========================================================
	// 1. SCROLLYTELLING STATE
	// =========================================================
	let scrollStep = $state(0);
	let scrollyYMin = $state(93);
	let scrollyScaleBy = $state<'area' | 'radius'>('radius');
	let scrollyRightStretch = $state(1.45);
	let scrollyStartMonth = $state(17);
	let scrollyEndMonth = $state(26);
	let scrollyBins = $state(3);

	const scrollyMode = $derived.by((): CrimeMode => {
		if (scrollStep === 0) return 'truncated-axis';
		if (scrollStep === 1) return 'area-radius';
		if (scrollStep === 2) return 'dual-axis';
		if (scrollStep === 3) return 'cherry-pick';
		return 'binning';
	});

	// =========================================================
	// 2. INTERACTIVE "CHART CRIME SIMULATOR" LAB STATE
	// =========================================================
	let labMode = $state<CrimeMode>('truncated-axis');
	let labYMin = $state(92);
	let labBubbleRatio = $state(2.0);
	let labBubbleScaleBy = $state<'area' | 'radius'>('radius');
	let labRightStretch = $state(1.5);
	let labRightShift = $state(18);
	let labStartMonth = $state(17);
	let labEndMonth = $state(26);
	let labBins = $state(3);

	const labTrunc = $derived(computeTruncatedMetrics(labYMin));
	const labBubble = $derived(computeBubbleMetrics(labBubbleRatio, labBubbleScaleBy));
	const labCherry = $derived(computeCherryPickMetrics(labStartMonth, labEndMonth));

	const labPythonCode = $derived(
		buildChartLiesPythonCode({
			mode: labMode,
			yMin: labYMin,
			bubbleRatio: labBubbleRatio,
			bubbleScaleBy: labBubbleScaleBy,
			rightStretch: labRightStretch,
			rightShift: labRightShift,
			startMonth: labStartMonth,
			endMonth: labEndMonth,
			binCount: labBins
		})
	);

	const CRIME_TABS: { id: CrimeMode; label: string; tag: string }[] = [
		{ id: 'truncated-axis', label: '1. Truncated Axis', tag: 'Huff · Tufte' },
		{ id: 'area-radius', label: '2. Area vs. Radius', tag: 'Huff · Cairo' },
		{ id: 'dual-axis', label: '3. Dual Axes', tag: 'Cairo · Bergstrom' },
		{ id: 'cherry-pick', label: '4. Cherry-Picking', tag: 'Cairo · Wheelan' },
		{ id: 'binning', label: '5. Binning Illusion', tag: 'Wilke · Tufte' }
	];

	const lieFactorGeneralTex = $derived(
		katexify(
			'\\text{Lie Factor} = \\frac{\\text{Size of Effect Shown in Graphic}}{\\text{Size of Effect in Data}}',
			true
		)
	);

	const liveFormulaTex = $derived.by(() => {
		if (labMode === 'truncated-axis') {
			return katexify(
				`\\text{Lie Factor} = \\frac{+${labTrunc.visualPctChange.toFixed(1)}\\%}{+${labTrunc.dataPctChange.toFixed(2)}\\%} = ${labTrunc.lieFactor.toFixed(2)}\\times`,
				true
			);
		}
		if (labMode === 'area-radius') {
			return katexify(
				`\\text{Visual Area} = ${labBubbleScaleBy === 'radius' ? `${labBubble.ratio.toFixed(1)}^2` : `${labBubble.ratio.toFixed(1)}`} = ${labBubble.visualAreaRatio.toFixed(2)}\\times \\quad (\\text{Lie Factor} = ${labBubble.lieFactor.toFixed(2)}\\times)`,
				true
			);
		}
		return '';
	});

	function setCrashStory() {
		labStartMonth = 9;
		labEndMonth = 17;
	}
	function setBoomStory() {
		labStartMonth = 17;
		labEndMonth = 26;
	}
	function setFullTimeline() {
		labStartMonth = 1;
		labEndMonth = 36;
	}

	function handleDownloadCanonicalNotebook() {
		downloadNotebook(
			'04-how-charts-lie.ipynb',
			buildChartLiesNotebook({
				mode: 'truncated-axis',
				yMin: 92,
				bubbleRatio: 2.0,
				bubbleScaleBy: 'radius',
				rightStretch: 1.5,
				rightShift: 18,
				startMonth: 17,
				endMonth: 26,
				binCount: 3
			})
		);
	}

	function handleDownloadLabNotebook() {
		downloadNotebook(
			`how-charts-lie-${labMode}.ipynb`,
			buildChartLiesNotebook({
				mode: labMode,
				yMin: labYMin,
				bubbleRatio: labBubbleRatio,
				bubbleScaleBy: labBubbleScaleBy,
				rightStretch: labRightStretch,
				rightShift: labRightShift,
				startMonth: labStartMonth,
				endMonth: labEndMonth,
				binCount: labBins
			})
		);
	}

	function handleDownloadLabCsv() {
		const { filename, csv } = chartLiesDatasetCsv(labMode);
		downloadTextFile(filename, csv, 'text/csv;charset=utf-8');
	}

	const references = [
		{
			label: 'How to Lie with Statistics',
			href: 'https://en.wikipedia.org/wiki/How_to_Lie_with_Statistics',
			detail: 'Darrell Huff (1954) — the timeless illustrated classic on gee-whiz graphs and biased framing'
		},
		{
			label: 'How Charts Lie: Getting Smarter about Visual Information',
			href: 'http://www.thefunctionalart.com/p/about-book.html',
			detail: 'Alberto Cairo (2019) — modern visual self-defense against misleading news & business graphics'
		},
		{
			label: 'The Visual Display of Quantitative Information',
			href: 'https://www.edwardtufte.com/book/the-visual-display-of-quantitative-information/',
			detail: 'Edward R. Tufte (1983) — source of the Lie Factor and principles of graphical integrity'
		},
		{
			label: 'Calling Bullshit: The Art of Skepticism in a Data-Driven World',
			href: 'https://www.callingbullshit.org/',
			detail: 'Carl T. Bergstrom & Jevin D. West (2020) — spotting deceptive framing and spurious links'
		}
	];
</script>

<svelte:head>
	<title>How Charts Lie (and How to Spot It) — Awesome Stats</title>
	<meta
		name="description"
		content="Play the deceiver and learn visual self-defense: crop y-axes, stretch dual axes, scale bubbles by radius, cherry-pick timelines, and audit Tufte's Lie Factor in Python."
	/>
</svelte:head>

<div class="article-page lies-page">
	<Logo accentColor="var(--primary)" />

	<header class="article-header">
		<p class="article-kicker">
			ACT 1 &middot; STEP 03 &middot;
			<a href={`${base}/articles/reading-charts-and-shapes/`}>&larr; Step 01: Reading Charts</a>
			&middot;
			<a href={`${base}/articles/descriptive-statistics/`}>Step 02: Descriptive Stats</a>
		</p>
		<h1 id="intro-hed">HOW CHARTS LIE</h1>
		<p id="intro-sub">
			The fastest way to spot a misleading graph in the wild is to build one yourself. Play the
			deceiver across five classic visual tricks &mdash; then fix each chart and audit it in Python.
		</p>

		<NotebookActions
			notebookPath="notebooks/04-how-charts-lie.ipynb"
			caption="Audit every trick below programmatically with pandas — run live in your browser or download the Jupyter notebook."
			onDownloadNotebook={handleDownloadCanonicalNotebook}
		/>
	</header>

	<!-- INTRO PROSE -->
	<section class="intro-prose">
		<p class="body-text">
			In Steps 01 and 02 we learned how honest charts work. Now comes your superpower:
			<span class="bold">statistical self-defense.</span> Most misleading graphics in headlines,
			social media, and pitch decks don’t actually fake the raw numbers &mdash; they show
			<em>technically true numbers</em> inside a distorted frame that tricks your visual system in
			under a second.
		</p>
		<p class="body-text" style="margin-top: 1.15rem;">
			Graphic-design pioneer Edward Tufte gave us a crisp yardstick to catch exaggeration cold
			<span
				class="info-tooltip"
				title="From Edward Tufte’s The Visual Display of Quantitative Information (1983). A Lie Factor between 0.95 and 1.05 is honest; anything larger exaggerates the effect."
				use:tooltip
				>[i]</span
			>
			called the <span class="bold">Lie Factor</span>:
		</p>

		<div class="formula-box">
			{@html lieFactorGeneralTex}
		</div>

		<p class="body-text">
			When a chart is honest, the visual change matches the data change and
			<code>Lie Factor = 1.0&times;</code>. Scroll down to watch five everyday tricks send that
			number through the roof.
		</p>
	</section>

	<hr class="mlu-divider" />

	<!-- SCROLLYTELLING TOUR OF THE 5 CHART CRIMES -->
	<section id="scrolly">
		<div class="scrolly-container">
			<div class="steps-container">
				<Scrolly bind:value={scrollStep}>
					<div class="step" class:active={scrollStep === 0} data-step="0">
						<div class="step-content">
							<p class="step-kicker">TRICK 1 OF 5 &middot; HUFF’S “GEE-WHIZ” GRAPH</p>
							<h3>Chop Off the Bottom of the Y-Axis</h3>
							<p>
								Customer retention ticked up gently from <strong>94.8%</strong> in Q1 to
								<strong>97.2%</strong> in Q4 &mdash; a modest <code>+2.5%</code> real gain.
							</p>
							<p>
								Because bars encode numbers by <em>height from the baseline</em>, cropping the
								bottom of the axis turns a tiny nudge into a dramatic cliff! Drag the baseline slider
								down to <code>0%</code> to restore honesty:
							</p>
							<div class="inline-slider-box">
								<label for="scrolly-ymin">
									Y-Axis Starts At: <strong>{scrollyYMin}%</strong>
								</label>
								<input
									id="scrolly-ymin"
									type="range"
									min="0"
									max="94"
									step="1"
									bind:value={scrollyYMin}
									class="slider"
								/>
							</div>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 1} data-step="1">
						<div class="step-content">
							<p class="step-kicker">TRICK 2 OF 5 &middot; SQUARED GEOMETRY</p>
							<h3>Scale Bubbles by Radius Instead of Area</h3>
							<p>
								Store B makes <strong>2&times;</strong> as much revenue as Store A ($20M vs. $10M).
								If you carelessly double the circle’s <em>radius</em>, its area multiplies by
								<code>2&sup2; = 4&times;</code>!
							</p>
							<p>
								Human eyes judge circles and icons by <strong>area</strong>, not width. Toggle
								between the radius trap and honest area scaling (<code>r &prop; &radic;value</code>):
							</p>
							<div class="inline-toggle-row">
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={scrollyScaleBy === 'radius'}
									onclick={() => (scrollyScaleBy = 'radius')}
								>
									Lie: Scale Radius (4&times; area)
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={scrollyScaleBy === 'area'}
									onclick={() => (scrollyScaleBy = 'area')}
								>
									Honest: Scale Area (2&times;)
								</button>
							</div>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 2} data-step="2">
						<div class="step-content">
							<p class="step-kicker">TRICK 3 OF 5 &middot; FAKE CORRELATION</p>
							<h3>Two Independent Y-Axes on One Chart</h3>
							<p>
								Want to "prove" that Arcade Token Sales drive School Library Book Checkouts? Put
								them on <strong>two separate y-axes</strong> and stretch or shift the right axis
								until the lines look tangled together!
							</p>
							<p>
								Watch the top banner while dragging: no matter how close you push the lines visually,
								the true correlation stays stuck at a weak <code>r = 0.14</code>.
							</p>
							<div class="inline-slider-box">
								<label for="scrolly-stretch">
									Right-Axis Stretch: <strong>{scrollyRightStretch.toFixed(2)}&times;</strong>
								</label>
								<input
									id="scrolly-stretch"
									type="range"
									min="0.5"
									max="2.2"
									step="0.05"
									bind:value={scrollyRightStretch}
									class="slider"
								/>
							</div>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 3} data-step="3">
						<div class="step-content">
							<p class="step-kicker">TRICK 4 OF 5 &middot; ZOOMING IN TO SPIN A STORY</p>
							<h3>Cherry-Pick the Start &amp; End Dates</h3>
							<p>
								Over 36 full months, this metric barely moved (<code>+2.0%</code> overall). Yet by
								picking just the right start and end month, two rival headlines can use the
								<strong>exact same data</strong> to declare either a crash or a boom!
							</p>
							<div class="inline-toggle-row">
								<button
									type="button"
									class="mlu-btn-secondary"
									onclick={() => {
										scrollyStartMonth = 9;
										scrollyEndMonth = 17;
									}}
								>
									Spin Crash (-26%)
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									onclick={() => {
										scrollyStartMonth = 17;
										scrollyEndMonth = 26;
									}}
								>
									Spin Boom (+42%)
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									onclick={() => {
										scrollyStartMonth = 1;
										scrollyEndMonth = 36;
									}}
								>
									Zoom Out (Honest)
								</button>
							</div>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 4} data-step="4">
						<div class="step-content">
							<p class="step-kicker">TRICK 5 OF 5 &middot; HIDING SHAPE WITH BINS</p>
							<h3>Erase a Gap with Bad Histogram Bins</h3>
							<p>
								Even an honest zero-baseline histogram can mislead if someone picks lazy bins. Look
								at the blue rug ticks along the x-axis: there is a wide empty gap between
								<code>39</code> and <code>54</code> (two totally separate groups!).
							</p>
							<p>
								At <code>3 bins</code>, that valley vanishes completely. Slide up to
								<code>8–10 bins</code> to reveal the truth:
							</p>
							<div class="inline-slider-box">
								<label for="scrolly-crime-bins">
									Histogram Bins: <strong>{scrollyBins}</strong>
								</label>
								<input
									id="scrolly-crime-bins"
									type="range"
									min="3"
									max="18"
									step="1"
									bind:value={scrollyBins}
									class="slider"
								/>
							</div>
						</div>
					</div>

					<div class="spacer"></div>
				</Scrolly>
			</div>

			<div class="charts-container">
				<ChartCrimeStage
					mode={scrollyMode}
					yMin={scrollyYMin}
					bubbleRatio={2.0}
					bubbleScaleBy={scrollyScaleBy}
					rightStretch={scrollyRightStretch}
					rightShift={12}
					startMonth={scrollyStartMonth}
					endMonth={scrollyEndMonth}
					binCount={scrollyBins}
				/>
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- INTERACTIVE CHART CRIME SIMULATOR LAB -->
	<section class="lab-section">
		<h2 class="body-header">The Chart Crime Simulator</h2>
		<p class="body-text">
			Pick any of the five tricks below, crank the distortion controls to see how misleading charts
			are engineered, then hit the honest preset to fix them. The Python audit block underneath
			updates live with your exact parameters.
		</p>

		<div class="lab-shell">
			<div class="lab-tabs" role="tablist" aria-label="Choose chart distortion trick">
				{#each CRIME_TABS as tab}
					<button
						type="button"
						role="tab"
						aria-selected={labMode === tab.id}
						class="lab-tab"
						class:lab-tab--active={labMode === tab.id}
						onclick={() => (labMode = tab.id)}
					>
						<span class="tab-name">{tab.label}</span>
						<span class="tab-q">{tab.tag}</span>
					</button>
				{/each}
			</div>

			<div class="lab-grid">
				<!-- Left Controls -->
				<div class="lab-controls">
					{#if labMode === 'truncated-axis'}
						<div class="control-group">
							<label class="control-label" for="lab-ymin">
								Y-Axis Baseline: <strong>{labYMin}%</strong>
							</label>
							<input
								id="lab-ymin"
								type="range"
								min="0"
								max="94"
								step="1"
								bind:value={labYMin}
								class="slider"
							/>
							<div class="preset-row">
								<button type="button" class="mlu-btn" onclick={() => (labYMin = 93)}>
									Max Distortion (93%)
								</button>
								<button type="button" class="mlu-btn-secondary" onclick={() => (labYMin = 0)}>
									Fix: Start at 0%
								</button>
							</div>
							<p class="control-hint">
								<strong>Rule:</strong> Bar charts encode value by <em>bar length from zero</em>.
								(Line charts can sometimes zoom in if clearly labeled, because lines encode
								position, not bar length.)
							</p>
						</div>

						<div class="live-katex-panel">
							<p class="control-label">Live Tufte Lie Factor</p>
							{@html liveFormulaTex}
						</div>
					{:else if labMode === 'area-radius'}
						<div class="control-group">
							<label class="control-label" for="lab-ratio">
								True Revenue Ratio (B / A): <strong>{labBubbleRatio.toFixed(1)}&times;</strong>
							</label>
							<input
								id="lab-ratio"
								type="range"
								min="1.4"
								max="3.5"
								step="0.1"
								bind:value={labBubbleRatio}
								class="slider"
							/>
							<div class="preset-row">
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={labBubbleScaleBy === 'radius'}
									onclick={() => (labBubbleScaleBy = 'radius')}
								>
									Lie: Scale Radius
								</button>
								<button
									type="button"
									class="mlu-btn-secondary"
									class:active={labBubbleScaleBy === 'area'}
									onclick={() => (labBubbleScaleBy = 'area')}
								>
									Fix: Scale Area (&radic;x)
								</button>
							</div>
						</div>

						<div class="live-katex-panel">
							<p class="control-label">Area Illusion Math</p>
							{@html liveFormulaTex}
						</div>
					{:else if labMode === 'dual-axis'}
						<div class="control-group">
							<label class="control-label" for="lab-stretch">
								Right-Axis Stretch: <strong>{labRightStretch.toFixed(2)}&times;</strong>
							</label>
							<input
								id="lab-stretch"
								type="range"
								min="0.5"
								max="2.2"
								step="0.05"
								bind:value={labRightStretch}
								class="slider"
							/>

							<label class="control-label" for="lab-shift" style="margin-top: 1rem;">
								Right-Axis Vertical Shift: <strong>{labRightShift > 0 ? `+${labRightShift}` : labRightShift}</strong>
							</label>
							<input
								id="lab-shift"
								type="range"
								min="-40"
								max="40"
								step="2"
								bind:value={labRightShift}
								class="slider"
							/>

							<div class="preset-row">
								<button
									type="button"
									class="mlu-btn-secondary"
									onclick={() => {
										labRightStretch = 1.0;
										labRightShift = 0;
									}}
								>
									Reset Right Axis
								</button>
							</div>
							<p class="control-hint">
								<strong>Fix:</strong> Never trust two lines crossing on dual y-axes. Plot them as a
								<strong>scatterplot</strong> (Step 01!) or two stacked small-multiple panels
								instead.
							</p>
						</div>
					{:else if labMode === 'cherry-pick'}
						<div class="control-group">
							<label class="control-label" for="lab-start">
								Start Month: <strong>M{labStartMonth}</strong>
							</label>
							<input
								id="lab-start"
								type="range"
								min="1"
								max={Math.max(1, labEndMonth - 3)}
								step="1"
								bind:value={labStartMonth}
								class="slider"
							/>

							<label class="control-label" for="lab-end" style="margin-top: 1rem;">
								End Month: <strong>M{labEndMonth}</strong>
							</label>
							<input
								id="lab-end"
								type="range"
								min={Math.min(36, labStartMonth + 3)}
								max="36"
								step="1"
								bind:value={labEndMonth}
								class="slider"
							/>

							<div class="preset-row">
								<button type="button" class="mlu-btn" onclick={setCrashStory}>
									Crash Story
								</button>
								<button type="button" class="mlu-btn-secondary" onclick={setBoomStory}>
									Boom Story
								</button>
								<button type="button" class="mlu-btn-secondary" onclick={setFullTimeline}>
									Honest Full 36m
								</button>
							</div>
							<p class="control-hint">
								Window change: <strong>{labCherry.windowPctChange >= 0 ? '+' : ''}{labCherry.windowPctChange.toFixed(1)}%</strong>
								vs. full 36-month reality: <strong>+{labCherry.fullPctChange.toFixed(1)}%</strong>.
							</p>
						</div>
					{:else}
						<div class="control-group">
							<label class="control-label" for="lab-crime-bins">
								Histogram Bins: <strong>{labBins}</strong>
							</label>
							<input
								id="lab-crime-bins"
								type="range"
								min="3"
								max="18"
								step="1"
								bind:value={labBins}
								class="slider"
							/>
							<div class="preset-row">
								<button type="button" class="mlu-btn" onclick={() => (labBins = 3)}>
									Hide Gap (3 bins)
								</button>
								<button type="button" class="mlu-btn-secondary" onclick={() => (labBins = 9)}>
									Clear Shape (9 bins)
								</button>
								<button type="button" class="mlu-btn-secondary" onclick={() => (labBins = 18)}>
									Spiky Noise (18 bins)
								</button>
							</div>
							<p class="control-hint">
								<strong>Fix:</strong> Always test 2–3 bin widths or overlay individual rug marks /
								dots so no bin choice can hide a split population.
							</p>
						</div>
					{/if}
				</div>

				<!-- Right Visual Stage -->
				<div class="lab-stage">
					<ChartCrimeStage
						mode={labMode}
						yMin={labYMin}
						bubbleRatio={labBubbleRatio}
						bubbleScaleBy={labBubbleScaleBy}
						rightStretch={labRightStretch}
						rightShift={labRightShift}
						startMonth={labStartMonth}
						endMonth={labEndMonth}
						binCount={labBins}
					/>
				</div>
			</div>
		</div>

		<!-- Synced Python + pandas Audit Sandbox -->
		<div class="sandbox-wrap">
			<CodeSandbox
				code={labPythonCode}
				title={`PYTHON + PANDAS · AUDIT ${labMode.toUpperCase()}`}
				subtitle="Synced live to your simulator controls — click Run in Browser to verify the distortion numerically."
				packages={['numpy', 'pandas']}
			/>
		</div>

		<NotebookActions
			variant="lab"
			notebookPath="notebooks/04-how-charts-lie.ipynb"
			downloadLabel="↓ Download Audit Notebook (.ipynb)"
			csvLabel="↓ Export Active CSV"
			caption="Reproduce all five chart-lie audits in JupyterLab, VS Code, or Google Colab."
			onDownloadNotebook={handleDownloadLabNotebook}
			onDownloadCsv={handleDownloadLabCsv}
		/>
	</section>

	<VisualChallenge slug="how-charts-lie" />

	<Resources
		{references}
		nextLesson={{
			label: 'Act 1 Complete · Jump to Act 3 · Step 06 (Live Now)',
			title: 'The Central Limit Theorem & Sampling Distributions',
			href: `${base}/articles/central-limit-theorem/`
		}}
	/>
</div>

<style>
	.lies-page {
		--primary: var(--cosmos);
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
		letter-spacing: 1px;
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
		font-size: 4.3rem;
		line-height: 1.03;
		letter-spacing: 1.5px;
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

	.formula-box {
		max-width: var(--max-width);
		margin: 1.5rem auto;
		padding: 0.75rem 1rem;
		background: var(--white);
		border: 3px solid var(--squidink);
		text-align: center;
		overflow-x: auto;
	}

	/* Scrollytelling */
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
		top: 10vh;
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
		color: #b51845;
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

	.inline-toggle-row {
		margin-top: 0.85rem;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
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
		background: rgba(223, 42, 93, 0.12);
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
		font-size: 14.5px;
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
		gap: 1.15rem;
	}

	.control-group,
	.live-katex-panel {
		background: var(--white);
		border: 2px solid var(--squidink);
		padding: 1rem 1.1rem;
	}

	.live-katex-panel {
		border-width: 3px;
		overflow-x: auto;
	}

	.control-label {
		display: block;
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.6px;
		margin: 0 0 0.6rem;
		color: var(--squidink);
		font-variant-numeric: tabular-nums;
	}

	.preset-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.45rem;
		margin-top: 0.85rem;
	}

	.control-hint {
		font-size: 14.5px;
		line-height: 1.5;
		color: #465464;
		margin: 0.75rem 0 0;
	}

	.sandbox-wrap {
		max-width: 960px;
		margin: 2.25rem auto 0;
	}

	@media screen and (max-width: 950px) {
		#intro-hed {
			font-size: 2.8rem;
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
