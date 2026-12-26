<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import { annotate } from 'rough-notation';
	import { ARTICLES, CURRICULUM_ACTS } from '$lib/data/articles';
	import { MLU_ARTICLES } from '$lib/data/mluArticles';
	import { progressStore } from '$lib/stores/progress.svelte';
	import ArticlePreviewSvg from '$lib/components/ArticlePreviewSvg.svelte';

	let subtitleEl: HTMLHeadingElement | undefined = $state();
	let segueEl: HTMLParagraphElement | undefined = $state();
	let mluSegueEl: HTMLParagraphElement | undefined = $state();

	const publishedArticles = ARTICLES.filter((a) => a.status === 'published').sort(
		(a, b) => a.stepOrder - b.stepOrder
	);
	const coreActs = CURRICULUM_ACTS.filter((act) => act.id !== 'setup');

	function formatStep(n: number): string {
		return String(n).padStart(2, '0');
	}

	onMount(() => {
		progressStore.hydrate();
		const a1 = subtitleEl
			? annotate(subtitleEl, {
					type: 'highlight',
					color: 'rgba(252, 106, 73, 0.4)',
					strokeWidth: 1,
					iterations: 1,
					multiline: true,
					animationDuration: 900
				})
			: null;

		const a2 = segueEl
			? annotate(segueEl, {
					type: 'underline',
					color: 'rgba(252, 106, 73, 0.55)',
					strokeWidth: 1.5,
					iterations: 2,
					animationDuration: 900
				})
			: null;

		const a3 = mluSegueEl
			? annotate(mluSegueEl, {
					type: 'underline',
					color: 'rgba(252, 106, 73, 0.55)',
					strokeWidth: 1.5,
					iterations: 2,
					animationDuration: 900
				})
			: null;

		const timer = setTimeout(() => {
			a1?.show();
			a2?.show();
			a3?.show();
		}, 450);

		return () => {
			clearTimeout(timer);
			a1?.remove();
			a2?.remove();
			a3?.remove();
		};
	});
</script>

<svelte:head>
	<title>Awesome Stats — Visual Explanations of Core Statistics with Python &amp; pandas</title>
	<meta
		name="description"
		content="Visual interactive essays explaining core statistics concepts alongside live Python, pandas, NumPy, and SciPy code — inspired by Amazon MLU-Explain."
	/>
</svelte:head>

