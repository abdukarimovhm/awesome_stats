<script lang="ts">
	interface Props {
		/** `sm`: one line, low solid bars. `lg`: two lines, full-height histogram. */
		size?: 'sm' | 'lg';
	}

	let { size = 'sm' }: Props = $props();

	/** Bar heights in em, one per letter of STATS */
	const BARS = {
		sm: [0.2, 0.34, 0.58, 0.46, 0.27],
		lg: [0.34, 0.66, 1.12, 0.84, 0.46]
	};
</script>

<!-- Color with `color` (letters) and `--wordmark-bar` (bars) on the parent. -->
<span class="sr-only">Awesome Stats</span>
<span class={`wordmark ${size}`} aria-hidden="true">
	<span>AWESOME</span>
	<span class="stats"
		>{#each 'STATS' as letter, i}<span class="bar" style={`--bar-height: ${BARS[size][i]}em;`}
				>{letter}</span
			>{/each}</span
	>
</span>

<style>
	.wordmark {
		display: inline-flex;
		gap: 0 0.5em;
		font-family: var(--font-heavy);
		font-weight: 400;
		line-height: 1.12;
		letter-spacing: 0.02em;
		text-transform: none;
		white-space: nowrap;
	}

	.wordmark.lg {
		flex-direction: column;
		letter-spacing: 0.01em;
	}

	.bar {
		position: relative;
		display: inline-block;
		isolation: isolate;
	}

	.bar::before {
		content: '';
		position: absolute;
		z-index: -1;
		left: 0.02em;
		right: 0.02em;
		bottom: -0.14em;
		height: var(--bar-height);
		/* Tint the accent so dark blues and reds don't swallow the ink letters */
		background: color-mix(in srgb, var(--wordmark-bar, var(--coral-home)) 60%, white);
	}

	.lg .bar::before {
		bottom: -0.1em;
	}
</style>
