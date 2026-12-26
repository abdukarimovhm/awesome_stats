<script lang="ts">
	import { onMount } from 'svelte';
	import { base } from '$app/paths';
	import Logo from '$lib/components/Logo.svelte';
	import Resources from '$lib/components/Resources.svelte';
	import { ARTICLES, CURRICULUM_ACTS } from '$lib/data/articles';
	import {
		BOOK_TIERS,
		CURATED_BOOKS,
		LEARNING_STAGES,
		SKEPTIC_CHECKLIST,
		type BookTierId
	} from '$lib/data/books';
	import { progressStore } from '$lib/stores/progress.svelte';

	let selectedTier = $state<'all' | BookTierId>('all');

	const publishedSlugs = ARTICLES.filter((a) => a.status === 'published').map((a) => a.slug);
	const completedLiveCount = $derived(progressStore.completedCount(publishedSlugs));

	onMount(() => {
		progressStore.hydrate();
	});

	const filteredBooks = $derived(
		selectedTier === 'all'
			? CURATED_BOOKS
			: CURATED_BOOKS.filter((book) => book.tier === selectedTier)
	);

	const tierCounts = $derived({
		all: CURATED_BOOKS.length,
		'start-here': CURATED_BOOKS.filter((b) => b.tier === 'start-here').length,
		'level-up': CURATED_BOOKS.filter((b) => b.tier === 'level-up').length,
		'go-deeper': CURATED_BOOKS.filter((b) => b.tier === 'go-deeper').length
	});

	function formatStep(n: number): string {
		return String(n).padStart(2, '0');
	}

	function articlesForAct(actId: string) {
		return ARTICLES.filter((a) => a.act === actId).sort((a, b) => a.stepOrder - b.stepOrder);
	}

	const guideReferences = [
		{
			label: 'Fundamentals of Data Visualization (Free Online)',
			href: 'https://clauswilke.com/dataviz/',
			detail: 'Claus O. Wilke — visual taxonomy of honest vs. misleading charts'
		},
		{
			label: 'Think Stats (Free Online)',
			href: 'https://greenteapress.com/wp/think-stats-2e/',
			detail: 'Allen B. Downey — code-first, simulation-first statistics in Python'
		},
		{
			label: 'Statistics Done Wrong (Free Online)',
			href: 'https://www.statisticsdonewrong.com/',
			detail: 'Alex Reinhart — common traps in p-values, power, and A/B testing'
		},
		{
			label: 'OpenIntro · Introduction to Modern Statistics (Free Online)',
			href: 'https://openintro-ims.netlify.app/',
			detail: 'Mine Çetinkaya-Rundel & Johanna Hardin — simulation-first introductory stats'
		}
	];
</script>

<svelte:head>
	<title>How to Learn Statistics Visually &amp; Curated Bookshelf — Awesome Stats</title>
	<meta
		name="description"
		content="A high-school-friendly, visual-first roadmap from reading your first chart to Linear Regression — paired with a curated 14-book reading list on statistical intuition, spotting chart lies, and cognitive biases."
	/>
</svelte:head>

