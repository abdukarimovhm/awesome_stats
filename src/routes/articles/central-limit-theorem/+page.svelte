<script lang="ts">
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Scrolly from '$lib/components/Scrolly.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import VisualChallenge from '$lib/components/VisualChallenge.svelte';
	import CodeSandbox from '$lib/components/CodeSandbox.svelte';
	import NotebookActions from '$lib/components/NotebookActions.svelte';
	import CltStage from '$lib/components/clt/CltStage.svelte';
	import katexify from '$lib/math/katexify';
	import { tooltip } from '$lib/actions/tooltip';
	import { githubBlobUrl, githubTreeUrl } from '$lib/config/site';
	import { buildCltNotebook, downloadNotebook } from '$lib/python/notebook';
	import {
		DISTRIBUTIONS,
		DISTRIBUTION_LIST,
		buildStepPythonCode,
		drawSample,
		type DistributionId
	} from '$lib/stats/distributions';

	// Scrollytelling state
	let scrollStep = $state(0);
	let lastScrollStep = -1;

	let distId = $state<DistributionId>('skewed');
	let sampleSize = $state(5);
	let lastSample = $state<number[]>([]);
	let sampleMeans = $state<number[]>([]);
	let showNormalOverlay = $state(false);

	function drawBatch(targetDist: DistributionId, n: number, count: number, replaceExisting = false) {
		const nextMeans: number[] = replaceExisting ? [] : [...sampleMeans];
		let latest: number[] = [];
		for (let i = 0; i < count; i++) {
			const res = drawSample(targetDist, n);
			nextMeans.push(res.mean);
			if (i === count - 1) latest = res.values;
		}
		lastSample = latest;
		sampleMeans = nextMeans;
	}

	$effect(() => {
		const step = scrollStep;
		if (step === lastScrollStep) return;
		lastScrollStep = step;

		if (step === 0) {
			distId = 'skewed';
			sampleSize = 5;
			showNormalOverlay = false;
			lastSample = [];
			sampleMeans = [];
		} else if (step === 1) {
			distId = 'skewed';
			sampleSize = 5;
			showNormalOverlay = false;
			drawBatch('skewed', 5, 1, true);
		} else if (step === 2) {
			distId = 'skewed';
			sampleSize = 5;
			showNormalOverlay = false;
			drawBatch('skewed', 5, 500, true);
		} else if (step === 3) {
			distId = 'skewed';
			sampleSize = 30;
			showNormalOverlay = true;
			drawBatch('skewed', 30, 500, true);
		} else if (step === 4) {
			distId = 'ushaped';
			sampleSize = 30;
			showNormalOverlay = true;
			drawBatch('ushaped', 30, 600, true);
		}
	});

	function selectDist(id: DistributionId) {
		distId = id;
		drawBatch(id, sampleSize, Math.max(sampleMeans.length, 500), true);
	}

	function changeSampleSize(n: number) {
		sampleSize = n;
		if (sampleMeans.length > 0) {
			drawBatch(distId, n, Math.min(sampleMeans.length, 600), true);
		}
	}

	const dist = $derived(DISTRIBUTIONS[distId]);
	const theoreticalSe = $derived(dist.std / Math.sqrt(sampleSize));
	const empiricalMean = $derived(
		sampleMeans.length > 0
			? sampleMeans.reduce((a, b) => a + b, 0) / sampleMeans.length
			: null
	);
	const empiricalSe = $derived.by(() => {
		if (sampleMeans.length < 2 || empiricalMean === null) return null;
		const v =
			sampleMeans.reduce((acc, x) => acc + (x - empiricalMean) ** 2, 0) / (sampleMeans.length - 1);
		return Math.sqrt(v);
	});

	const playgroundPythonCode = $derived(
		buildStepPythonCode(3, distId, sampleSize, Math.max(sampleMeans.length, 1000))
	);

	function handleDownloadCltNotebook() {
		const nb = buildCltNotebook({
			distId,
			sampleSize,
			numDraws: Math.max(sampleMeans.length, 1000)
		});
		downloadNotebook(`02-central-limit-theorem-${distId}-n${sampleSize}.ipynb`, nb);
	}

	const REFERENCES = [
		{
			label: 'Companion Jupyter Notebook & CSV Datasets (GitHub)',
			href: githubBlobUrl('notebooks/02-central-limit-theorem.ipynb'),
			detail: `Runnable .ipynb notebook + ecommerce_orders.csv in data/ (${githubTreeUrl('data')})`
		},
		{
			label: '[1] Mathematical Statistics and Data Analysis',
			href: 'https://www.amazon.com/Mathematical-Statistics-Analysis-Available-Enhanced/dp/0534399428',
			detail: 'John A. Rice (3rd Ed.) — Sampling distributions & Central Limit Theorem'
		},
		{
			label: '[2] SciPy Stats Documentation',
			href: 'https://docs.scipy.org/doc/scipy/reference/stats.html',
			detail: 'Normal distribution & Shapiro-Wilk normality testing in Python'
		}
	];
