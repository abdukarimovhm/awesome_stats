<script lang="ts">
	export interface ReferenceItem {
		label: string;
		href: string;
		detail: string;
	}

	interface Props {
		references?: ReferenceItem[];
		nextLesson?: { title: string; href: string; label?: string } | null;
	}

	let { references = [], nextLesson = null }: Props = $props();
</script>

<section id="resources">
	<div class="resources-inner">
		{#if nextLesson}
			<div class="next-banner">
				<span class="next-kicker">{nextLesson.label ?? 'Up Next'}</span>
				<a class="next-link" href={nextLesson.href}>{nextLesson.title} &rarr;</a>
			</div>
		{/if}

		<h3 class="body-header resources-header">References + Open Source</h3>
		<p class="body-text resources-intro">
			This visual essay is directly inspired by the scrollytelling craft of Amazon's MLU-Explain and
			built on the following references and open-source tools:
		</p>

		<div class="resource-list">
			{#each references as ref}
				<p class="resource-item">
					<a class="on-end" href={ref.href} target="_blank" rel="noreferrer">{ref.label}</a><br />
					<span>{ref.detail}</span>
				</p>
			{/each}

			<p class="resource-item">
				<a class="on-end" href="https://mlu-explain.github.io/" target="_blank" rel="noreferrer">
					MLU-Explain (Amazon Machine Learning University)
				</a><br />
				<span>
					Design &amp; scrollytelling inspiration —
					<a
						class="on-end"
						href="https://github.com/aws-samples/aws-mlu-explain"
						target="_blank"
						rel="noreferrer">aws-samples/aws-mlu-explain</a
					> (MIT-0 code / CC-BY-SA-4.0 docs)
				</span>
			</p>

			<p class="resource-item">
				<a class="on-end" href="https://seeing-theory.brown.edu/" target="_blank" rel="noreferrer">
					Seeing Theory (Brown University)
				</a><br />
				<span>Visual introduction to probability and statistics</span>
			</p>

			<p class="resource-item">
				<a class="on-end" href="https://d3js.org/" target="_blank" rel="noreferrer">D3.js</a>,
				<a class="on-end" href="https://katex.org/" target="_blank" rel="noreferrer">KaTeX</a>,
				<a class="on-end" href="https://svelte.dev/" target="_blank" rel="noreferrer">Svelte</a>,
				<a class="on-end" href="https://pandas.pydata.org/" target="_blank" rel="noreferrer"
					>pandas</a
				>
				&amp;
				<a class="on-end" href="https://pyodide.org/" target="_blank" rel="noreferrer">Pyodide</a
				><br />
				<span>Open-source visualization, math, and in-browser WebAssembly Python stack</span>
			</p>
		</div>
	</div>
</section>

<style>
	#resources {
		margin-top: 5rem;
		background-color: var(--primary);
		color: var(--white);
		padding: 3rem 0 4.5rem;
	}

	.resources-inner {
		width: 100%;
	}

	.next-banner {
		max-width: var(--max-width);
		margin: 0 auto 2rem;
		padding: 1rem 1.25rem;
		border: 3px solid var(--squidink);
		background: var(--white);
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.next-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 1.5px;
		color: var(--squidink);
		opacity: 0.7;
	}

	.next-link {
		font-family: var(--font-heavy);
		font-size: 20px;
		color: var(--squidink);
		text-decoration: underline;
		text-decoration-color: var(--primary);
		text-decoration-thickness: 3px;
	}

	.resources-header {
		color: var(--white);
		text-decoration-color: var(--squidink);
		padding-top: 1rem;
	}

	.resources-intro {
		color: var(--white);
		margin-bottom: 1.5rem;
	}

	.resource-list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.resource-item {
		max-width: var(--max-width);
		width: 100%;
		margin: 0 auto;
		text-align: left;
		font-size: 16.5px;
		line-height: 1.6em;
		font-family: var(--font-sans);
		color: var(--white);
	}

	a.on-end {
		text-decoration: underline;
		color: var(--white);
		font-family: var(--font-heavy);
	}

	a.on-end:hover {
		background-color: var(--squidink);
		color: var(--white);
		text-decoration: none;
	}

	@media screen and (max-width: 950px) {
		.next-banner,
		.resource-item {
			max-width: 90%;
		}
	}
</style>