<div class="article-page guide-page">
	<Logo accentColor="var(--coral-home)" />

	<header class="guide-hero">
		<p class="hero-kicker">FIELD GUIDE &middot; ZERO TO LINEAR REGRESSION</p>
		<h1 id="intro-hed">HOW TO LEARN STATS VISUALLY</h1>
		<p id="intro-sub">
			A zero-jargon roadmap for curious high-schoolers, self-learners, and visual thinkers — from
			reading your very first chart to fitting Linear Regression and stepping into Machine Learning.
		</p>
		<p class="hero-meta">
			<a href={`${base}/`}>&larr; Back to All Essays</a>
			<span class="meta-sep">&middot;</span>
			<a href="#roadmap">4-Act Roadmap</a>
			<span class="meta-sep">&middot;</span>
			<a href="#skeptic-checklist">5 Skeptic Questions</a>
			<span class="meta-sep">&middot;</span>
			<a href="#bookshelf">Curated Bookshelf ({CURATED_BOOKS.length})</a>
		</p>
	</header>

	<main class="guide-main">
		<!-- SECTION 1: WHY VISUAL-FIRST -->
		<section class="prose-section">
			<h2 class="body-header">Why Most People Dread Statistics</h2>
			<p class="body-text">
				Most introductory statistics classes start backwards. On day one they hand you a wall of
				Greek letters (<span class="mono-inline">&sigma;</span>,
				<span class="mono-inline">&mu;</span>, <span class="mono-inline">t</span>-tables,
				<span class="mono-inline">&chi;&sup2;</span> recipes) and ask you to memorize which formula
				belongs to which exam question &mdash; before you have ever seen what real data actually
				looks like when it gets messy, skewed, or deceptive.
			</p>
			<p class="body-text" style="margin-top: 1.15rem;">
				<span class="bold">Flip the order and everything clicks.</span> If you can read a simple
				graph, understand percentages, and remember high-school
				<code>y = mx + b</code>, you already have every mathematical tool needed to go from zero all
				the way to Linear Regression. Instead of memorizing formulas first, learn every new idea
				through this <strong>5-Stage Visual Loop</strong>:
			</p>

			<!-- Crisp Editorial 5-Stage Visual Loop Diagram -->
			<div class="loop-figure">
				<svg
					viewBox="0 0 880 185"
					class="loop-svg"
					role="img"
					aria-label="5-stage visual statistics learning loop: Look at Raw Data, Break and Distort It, Simulate Randomness, Question Sample and Causes, Verify in Code"
				>
					<defs>
						<marker
							id="arrow-ink"
							viewBox="0 0 10 10"
							refX="8"
							refY="5"
							markerWidth="6"
							markerHeight="6"
							orient="auto-start-reverse"
						>
							<path d="M 0 1 L 10 5 L 0 9 z" fill="#232f3e" />
						</marker>
					</defs>

					{#each LEARNING_STAGES as stage, i}
						{@const x = 10 + i * 176}
						<g transform={`translate(${x}, 18)`}>
							<rect
								x="0"
								y="0"
								width="154"
								height="146"
								fill="#ffffff"
								stroke="#232f3e"
								stroke-width="2.5"
							/>
							<rect x="0" y="0" width="154" height="8" fill={stage.accent} />
							<text
								x="12"
								y="34"
								font-family="'IBM Plex Mono', monospace"
								font-size="13"
								font-weight="700"
								fill={stage.accent}
							>
								STAGE {stage.number}
							</text>
							{#if i === 0}
								<text x="12" y="58" class="svg-stage-title">Look at Raw</text>
								<text x="12" y="76" class="svg-stage-title">Data First</text>
								<text x="12" y="102" class="svg-stage-sub">Plot dots, shapes,</text>
								<text x="12" y="118" class="svg-stage-sub">gaps &amp; outliers</text>
							{:else if i === 1}
								<text x="12" y="58" class="svg-stage-title">Break It to</text>
								<text x="12" y="76" class="svg-stage-title">Understand It</text>
								<text x="12" y="102" class="svg-stage-sub">Drag points &amp;</text>
								<text x="12" y="118" class="svg-stage-sub">crop axes live</text>
							{:else if i === 2}
								<text x="12" y="58" class="svg-stage-title">Simulate</text>
								<text x="12" y="76" class="svg-stage-title">Randomness</text>
								<text x="12" y="102" class="svg-stage-sub">Shuffle &amp; count</text>
								<text x="12" y="118" class="svg-stage-sub">before formulas</text>
							{:else if i === 3}
								<text x="12" y="58" class="svg-stage-title">Check Biases</text>
								<text x="12" y="76" class="svg-stage-title">&amp; Causes</text>
								<text x="12" y="102" class="svg-stage-sub">Spot missing data</text>
								<text x="12" y="118" class="svg-stage-sub">&amp; confounders</text>
							{:else}
								<text x="12" y="58" class="svg-stage-title">Verify in</text>
								<text x="12" y="76" class="svg-stage-title">Python Code</text>
								<text x="12" y="102" class="svg-stage-sub">Optional pandas</text>
								<text x="12" y="118" class="svg-stage-sub">&amp; notebook lab</text>
							{/if}
						</g>

						{#if i < LEARNING_STAGES.length - 1}
							<line
								x1={x + 154}
								y1="91"
								x2={x + 172}
								y2="91"
								stroke="#232f3e"
								stroke-width="2.2"
								marker-end="url(#arrow-ink)"
							/>
						{/if}
					{/each}
				</svg>
			</div>

			<div class="stages-grid">
				{#each LEARNING_STAGES as stage}
					<div class="stage-row" style={`border-left: 5px solid ${stage.accent};`}>
						<div class="stage-head">
							<span class="stage-num" style={`color: ${stage.accent};`}>{stage.number}</span>
							<h3 class="stage-title">{stage.title}</h3>
						</div>
						<p class="stage-question">“{stage.plainQuestion}”</p>
						<p class="stage-body">{stage.summary}</p>
					</div>
				{/each}
			</div>
		</section>

		<hr class="mlu-divider" />

		<!-- SECTION 2: THE 4-ACT ROADMAP (ZERO -> LINEAR REGRESSION) -->
		<section id="roadmap" class="wide-section">
			<h2 class="body-header">The 4-Act Path: Zero &rarr; Linear Regression</h2>
			<p class="body-text">
				Notice the order below: we introduce <strong>how honest charts work first</strong> (Step 01)
				and how averages summarize them (Step 02) <em>before</em> showing how deceptive graphs trick
				the eye (Step 03). Then we build everyday intuition for chance and sampling biases before
				ever touching bell curves, p-values, or fitting a line.
			</p>

			{#if progressStore.hydrated}
				<div class="progress-strip">
					<span class="progress-strip-label">
						YOUR LOCAL PROGRESS: <strong>{completedLiveCount} / {publishedSlugs.length}</strong> LIVE LESSONS COMPLETED
					</span>
					<span class="progress-strip-hint">
						Saved privately in this browser via each lesson’s “Test Your Eye” check-in.
					</span>
				</div>
			{/if}

			<div class="acts-stack">
				{#each CURRICULUM_ACTS as act}
					{@const items = articlesForAct(act.id)}
					<div class="act-block">
						<div class="act-header" style={`border-left: 6px solid ${act.accent};`}>
							<span class="act-kicker" style={`color: ${act.accent};`}>{act.actNumber}</span>
							<h3 class="act-title">{act.title}</h3>
							<p class="act-subtitle">{act.subtitle}</p>
						</div>

						<div class="act-steps">
							{#each items as item (item.slug)}
								<div class="roadmap-item" class:roadmap-item--published={item.status === 'published'}>
									<div class="roadmap-step-col">
										<span class="step-badge" class:step-badge--live={item.status === 'published'}>
											{item.stepOrder === 0 ? 'OPT' : formatStep(item.stepOrder)}
										</span>
										<span
											class="status-label"
											class:status-label--live={item.status === 'published'}
										>
											{#if item.status === 'published' && progressStore.isCompleted(item.slug)}
												&#10003; DONE
											{:else if item.status === 'published'}
												LIVE
											{:else}
												PLANNED
											{/if}
										</span>
									</div>

									<div class="roadmap-body-col">
										<h4 class="roadmap-item-title">
											{#if item.status === 'published'}
												<a href={`${base}/articles/${item.slug}/`}>{item.title}</a>
											{:else}
												{item.title}
											{/if}
										</h4>
										<p class="roadmap-question">Core question: {item.plainQuestion}</p>
										<p class="roadmap-desc">{item.subtitle}</p>
										<p class="roadmap-meta">
											<span><strong>Prereq:</strong> {item.prerequisiteNote}</span>
											{#if item.inspiredBy.length > 0}
												<span class="meta-dot">&middot;</span>
												<span><strong>Books:</strong> {item.inspiredBy.join(', ')}</span>
											{/if}
										</p>
									</div>

									<div class="roadmap-action-col">
										{#if item.status === 'published'}
											<a href={`${base}/articles/${item.slug}/`} class="mlu-btn roadmap-cta">
												Dive In &rarr;
											</a>
										{:else}
											<span class="planned-pill">Coming Next</span>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/each}

				<!-- Handoff Band into the 14 Hosted MLU-Explain ML Essays -->
				<div class="mlu-handoff">
					<div>
						<span class="act-kicker" style="color: #007faa;">NEXT FRONTIER &middot; ALREADY LIVE</span>
						<h3 class="act-title">Ready for Machine Learning? 14 Interactive MLU-Explain Essays</h3>
						<p class="act-subtitle">
							Once Linear Regression feels natural, jump straight into Amazon MLU-Explain’s hosted
							visual essays on Linear &amp; Logistic Regression, Decision Trees, Random Forests,
							Bias–Variance, ROC/AUC, Cross-Validation, and Neural Networks.
						</p>
					</div>
					<a href={`${base}/#mlu-section`} class="mlu-btn roadmap-cta">
						Explore 14 ML Essays &rarr;
					</a>
				</div>
			</div>
		</section>

		<hr class="mlu-divider" />

		<!-- SECTION 3: 5 VISUAL SKEPTIC QUESTIONS -->
		<section id="skeptic-checklist" class="wide-section">
			<h2 class="body-header">5 Questions Before Trusting Any Chart or Stat</h2>
			<p class="body-text">
				You don’t need a PhD to defend yourself against misleading headlines, viral infographics,
				or shaky business dashboards. Keep these five visual sanity checks handy whenever someone
				flashes a number or graph:
			</p>

			<div class="checklist-grid">
				{#each SKEPTIC_CHECKLIST as item}
					<div class="check-card">
						<div class="check-top">
							<span class="check-num">{item.number}</span>
							<h3 class="check-question">{item.question}</h3>
						</div>
						<p class="check-trap">
							<span class="check-tag check-tag--trap">THE TRAP</span>
							{item.trap}
						</p>
						<p class="check-fix">
							<span class="check-tag check-tag--fix">THE CHECK</span>
							{item.fix}
						</p>
					</div>
				{/each}
			</div>
		</section>

		<hr class="mlu-divider" />

		<!-- SECTION 4: CURATED BOOKSHELF (14 BOOKS) -->
		<section id="bookshelf" class="wide-section">
			<h2 class="body-header">Curated Bookshelf ({CURATED_BOOKS.length} Books)</h2>
			<p class="body-text">
				These are the books shaping Awesome Stats &mdash; chosen specifically for
				<strong>visual intuition, honest chart literacy, bias spotting, and simulation-first thinking</strong>.
				Filter by reading level below to find where to start.
			</p>

			<!-- MLU-Explain Style Sharp Tabs -->
			<div class="tier-tabs" role="tablist" aria-label="Filter books by reading level">
				<button
					type="button"
					role="tab"
					aria-selected={selectedTier === 'all'}
					class="tier-tab"
					class:tier-tab--active={selectedTier === 'all'}
					onclick={() => (selectedTier = 'all')}
				>
					All ({tierCounts.all})
				</button>
				{#each BOOK_TIERS as tier}
					<button
						type="button"
						role="tab"
						aria-selected={selectedTier === tier.id}
						class="tier-tab"
						class:tier-tab--active={selectedTier === tier.id}
						onclick={() => (selectedTier = tier.id)}
					>
						{tier.shortLabel} ({tierCounts[tier.id]})
					</button>
				{/each}
			</div>

			{#if selectedTier !== 'all'}
				{@const activeTierObj = BOOK_TIERS.find((t) => t.id === selectedTier)}
				{#if activeTierObj}
					<p class="tier-note">
						<strong>{activeTierObj.label}:</strong> {activeTierObj.subtitle}
					</p>
				{/if}
			{/if}

			<div class="books-list">
				{#each filteredBooks as book (book.id)}
					<article class="book-row">
						<div class="book-head">
							<div class="book-tags">
								<span class={`tier-tag tier-tag--${book.tier}`}>
									{book.tier === 'start-here'
										? 'START HERE'
										: book.tier === 'level-up'
											? 'LEVEL UP'
											: 'GO DEEPER'}
								</span>
								<span class="pillar-tag">{book.pillarLabel.toUpperCase()}</span>
								{#if book.freeOnline}
									<span class="free-tag">FREE ONLINE</span>
								{/if}
							</div>
							<h3 class="book-title">
								{book.title}
								<span class="book-year">({book.year})</span>
							</h3>
							<p class="book-author">by {book.author}</p>
						</div>

						<p class="book-why">{book.whyRead}</p>
						<p class="book-visual">
							<strong>Visual mechanic we borrow:</strong> {book.visualTakeaway}
						</p>

						{#if book.relatedSteps.length > 0}
							<div class="book-links">
								<span class="book-links-label">Maps to:</span>
								{#each book.relatedSteps as rel}
									{#if rel.slug}
										<a href={`${base}/articles/${rel.slug}/`} class="step-link step-link--live">
											{rel.label} &rarr;
										</a>
									{:else if rel.mluSlug}
										<a
											href={`${base}/mlu/${rel.mluSlug}/index.html`}
											data-sveltekit-reload
											class="step-link step-link--mlu"
										>
											{rel.label} &rarr;
										</a>
									{:else}
										<span class="step-link step-link--planned">{rel.label}</span>
									{/if}
								{/each}
							</div>
						{/if}
					</article>
				{/each}
			</div>
		</section>
	</main>

	<Resources
		references={guideReferences}
		nextLesson={{
			label: 'Start Act 1 · Step 01',
			title: 'Reading Charts & Shapes: Your Visual Toolkit',
			href: `${base}/articles/reading-charts-and-shapes/`
		}}
	/>
</div>

<style>
	.guide-page {
		--primary: var(--coral-home);
	}

	.guide-hero {
		max-width: 720px;
		margin: 1.5rem auto 2.5rem;
		padding: 0 1.25rem;
		text-align: center;
	}

	.hero-kicker {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		letter-spacing: 1.5px;
		color: var(--coral-home);
		margin: 0 0 0.75rem;
	}

	#intro-hed {
		font-family: var(--font-heavy);
		font-size: 4.1rem;
		line-height: 1.04;
		letter-spacing: 1.2px;
		color: var(--squidink);
		margin: 0;
		text-transform: uppercase;
	}

	#intro-sub {
		font-family: var(--font-sans);
		font-size: 1.28rem;
		line-height: 1.55;
		color: #465464;
		margin: 1.25rem auto 1.25rem;
		max-width: 620px;
	}

	.hero-meta {
		font-family: var(--font-mono);
		font-size: 13.5px;
		color: var(--squidink);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin: 0;
	}

	.hero-meta a {
		color: var(--squidink);
		font-weight: 600;
		text-decoration: underline;
		text-decoration-color: var(--coral-home);
		text-underline-offset: 3px;
	}

	.meta-sep {
		opacity: 0.4;
	}

	.guide-main {
		padding-bottom: 1rem;
	}

	.prose-section,
	.wide-section {
		padding: 0 1.25rem;
	}

	.mono-inline {
		font-family: var(--font-mono);
		font-weight: 600;
	}

	/* 5-Stage Visual Loop */
	.loop-figure {
		max-width: 960px;
		margin: 2.25rem auto 1.75rem;
		overflow-x: auto;
	}

	.loop-svg {
		display: block;
		width: 100%;
		min-width: 720px;
		height: auto;
	}

	.svg-stage-title {
		font-family: var(--font-heavy);
		font-size: 15px;
		fill: #232f3e;
	}

	.svg-stage-sub {
		font-family: var(--font-sans);
		font-size: 12.5px;
		fill: #465464;
	}

	.stages-grid {
		max-width: 960px;
		margin: 0 auto;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.25rem;
	}

	.stage-row {
		background: var(--white);
		border: 2px solid var(--squidink);
		padding: 1.15rem 1.25rem;
	}

	.stage-head {
		display: flex;
		align-items: baseline;
		gap: 0.6rem;
		margin-bottom: 0.35rem;
	}

	.stage-num {
		font-family: var(--font-mono);
		font-size: 14px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.stage-title {
		font-family: var(--font-heavy);
		font-size: 18px;
		margin: 0;
		color: var(--squidink);
	}

	.stage-question {
		font-family: var(--font-mono);
		font-size: 13.5px;
		color: #465464;
		margin: 0 0 0.55rem;
	}

	.stage-body {
		font-size: 16px;
		line-height: 1.58;
		margin: 0;
		color: var(--squidink);
	}

	/* 4-Act Roadmap */
	.progress-strip {
		max-width: 960px;
		margin: 1.5rem auto 0;
		padding: 0.7rem 1rem;
		background: var(--white);
		border: 2px solid var(--squidink);
		border-left: 6px solid #0f766e;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.4rem 1rem;
	}

	.progress-strip-label {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		color: var(--squidink);
	}

	.progress-strip-hint {
		font-size: 13.5px;
		color: #465464;
	}

	.acts-stack {
		max-width: 960px;
		margin: 2rem auto 0;
		display: flex;
		flex-direction: column;
		gap: 2.25rem;
	}

	.act-block {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.act-header {
		padding: 0.35rem 0 0.35rem 1rem;
	}

	.act-kicker {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		letter-spacing: 1.2px;
		margin-bottom: 0.2rem;
	}

	.act-title {
		font-family: var(--font-heavy);
		font-size: 23px;
		line-height: 1.25;
		margin: 0 0 0.35rem;
		color: var(--squidink);
	}

	.act-subtitle {
		font-size: 16px;
		line-height: 1.55;
		color: #465464;
		margin: 0;
		max-width: 72ch;
	}

	.act-steps {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.roadmap-item {
		display: grid;
		grid-template-columns: 74px 1fr auto;
		gap: 1.1rem;
		align-items: start;
		background: var(--white);
		border: 2px solid rgba(35, 47, 62, 0.35);
		padding: 1.1rem 1.25rem;
	}

	.roadmap-item--published {
		border: 3px solid var(--squidink);
	}

	.roadmap-step-col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
	}

	.step-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 48px;
		height: 36px;
		font-family: var(--font-mono);
		font-size: 15px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		border: 2px solid var(--squidink);
		background: var(--paper);
		color: var(--squidink);
	}

	.step-badge--live {
		background: var(--squidink);
		color: var(--white);
	}

	.status-label {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.8px;
		color: #5b6a7a;
	}

	.status-label--live {
		color: #0f766e;
	}

	.roadmap-item-title {
		font-family: var(--font-heavy);
		font-size: 19px;
		line-height: 1.3;
		margin: 0 0 0.3rem;
		color: var(--squidink);
	}

	.roadmap-item-title a {
		color: var(--squidink);
		text-decoration: underline;
		text-decoration-color: var(--coral-home);
		text-decoration-thickness: 3px;
		text-underline-offset: 3px;
	}

	.roadmap-question {
		font-family: var(--font-mono);
		font-size: 13.5px;
		color: #005276;
		margin: 0 0 0.45rem;
	}

	.roadmap-desc {
		font-size: 15.5px;
		line-height: 1.55;
		color: var(--squidink);
		margin: 0 0 0.55rem;
	}

	.roadmap-meta {
		font-family: var(--font-mono);
		font-size: 12.5px;
		line-height: 1.5;
		color: #465464;
		margin: 0;
	}

	.meta-dot {
		margin: 0 0.35rem;
	}

	.roadmap-action-col {
		display: flex;
		align-items: center;
	}

	.roadmap-cta {
		text-decoration: none;
		white-space: nowrap;
		display: inline-flex;
		align-items: center;
	}

	.planned-pill {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.6px;
		color: #465464;
		border: 1.5px dashed rgba(35, 47, 62, 0.45);
		padding: 6px 10px;
		white-space: nowrap;
	}

	.mlu-handoff {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
		padding: 1.4rem 1.5rem;
		background: var(--white);
		border: 3px solid var(--squidink);
		border-left: 8px solid #007faa;
	}

	/* 5 Skeptic Questions */
	.checklist-grid {
		max-width: 960px;
		margin: 1.75rem auto 0;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.check-card {
		background: var(--white);
		border: 2px solid var(--squidink);
		padding: 1.15rem 1.35rem;
	}

	.check-top {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		margin-bottom: 0.65rem;
	}

	.check-num {
		font-family: var(--font-mono);
		font-size: 14px;
		font-weight: 700;
		padding: 2px 8px;
		background: var(--squidink);
		color: var(--white);
	}

	.check-question {
		font-family: var(--font-heavy);
		font-size: 19px;
		line-height: 1.3;
		margin: 0;
		color: var(--squidink);
	}

	.check-trap,
	.check-fix {
		font-size: 15.5px;
		line-height: 1.55;
		margin: 0.35rem 0 0;
		color: var(--squidink);
	}

	.check-tag {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 700;
		letter-spacing: 0.6px;
		padding: 1px 6px;
		margin-right: 0.45rem;
	}

	.check-tag--trap {
		background: rgba(223, 42, 93, 0.14);
		color: #b51845;
		border: 1px solid #df2a5d;
	}

	.check-tag--fix {
		background: rgba(0, 127, 170, 0.14);
		color: #005276;
		border: 1px solid #007faa;
	}

	/* Curated Bookshelf + Sharp MLU Tabs */
	.tier-tabs {
		max-width: 960px;
		margin: 1.75rem auto 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		border-bottom: 3px solid var(--squidink);
		padding-bottom: 0.75rem;
	}

	.tier-tab {
		font-family: var(--font-mono);
		font-size: 14px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		padding: 8px 14px;
		min-height: 38px;
		border: 2px solid var(--squidink);
		background: var(--white);
		color: var(--squidink);
		border-radius: 0;
		cursor: pointer;
	}

	.tier-tab:hover {
		background: rgba(252, 106, 73, 0.16);
	}

	.tier-tab--active {
		background: var(--squidink);
		color: var(--white);
	}

	.tier-tab--active:hover {
		background: var(--squidink);
	}

	.tier-note {
		max-width: 960px;
		margin: 1rem auto 0;
		font-size: 15.5px;
		color: #465464;
	}

	.books-list {
		max-width: 960px;
		margin: 1.25rem auto 0;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 1.25rem;
	}

	.book-row {
		background: var(--white);
		border: 2px solid var(--squidink);
		padding: 1.2rem 1.3rem;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.book-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.45rem;
	}

	.tier-tag,
	.pillar-tag,
	.free-tag {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.6px;
		padding: 2px 7px;
		border: 1px solid var(--squidink);
	}

	.tier-tag--start-here {
		background: rgba(255, 153, 0, 0.22);
		color: #232f3e;
	}

	.tier-tag--level-up {
		background: rgba(0, 127, 170, 0.16);
		color: #005276;
		border-color: #007faa;
	}

	.tier-tag--go-deeper {
		background: rgba(124, 90, 237, 0.15);
		color: #4b2eb3;
		border-color: #7c5aed;
	}

	.pillar-tag {
		background: var(--paper);
		color: #465464;
		border-color: rgba(35, 47, 62, 0.35);
	}

	.free-tag {
		background: rgba(15, 118, 110, 0.14);
		color: #0f766e;
		border-color: #0f766e;
	}

	.book-title {
		font-family: var(--font-heavy);
		font-size: 19px;
		line-height: 1.25;
		margin: 0;
		color: var(--squidink);
	}

	.book-year {
		font-family: var(--font-mono);
		font-size: 13px;
		font-weight: 400;
		color: #5b6a7a;
	}

	.book-author {
		font-family: var(--font-mono);
		font-size: 13px;
		color: #465464;
		margin: 0.2rem 0 0;
	}

	.book-why {
		font-size: 15.5px;
		line-height: 1.56;
		margin: 0;
		color: var(--squidink);
	}

	.book-visual {
		font-size: 14.5px;
		line-height: 1.5;
		margin: 0;
		padding: 0.55rem 0.7rem;
		background: var(--paper);
		border-left: 3px solid var(--coral-home);
		color: #232f3e;
	}

	.book-links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.45rem;
		margin-top: auto;
		padding-top: 0.35rem;
	}

	.book-links-label {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		color: #465464;
	}

	.step-link {
		font-family: var(--font-mono);
		font-size: 12px;
		padding: 3px 7px;
		border: 1px solid rgba(35, 47, 62, 0.35);
		text-decoration: none;
	}

	.step-link--live {
		background: rgba(252, 106, 73, 0.15);
		border-color: var(--squidink);
		color: var(--squidink);
		font-weight: 700;
	}

	.step-link--mlu {
		background: rgba(0, 127, 170, 0.12);
		border-color: #007faa;
		color: #005276;
		font-weight: 700;
	}

	.step-link--planned {
		background: var(--paper);
		color: #5b6a7a;
	}

	@media screen and (max-width: 820px) {
		#intro-hed {
			font-size: 2.65rem;
		}

		.stages-grid,
		.books-list {
			grid-template-columns: 100%;
		}

		.roadmap-item {
			grid-template-columns: 1fr;
			gap: 0.75rem;
		}

		.roadmap-step-col {
			flex-direction: row;
			justify-content: flex-start;
		}

		.mlu-handoff {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