</script>

<svelte:head>
	<title>The Central Limit Theorem — Awesome Stats</title>
	<meta
		name="description"
		content="Visual interactive essay on the Central Limit Theorem and Sampling Distributions paired with Python, pandas, and SciPy."
	/>
</svelte:head>

<div class="article-page" style="--primary: #007faa; --secondary: #007faa;">
	<Logo accentColor="#007faa" />

	<section id="intro">
		<h1 id="intro-hed">Central Limit Theorem</h1>
		<h2 id="intro-sub">
			Why Averages of Messy, Skewed Data Converge To A Bell Curve — Verified In pandas &amp; SciPy
		</h2>
		<h3 id="intro__date">
			Act 3 &middot; Step 06 &middot;
			<a href={`${base}/articles/how-charts-lie/`}>&larr; Step 03: How Charts Lie</a>
			&middot;
			<a href={`${base}/guide/`}>Visual Learning Guide</a>
		</h3>

		<NotebookActions
			notebookPath="notebooks/02-central-limit-theorem.ipynb"
			downloadLabel="↓ Download Notebook (.ipynb)"
			onDownloadNotebook={handleDownloadCltNotebook}
		/>
	</section>

	<section class="prose-section">
		<p class="body-text">
			In Lesson 1 we saw that real-world columns are rarely symmetric — salaries, order values, and
			resolution times are routinely skewed or polarized. Yet almost all of classical inference
			(confidence intervals, z-tests, t-tests) relies on the <span class="bold"
				>Normal distribution</span
			>. How can that possibly work?
		</p>
		<br />
		<p class="body-text">
			The bridge is the <span class="bold">Central Limit Theorem (CLT)</span>.<sup
				><span
					class="info-tooltip"
					title="Requires independent, identically distributed (i.i.d.) draws from a population with finite variance σ²."
					use:tooltip>[&#8505;]</span
				></sup
			>
			Even when raw observations {@html katexify(`X_i`, false)} come from a wildly non-normal
			population with mean {@html katexify(`\\mu`, false)} and standard deviation {@html katexify(
				`\\sigma`,
				false
			)}, the distribution of sample averages {@html katexify(`\\bar{X}_n`, false)} converges to a
			Normal curve as {@html katexify(`n`, false)} grows:
		</p>

		<div class="body-text math-block">
			{@html katexify(
				`\\bar{X}_n = \\frac{1}{n}\\sum_{i=1}^{n} X_i \\;\\xrightarrow{d}\\; \\mathcal{N}\\!\\left(\\mu,\\; \\frac{\\sigma}{\\sqrt{n}}\\right)`,
				true
			)}
		</div>
	</section>

	<h2 class="body-header">How It Works, Briefly</h2>
	<p class="body-text">
		Scroll through five steps to watch a heavily right-skewed population of e-commerce orders turn
		into a bell curve of sample averages.
	</p>

	<section id="scrolly">
		<div class="scrolly-container">
			<div class="steps-container">
				<Scrolly bind:value={scrollStep}>
					<div class="step" class:active={scrollStep === 0} data-step="0">
						<div class="step-content">
							<p>
								<span class="bold">1. Start with a skewed population</span>
								<br /><br />
								Most orders are small ($5–$25), with a long right tail of big purchases
								(<code>df["order_value"].skew() &gt; 1</code>). The population mean sits at
								{@html katexify(`\\mu \\approx 20.4`, false)}.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 1} data-step="1">
						<div class="step-content">
							<p>
								<span class="bold">2. Draw one sample of size n = 5</span>
								<br /><br />
								We run <code>df["order_value"].sample(n=5).mean()</code>. The five blue dots appear
								on the population curve, and the red triangle marks their average {@html katexify(
									`\\bar{x}`,
									false
								)}.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 2} data-step="2">
						<div class="step-content">
							<p>
								<span class="bold">3. Repeat 500 times &rarr; symmetry emerges</span>
								<br /><br />
								Collecting 500 sample averages forms the <span class="bold"
									>Sampling Distribution of the Mean</span
								>. Even at {@html katexify(`n = 5`, false)}, the harsh right skew softens into a
								mound centered on {@html katexify(`\\mu`, false)}.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 3} data-step="3">
						<div class="step-content">
							<p>
								<span class="bold">4. Increase n to 30 &rarr; the &radic;n law</span>
								<br /><br />
								At {@html katexify(`n = 30`, false)}, the histogram locks onto the dashed Normal
								curve {@html katexify(`\\mathcal{N}(\\mu, \\sigma/\\sqrt{n})`, false)} and narrows
								by a factor of {@html katexify(`\\sqrt{30} \\approx 5.5\\times`, false)}.
							</p>
						</div>
					</div>

					<div class="step" class:active={scrollStep === 4} data-step="4">
						<div class="step-content">
							<p>
								<span class="bold">5. Even polarized U-shaped data obeys</span>
								<br /><br />
								Switch to 1-star vs. 5-star reviews where almost nobody sits in the middle. Averaging
								{@html katexify(`n = 30`, false)} ratings still produces a crisp bell curve centered
								on {@html katexify(`\\mu = 50`, false)}.
							</p>
						</div>
					</div>

					<div class="spacer"></div>
				</Scrolly>
			</div>

			<div class="charts-container">
				<CltStage {distId} {sampleSize} {lastSample} {sampleMeans} {showNormalOverlay} />
			</div>
		</div>
	</section>

	<hr class="mlu-divider" />

	<!-- Interactive 2-Column Lab + Synced pandas/SciPy Code -->
	<section class="lab-section">
		<h2 class="body-header">Interactive Lab: Standard Error &amp; SciPy</h2>
		<p class="body-text">
			Choose any parent distribution, adjust sample size {@html katexify(`n`, false)}, draw more
			samples, and verify the theoretical Standard Error against <code>pandas</code> and
			<code>scipy.stats.shapiro</code> below.
		</p>

		<div id="lab-container">
			<div id="equations-container">
				<div class="preset-row">
					{#each DISTRIBUTION_LIST as d}
						<button
							type="button"
							class="mlu-btn-secondary"
							class:active={distId === d.id}
							onclick={() => selectDist(d.id)}
						>
							{d.shortLabel}
						</button>
					{/each}
				</div>

				<div class="action-row">
					<button type="button" class="mlu-btn-secondary" onclick={() => drawBatch(distId, sampleSize, 1)}
						>+1</button
					>
					<button
						type="button"
						class="mlu-btn-secondary"
						onclick={() => drawBatch(distId, sampleSize, 25)}>+25</button
					>
					<button type="button" class="mlu-btn" onclick={() => drawBatch(distId, sampleSize, 500)}
						>+500 Draws</button
					>
					<button
						type="button"
						class="mlu-btn-secondary"
						onclick={() => {
							lastSample = [];
							sampleMeans = [];
						}}>Reset</button
					>
				</div>

				<div class="slider-box">
					<label for="clt-n-slider">
						Sample size {@html katexify(`n = ${sampleSize}`, false)}
					</label>
					<input
						id="clt-n-slider"
						type="range"
						min="1"
						max="60"
						value={sampleSize}
						oninput={(e) => changeSampleSize(Number(e.currentTarget.value))}
						class="slider"
					/>
					<label class="overlay-toggle">
						<input type="checkbox" bind:checked={showNormalOverlay} />
						Show Normal {@html katexify(`\\mathcal{N}(\\mu, \\sigma/\\sqrt{n})`, false)}
					</label>
				</div>

				<div class="live-equations">
					<div class="eq-row">
						{@html katexify(
							`\\text{SE}_{\\text{theory}} = \\frac{\\sigma}{\\sqrt{n}} = \\frac{${dist.std.toFixed(1)}}{\\sqrt{${sampleSize}}} = ${theoreticalSe.toFixed(2)}`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\text{Empirical Mean} = ${empiricalMean !== null ? empiricalMean.toFixed(2) : '\\text{—}'} \\quad (\\mu = ${dist.mean.toFixed(1)})`,
							false
						)}
					</div>
					<div class="eq-row">
						{@html katexify(
							`\\text{Empirical SE} = ${empiricalSe !== null ? empiricalSe.toFixed(2) : '\\text{—}'}`,
							false
						)}
					</div>
				</div>
			</div>

			<div>
				<CltStage {distId} {sampleSize} {lastSample} {sampleMeans} {showNormalOverlay} />
			</div>
		</div>

		<NotebookActions
			variant="lab"
			notebookPath="notebooks/02-central-limit-theorem.ipynb"
			downloadLabel={`↓ Export Current Lab (.ipynb · ${dist.shortLabel}, n=${sampleSize})`}
			caption="Downloads a self-contained Jupyter notebook matching your selected distribution and sample size n, or opens the canonical notebook & CSVs on GitHub / Colab."
			onDownloadNotebook={handleDownloadCltNotebook}
		/>

		<div class="inline-code-wrap">
			<CodeSandbox
				code={playgroundPythonCode}
				title={`PANDAS + SCIPY VERIFICATION (${dist.shortLabel.toUpperCase()}, n=${sampleSize})`}
				subtitle="Runs vectorized NumPy/pandas sampling and checks normality with scipy.stats.shapiro."
				packages={['numpy', 'pandas', 'scipy']}
				syncBadge={`n=${sampleSize} LIVE`}
			/>
		</div>
	</section>

	<VisualChallenge slug="central-limit-theorem" />

	<Resources
		references={REFERENCES}
		nextLesson={{
			label: 'Explore Next · Hosted Machine Learning Track',
			title: '14 Interactive Amazon MLU-Explain ML Visual Essays',
			href: `${base}/#mlu-section`
		}}
	/>
</div>

<style>
	#intro {
		max-width: 680px;
		margin: 1rem auto 2rem;
		text-align: center;
		padding: 1rem 1rem 0;
	}

	#intro-hed {
		font-family: var(--font-heavy);
		font-size: 4.5rem;
		line-height: 1.03;
		margin: 0.5rem auto 0;
		letter-spacing: 1.5px;
		text-transform: uppercase;
		color: var(--squidink);
	}

	#intro-sub {
		font-size: 1.3rem;
		line-height: 1.5;
		color: var(--squidink);
		margin: 1.25rem auto;
		opacity: 0.78;
		font-family: var(--font-main);
		font-weight: 400;
		max-width: 580px;
	}

	#intro__date {
		font-size: 1rem;
		color: var(--squidink);
		margin: 1rem 0 1.5rem;
		font-family: var(--font-main);
		font-weight: 400;
	}

	#intro__date a {
		color: var(--primary);
		font-family: var(--font-heavy);
		text-decoration: underline;
	}

	.math-block {
		text-align: center;
		padding: 0.5rem 0;
	}

	#scrolly {
		max-width: 1500px;
		margin: 1.5rem auto 0;
	}

	.scrolly-container {
		display: flex;
		align-items: flex-start;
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
	}

	.step {
		min-height: 92vh;
		display: flex;
		place-items: center;
		justify-content: center;
	}

	.step-content {
		font-size: 17px;
		background: var(--bg);
		border-radius: 1px;
		padding: 1.35rem 1.5rem;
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

	.step-content p {
		margin: 0;
	}

	.spacer {
		height: 30vh;
	}

	#lab-container {
		display: grid;
		grid-template-columns: 42% 58%;
		column-gap: 2rem;
		align-items: center;
		margin: 2.25rem auto;
		max-width: 1160px;
		padding: 0 1.5rem;
	}

	#equations-container {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		text-align: center;
	}

	.preset-row,
	.action-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.4rem;
	}

	.slider-box {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.45rem;
		font-size: 13.5px;
	}

	.overlay-toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 12.5px;
		cursor: pointer;
	}

	.live-equations {
		background: var(--white);
		border: 3px solid var(--squidink);
		padding: 1rem 0.9rem;
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}

	.eq-row {
		font-size: 15.5px;
		line-height: 1.75;
		font-variant-numeric: tabular-nums;
		overflow: visible;
	}

	.inline-code-wrap {
		max-width: 920px;
		margin: 2rem auto 0;
		padding: 0 1rem;
	}

	@media screen and (max-width: 950px) {
		#intro-hed {
			font-size: 2.8rem;
		}
		.scrolly-container {
			flex-direction: column-reverse;
		}
		.charts-container {
			top: 0.75rem;
			width: 95%;
			margin: auto;
			background: rgba(241, 243, 243, 0.94);
		}
		.step {
			min-height: 110vh;
		}
		.step-content {
			width: 92%;
			background: rgba(241, 243, 243, 0.94);
		}
		#lab-container {
			grid-template-columns: 100%;
			row-gap: 1.5rem;
		}
	}
</style>
