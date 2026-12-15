<script lang="ts">
	/**
	 * Ratio-based "most in view" Scrollytelling component
	 * Adapted to Svelte 5 from Russell Goldenberg's Scrolly.svelte used in aws-mlu-explain.
	 */
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';

	interface Props {
		value?: number;
		top?: number;
		bottom?: number;
		increments?: number;
		children: Snippet;
	}

	let {
		value = $bindable(0),
		top = 0,
		bottom = 0,
		increments = 100,
		children
	}: Props = $props();

	let container: HTMLDivElement | undefined = $state();

	onMount(() => {
		if (!container) return;
		const nodes = Array.from(container.querySelectorAll<HTMLElement>(':scope > [data-step]'));
		if (nodes.length === 0) return;

		const threshold: number[] = [];
		for (let i = 0; i <= increments; i++) {
			threshold.push(i / increments);
		}

		const ratios = new Array<number>(nodes.length).fill(0);
		const observers: IntersectionObserver[] = [];

		const mostInView = () => {
			let maxRatio = 0;
			let maxIndex = 0;
			for (let i = 0; i < ratios.length; i++) {
				if (ratios[i] > maxRatio) {
					maxRatio = ratios[i];
					maxIndex = i;
				}
			}
			if (maxRatio > 0) {
				const parsed = Number(nodes[maxIndex].dataset.step);
				value = Number.isNaN(parsed) ? maxIndex : parsed;
			}
		};

		const rootMargin = `${top ? top * -1 : 0}px 0px ${bottom ? bottom * -1 : 0}px 0px`;

		nodes.forEach((node, index) => {
			const io = new IntersectionObserver(
				(entries) => {
					ratios[index] = entries[0]?.intersectionRatio ?? 0;
					mostInView();
				},
				{ root: null, rootMargin, threshold }
			);
			io.observe(node);
			observers.push(io);
		});

		return () => {
			for (const io of observers) io.disconnect();
		};
	});
</script>

<div bind:this={container}>
	{@render children()}
</div>