<div class="home-page">
	<main>
		<!-- Exact MLU-Explain Homepage Intro Architecture (index.html + css/styles.css) -->
		<section id="intro">
			<div class="wrapper">
				<div id="intro-container">
					<div id="intro-text">
						<span class="intro-icon-container">
							<span class="icon">
								<svg width="54" height="54" viewBox="0 0 36 36" fill="none" aria-hidden="true">
									<rect x="2" y="2" width="32" height="32" stroke="#232f3e" stroke-width="2.4" />
									<rect x="7" y="21" width="4" height="9" fill="#232f3e" />
									<rect x="13" y="14" width="4" height="16" fill="#232f3e" />
									<rect x="19" y="8" width="4" height="22" fill="#fc6a49" />
									<rect x="25" y="17" width="4" height="13" fill="#232f3e" />
								</svg>
							</span>
							<span class="text">
								<h1>AWESOME ST<span id="ai">AT</span>S</h1>
							</span>
						</span>

						<h3 class="subtitle" bind:this={subtitleEl}>
							Visual explanations of core statistics with Python &amp; pandas
						</h3>

						<p class="intro-copy">
							<span class="heavy">Awesome Stats</span> teaches foundational and applied statistics
							through interactive visual essays paired directly with runnable
							<span class="mono-inline">pandas</span>, <span class="mono-inline">numpy</span>, and
							<span class="mono-inline">scipy</span> code.
						</p>
						<p class="intro-copy">
							Directly inspired by
							<a
								href="https://mlu-explain.github.io/"
								target="_blank"
								rel="noreferrer"
								id="mlu-link"
							>
								Amazon's <span id="mlu-acronym">MLU-Explain</span>
							</a>
							(<a
								href="https://github.com/aws-samples/aws-mlu-explain"
								target="_blank"
								rel="noreferrer"
								class="inline-ref">aws-samples/aws-mlu-explain</a
							>) — and also hosts all <strong>{MLU_ARTICLES.length} interactive MLU-Explain ML essays</strong>
							below under CC-BY-SA-4.0 so you can go seamlessly from statistics to machine learning.
						</p>
						<div class="hero-jump-links">
							<a href={`${base}/guide/`} class="jump-pill jump-pill--guide">
								How to Learn Stats &amp; Bookshelf &rarr;
							</a>
							<a href="#articles-section" class="jump-pill">
								Statistics &amp; Python ({publishedArticles.length}) &darr;
							</a>
							<a href="#mlu-section" class="jump-pill jump-pill--secondary">
								ML Concepts via MLU-Explain ({MLU_ARTICLES.length}) &darr;
							</a>
						</div>
					</div>

					<!-- Right Editorial Whiteboard Illustration (mirrors mlu-drawing-transparent.png) -->
					<div id="image-container">
						<svg
							id="intro-image"
							viewBox="0 0 420 340"
							fill="none"
							role="img"
							aria-label="Editorial whiteboard diagram of bell curve, boxplot, and pandas dataframe"
						>
							<!-- Whiteboard frame -->
							<rect x="22" y="24" width="376" height="252" fill="#ffffff" stroke="#232f3e" stroke-width="3" />
							<line x1="22" y1="54" x2="398" y2="54" stroke="#232f3e" stroke-width="1.5" />
							<circle cx="40" cy="39" r="4" fill="#fc6a49" />
							<circle cx="54" cy="39" r="4" fill="#ff9900" />
							<circle cx="68" cy="39" r="4" fill="#232f3e" />
							<text
								x="384"
								y="43"
								text-anchor="end"
								font-family="'IBM Plex Mono', monospace"
								font-size="11"
								fill="#232f3e"
							>
								df.describe()
							</text>

							<!-- Subtle grid -->
							<g stroke="#232f3e" stroke-dasharray="3 3" opacity="0.12">
								<line x1="52" y1="100" x2="372" y2="100" />
								<line x1="52" y1="145" x2="372" y2="145" />
								<line x1="52" y1="190" x2="372" y2="190" />
							</g>

							<!-- Bell curve + shaded tail -->
							<path
								d="M 52 190 C 110 190, 145 78, 210 78 C 275 78, 310 190, 368 190"
								fill="rgba(252, 106, 73, 0.14)"
								stroke="#232f3e"
								stroke-width="2.5"
							/>
							<!-- Mean line -->
							<line x1="210" y1="74" x2="210" y2="198" stroke="#fc6a49" stroke-width="2.2" stroke-dasharray="5 3" />
							<!-- Boxplot schematic below curve -->
							<line x1="108" y1="228" x2="312" y2="228" stroke="#232f3e" stroke-width="2" />
							<line x1="108" y1="219" x2="108" y2="237" stroke="#232f3e" stroke-width="2" />
							<line x1="312" y1="219" x2="312" y2="237" stroke="#232f3e" stroke-width="2" />
							<rect x="160" y="214" width="100" height="28" fill="rgba(255, 153, 0, 0.25)" stroke="#232f3e" stroke-width="2" />
							<line x1="210" y1="214" x2="210" y2="242" stroke="#232f3e" stroke-width="3" />
							<circle cx="352" cy="228" r="5" fill="#df2a5d" />

							<!-- Handwritten-style formula & pandas callout -->
							<text
								x="56"
								y="84"
								font-family="'IBM Plex Mono', monospace"
								font-size="12"
								font-weight="700"
								fill="#232f3e"
							>
								x̄ = (1/n) Σ xᵢ
							</text>
							<text
								x="56"
								y="262"
								font-family="'IBM Plex Mono', monospace"
								font-size="11"
								fill="#007faa"
							>
								&gt;&gt;&gt; df["x"].agg(["mean", "median", "std"])
							</text>

							<!-- Stand legs -->
							<line x1="115" y1="276" x2="90" y2="322" stroke="#232f3e" stroke-width="3" />
							<line x1="305" y1="276" x2="330" y2="322" stroke="#232f3e" stroke-width="3" />
							<line x1="165" y1="276" x2="255" y2="276" stroke="#fc6a49" stroke-width="5" />
						</svg>
					</div>
				</div>
			</div>
		</section>

		<!-- Published Articles (MLU-Explain 2-column spacious flat grid) -->
		<section id="articles-section">
			<p class="section-segue" bind:this={segueEl}>Explore Statistics &amp; Python Articles...</p>

			<div class="articles-container">
				{#each publishedArticles as article (article.slug)}
					<div class="article-card">
						<a href={`${base}/articles/${article.slug}/`} class="imgBx">
							<ArticlePreviewSvg
								type={article.previewType}
								title={article.title.split(':')[0]}
								accent={article.accent}
							/>
						</a>
						<div class="content">
							<p class="article-kicker">
								{article.stepOrder === 0 ? 'CODE BRIDGE' : `STEP ${formatStep(article.stepOrder)}`}
								&middot; {article.libraries.join(' · ')}
								{#if progressStore.isCompleted(article.slug)}
									<span class="done-inline-tag">&#10003; DONE</span>
								{/if}
							</p>
							<p class="article-description">{article.subtitle}</p>
							<a href={`${base}/articles/${article.slug}/`} class="content-button">Dive In.</a>
						</div>
					</div>
				{/each}
			</div>

			<!-- Structured 4-Act High-School -> Linear Regression Curriculum Roadmap -->
			<div class="upcoming-block">
				<div class="upcoming-head">
					<div>
						<p class="upcoming-title">The Visual Path: Zero &rarr; Linear Regression</p>
						<p class="upcoming-sub">
							Designed for high-schoolers and self-learners: honest charts first, then averages,
							chart lies, probability &amp; biases, inference, and finally <code>y = mx + b</code>
							regression.
						</p>
					</div>
					<a href={`${base}/guide/`} class="guide-inline-link">
						Full Field Guide &amp; 14-Book List &rarr;
					</a>
				</div>

				<div class="acts-grid">
					{#each coreActs as act}
						{@const actItems = ARTICLES.filter((a) => a.act === act.id).sort(
							(a, b) => a.stepOrder - b.stepOrder
						)}
						<div class="act-roadmap-col" style={`border-top: 4px solid ${act.accent};`}>
							<p class="act-roadmap-kicker" style={`color: ${act.accent};`}>
								{act.actNumber} &middot; {act.title}
							</p>
							<ul class="upcoming-list upcoming-list--single">
								{#each actItems as item (item.slug)}
									<li>
										<span class="upcoming-num">{formatStep(item.stepOrder)}.</span>
										{#if item.status === 'published'}
											<a href={`${base}/articles/${item.slug}/`} class="upcoming-live-link">
												<strong>{item.title}</strong>
											</a>
											{#if progressStore.isCompleted(item.slug)}
												<span class="live-tag live-tag--done">&#10003; DONE</span>
											{:else}
												<span class="live-tag">LIVE</span>
											{/if}
										{:else}
											<strong>{item.title}</strong>
										{/if}
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			</div>

			<!-- Hosted Amazon MLU-Explain Machine Learning Collection (CC-BY-SA-4.0 / MIT-0) -->
			<div id="mlu-section" class="mlu-collection">
				<div class="mlu-header">
					<p class="section-segue" bind:this={mluSegueEl}>
						Machine Learning Concepts (via Amazon MLU-Explain)...
					</p>
					<p class="mlu-intro">
						All {MLU_ARTICLES.length} visual essays created by
						<a
							href="https://aws.amazon.com/machine-learning/mlu/"
							target="_blank"
							rel="noreferrer"
							class="inline-link">Amazon Machine Learning University</a
						>
						(<a
							href="https://github.com/aws-samples/aws-mlu-explain"
							target="_blank"
							rel="noreferrer"
							class="inline-link">aws-samples/aws-mlu-explain</a
						>), hosted directly here under
						<a
							href="https://creativecommons.org/licenses/by-sa/4.0/"
							target="_blank"
							rel="noreferrer"
							class="inline-link">CC-BY-SA 4.0</a
						>
						(article content) &amp;
						<a
							href={`${base}/mlu/licenses/LICENSE-SAMPLECODE`}
							data-sveltekit-reload
							target="_blank"
							rel="noreferrer"
							class="inline-link">MIT-0</a
						>
						(sample code). Modifications from the upstream builds: Google Analytics tracking removed and a return-to-home navigation pill added.
					</p>
				</div>

				<div class="articles-container">
					{#each MLU_ARTICLES as article (article.slug)}
						<div class="article-card">
							<a
								href={`${base}/mlu/${article.slug}/index.html`}
								data-sveltekit-reload
								class="imgBx mlu-thumb-box"
							>
								<img
									src={`${base}/${article.thumbnail}`}
									alt={article.thumbnailAlt}
									loading="lazy"
									class="mlu-thumb-img"
								/>
							</a>
							<div class="content">
								<p class="article-kicker article-kicker--mlu">
									MLU-EXPLAIN &middot; {article.category.toUpperCase()}
								</p>
								<h2 class="mlu-article-title">{article.title}</h2>
								<p class="mlu-article-authors">By {article.authors}</p>
								<p class="article-description">{article.description}</p>
								<a
									href={`${base}/mlu/${article.slug}/index.html`}
									data-sveltekit-reload
									class="content-button"
								>
									Dive In.
								</a>
							</div>
						</div>
					{/each}
				</div>
			</div>

			<footer class="home-attribution">
				<p>
					<strong>Attribution &amp; Licenses:</strong> Original statistics essays, Python/Pyodide labs,
					and companion notebooks are part of <strong>Awesome Stats</strong>, inspired by
					<a href="https://mlu-explain.github.io/" target="_blank" rel="noreferrer">MLU-Explain</a>
					and Brown University's
					<a href="https://seeing-theory.brown.edu/" target="_blank" rel="noreferrer"
						>Seeing Theory</a
					>. The {MLU_ARTICLES.length} Machine Learning visual essays hosted under <code>/mlu/</code> are
					&copy; 2021 Amazon.com, Inc. or its affiliates (<a
						href="https://github.com/aws-samples/aws-mlu-explain"
						target="_blank"
						rel="noreferrer">aws-samples/aws-mlu-explain</a
					>), redistributed under
					<a
						href="https://creativecommons.org/licenses/by-sa/4.0/"
						target="_blank"
						rel="noreferrer">CC-BY-SA-4.0</a
					>
					(documentation) and MIT-0 (sample code) — see bundled
					<a href={`${base}/mlu/licenses/LICENSE-SUMMARY`} data-sveltekit-reload target="_blank" rel="noreferrer"
						>LICENSE-SUMMARY</a
					>,
					<a href={`${base}/mlu/licenses/LICENSE`} data-sveltekit-reload target="_blank" rel="noreferrer"
						>LICENSE</a
					>, and
					<a
						href={`${base}/mlu/licenses/THIRD-PARTY-LICENSES`}
						data-sveltekit-reload
						target="_blank"
						rel="noreferrer">THIRD-PARTY-LICENSES</a
					>.
				</p>
			</footer>
		</section>
	</main>
</div>

<style>
	.home-page {
		min-height: 100vh;
		color: #232f3e;
		font-family: var(--font-sans);
		background:
			linear-gradient(217deg, rgba(247, 152, 128, 0.35), rgba(245, 241, 241, 0) 35.71%),
			linear-gradient(0deg, rgba(247, 152, 128, 0.24), rgba(245, 241, 241, 0) 10.71%),
			#ffffff;
	}

	main {
		padding-bottom: 4rem;
		display: block;
		margin: auto;
		max-width: 1500px;
	}

	/* INTRO HERO (mirrors css/styles.css) */
	#intro {
		display: flex;
		margin: auto;
		text-align: center;
		align-items: center;
		min-height: 68vh;
		padding: 3rem 5% 1rem;
	}

	.wrapper {
		width: 100%;
	}

	#intro-container {
		display: grid;
		grid-template-columns: 55% 42%;
		column-gap: 2.5rem;
		max-width: 74%;
		margin: auto;
		align-items: center;
	}

	#intro-text {
		text-align: left;
	}

	.intro-icon-container {
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		margin-bottom: 0.5rem;
	}

	.text h1 {
		font-size: 2.55rem;
		font-family: var(--font-heavy);
		color: #232f3e;
		letter-spacing: 1px;
		margin: 0;
		line-height: 1.1;
	}

	#ai {
		font-family: var(--font-heavy);
		color: #fc6a49;
	}

	.subtitle {
		display: inline-block;
		font-size: 1.38rem;
		font-weight: 700;
		font-family: var(--font-sans);
		color: #232f3e;
		margin: 0.65rem 0 1.4rem;
		line-height: 1.4;
	}

	.intro-copy {
		font-size: 20px;
		line-height: 29px;
		letter-spacing: 0.1px;
		font-weight: 300;
		color: #232f3e;
		margin: 0 0 1.15rem;
	}

	.heavy {
		font-weight: 700;
	}

	.mono-inline {
		font-family: var(--font-mono);
		font-size: 0.88em;
		font-weight: 500;
	}

	#mlu-link {
		color: #232f3e;
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}

	#mlu-acronym {
		color: #fc6a49;
		font-weight: 700;
	}

	.inline-ref {
		font-family: var(--font-mono);
		font-size: 0.8em;
		color: #232f3e;
		text-decoration: underline;
	}

	.hero-jump-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		margin-top: 1.25rem;
	}

	.jump-pill {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 600;
		color: #232f3e;
		text-decoration: none;
		padding: 0.45rem 0.85rem;
		border: 1px solid #232f3e;
		background: rgba(252, 106, 73, 0.16);
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}

	.jump-pill--secondary {
		background: #ffffff;
	}

	.jump-pill--guide {
		background: #232f3e;
		color: #ffffff;
	}

	.jump-pill:hover {
		transform: translateY(-1px);
		box-shadow: 3px 3px 0 rgba(252, 106, 73, 0.45);
	}

	#image-container {
		display: flex;
		align-items: center;
		justify-content: center;
	}

	#intro-image {
		width: 100%;
		max-width: 420px;
		height: auto;
	}

	/* ARTICLES SECTION */
	#articles-section {
		padding: 3rem 5% 0;
		max-width: 78%;
		margin: auto;
	}

	.section-segue {
		display: inline-block;
		font-size: 1.5rem;
		font-weight: 300;
		font-family: var(--font-sans);
		color: #232f3e;
		margin: 0 0 2.75rem;
	}

	.articles-container {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		column-gap: 4.5rem;
		row-gap: 4.5rem;
		width: 100%;
	}

	.article-card {
		display: flex;
		flex-direction: column;
		text-align: left;
	}

	.imgBx {
		display: block;
		width: 100%;
		transition: transform 0.15s ease;
	}

	.imgBx:hover {
		transform: translateY(-2px);
	}

	.content {
		padding-top: 1.1rem;
	}

	.article-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.8px;
		color: #fc6a49;
		margin: 0 0 0.55rem;
	}

	.article-description {
		font-size: 19px;
		line-height: 28px;
		letter-spacing: 0.1px;
		font-weight: 300;
		color: #232f3e;
		margin: 0 0 1.25rem;
	}

	/* Signature MLU-Explain offset-highlight "Dive In." button */
	.content-button {
		display: inline-block;
		font-family: var(--font-sans);
		font-weight: 400;
		font-size: 1.35rem;
		color: #232f3e;
		background-color: transparent;
		text-decoration: none;
		cursor: pointer;
		position: relative;
		z-index: 1;
		border-radius: 0;
		padding: 4px 14px;
		border: 1px solid #232f3e;
		transition: box-shadow 0.15s ease;
	}

	.content-button::before {
		content: '';
		background-color: rgba(252, 106, 73, 0.55);
		width: 100%;
		height: 1.7rem;
		position: absolute;
		z-index: -1;
		left: -0.25rem;
		top: 0.35rem;
	}

	.content-button:hover {
		box-shadow:
			rgba(0, 0, 0, 0.22) 0px 4px 8px 0px,
			rgba(0, 0, 0, 0.16) 0px 5px 10px 0px;
	}

	/* Upcoming curriculum roadmap */
	.upcoming-block {
		margin-top: 5rem;
		padding-top: 2rem;
		border-top: 2px solid rgba(35, 47, 62, 0.22);
	}

	.upcoming-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1.5rem;
		margin-bottom: 1.5rem;
		flex-wrap: wrap;
	}

	.upcoming-title {
		font-family: var(--font-heavy);
		font-size: 1.08rem;
		text-transform: uppercase;
		letter-spacing: 1px;
		margin: 0 0 0.35rem;
		color: #232f3e;
	}

	.upcoming-sub {
		font-size: 15.5px;
		line-height: 1.55;
		color: #465464;
		margin: 0;
		max-width: 66ch;
	}

	.upcoming-sub code {
		font-family: var(--font-mono);
		font-size: 0.88em;
		background: rgba(35, 47, 62, 0.08);
		padding: 1px 5px;
	}

	.guide-inline-link {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		color: #232f3e;
		text-decoration: none;
		padding: 7px 12px;
		border: 1.5px solid #232f3e;
		background: #ffffff;
		white-space: nowrap;
		transition: transform 0.15s ease, box-shadow 0.15s ease;
	}

	.guide-inline-link:hover {
		transform: translateY(-1px);
		box-shadow: 3px 3px 0 rgba(252, 106, 73, 0.45);
	}

	.acts-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.5rem 2.5rem;
	}

	.act-roadmap-col {
		padding-top: 0.75rem;
	}

	.act-roadmap-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.7px;
		text-transform: uppercase;
		margin: 0 0 0.75rem;
	}

	.upcoming-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.75rem 3rem;
		font-size: 15px;
		line-height: 1.5;
		color: #232f3e;
	}

	.upcoming-list--single {
		grid-template-columns: 1fr;
		gap: 0.6rem;
	}

	.upcoming-live-link {
		color: #232f3e;
		text-decoration: underline;
		text-decoration-color: #fc6a49;
		text-decoration-thickness: 2px;
		text-underline-offset: 2px;
	}

	.live-tag {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.6px;
		color: #0f766e;
		border: 1px solid #0f766e;
		background: rgba(15, 118, 110, 0.1);
		padding: 0 5px;
		margin-left: 0.4rem;
		vertical-align: middle;
	}

	.live-tag--done,
	.done-inline-tag {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.6px;
		color: #ffffff;
		background: #0f766e;
		border: 1px solid #0f766e;
		padding: 1px 6px;
		margin-left: 0.45rem;
		vertical-align: middle;
	}

	.upcoming-num {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		color: #fc6a49;
		font-weight: 700;
		margin-right: 0.4rem;
	}

	/* MLU-Explain hosted ML collection */
	.mlu-collection {
		margin-top: 5.5rem;
		padding-top: 3rem;
		border-top: 2px solid rgba(35, 47, 62, 0.18);
	}

	.mlu-header {
		margin-bottom: 2.5rem;
	}

	.mlu-header .section-segue {
		margin-bottom: 0.9rem;
	}

	.mlu-intro {
		font-size: 16px;
		line-height: 1.65;
		color: #465464;
		max-width: 78ch;
		margin: 0;
	}

	.inline-link {
		color: #232f3e;
		font-weight: 600;
		text-decoration: underline;
	}

	.mlu-thumb-box {
		border: 1.5px solid rgba(35, 47, 62, 0.18);
		background: #ffffff;
		overflow: hidden;
		aspect-ratio: 16 / 10;
	}

	.mlu-thumb-img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.article-kicker--mlu {
		color: #007faa;
	}

	.mlu-article-title {
		font-family: var(--font-heavy);
		font-size: 1.45rem;
		line-height: 1.25;
		color: #232f3e;
		margin: 0 0 0.25rem;
	}

	.mlu-article-authors {
		font-family: var(--font-mono);
		font-size: 12px;
		color: #5b6a7a;
		margin: 0 0 0.65rem;
	}

	.home-attribution {
		margin-top: 3.5rem;
		padding-top: 1.5rem;
		border-top: 1px solid rgba(35, 47, 62, 0.15);
		font-size: 14px;
		line-height: 1.6;
		color: #465464;
	}

	.home-attribution a {
		color: #232f3e;
		font-weight: 600;
		text-decoration: underline;
	}

	@media (max-width: 1200px) {
		#intro-container {
			max-width: 92%;
		}
		#articles-section {
			max-width: 92%;
		}
	}

	@media (max-width: 820px) {
		#intro-container {
			grid-template-columns: 100%;
			max-width: 100%;
		}
		#image-container {
			display: none;
		}
		.text h1 {
			font-size: 2rem;
		}
		.articles-container {
			grid-template-columns: 100%;
			row-gap: 3.5rem;
		}
		.upcoming-list,
		.acts-grid {
			grid-template-columns: 100%;
		}
	}
</style>
