<script lang="ts">
	/**
	 * Deterministic viewport-focal Scrollytelling component (Svelte 5).
	 * Combines IntersectionObserver with a rAF-throttled passive scroll/resize listener
	 * so step activation works reliably at any scroll speed and never stalls on uneven step heights.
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
		increments = 20,
		children
	}: Props = $props();

	let container: HTMLDivElement | undefined = $state();

	onMount(() => {
		if (!container) return;

		let nodes = Array.from(container.querySelectorAll<HTMLElement>(':scope > [data-step]'));
		if (nodes.length === 0) {
			nodes = Array.from(container.querySelectorAll<HTMLElement>(':scope > .step'));
		}
		if (nodes.length === 0) return;

		const stepNumberFor = (node: HTMLElement, index: number): number => {
			if (node.dataset.step !== undefined) {
				const parsed = Number(node.dataset.step);
				if (!Number.isNaN(parsed)) return parsed;
			}
			return index;
		};

		let rafId: number | null = null;

		const updateActiveStep = () => {
			rafId = null;
			const vh = window.innerHeight || 800;
			const focalY = vh * 0.45 + top - bottom;

			// 1. Prefer the step whose box currently spans the viewport focal line
			for (let i = 0; i < nodes.length; i++) {
				const rect = nodes[i].getBoundingClientRect();
				if (rect.top <= focalY && rect.bottom >= focalY) {
					const next = stepNumberFor(nodes[i], i);
					if (value !== next) value = next;
					return;
				}
			}

			// 2. Otherwise clamp to first step if above scrolly, last step if below,
			//    or nearest step center if between steps.
			const firstRect = nodes[0].getBoundingClientRect();
			if (firstRect.top > focalY) {
				const firstVal = stepNumberFor(nodes[0], 0);
				if (value !== firstVal) value = firstVal;
				return;
			}

			const lastIdx = nodes.length - 1;
			const lastRect = nodes[lastIdx].getBoundingClientRect();
			if (lastRect.bottom < focalY) {
				const lastVal = stepNumberFor(nodes[lastIdx], lastIdx);
				if (value !== lastVal) value = lastVal;
				return;
			}

			let bestIdx = 0;
			let bestDist = Infinity;
			for (let i = 0; i < nodes.length; i++) {
				const rect = nodes[i].getBoundingClientRect();
				const mid = (rect.top + rect.bottom) / 2;
				const dist = Math.abs(mid - focalY);
				if (dist < bestDist) {
					bestDist = dist;
					bestIdx = i;
				}
			}
			const bestVal = stepNumberFor(nodes[bestIdx], bestIdx);
			if (value !== bestVal) value = bestVal;
		};

		const scheduleUpdate = () => {
			if (rafId !== null) return;
			rafId = window.requestAnimationFrame(updateActiveStep);
		};

		const threshold: number[] = [];
		for (let i = 0; i <= increments; i++) {
			threshold.push(i / increments);
		}

		const observer = new IntersectionObserver(scheduleUpdate, {
			root: null,
			threshold
		});
		for (const node of nodes) {
			observer.observe(node);
		}

		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate, { passive: true });

		// Initial sync (handles reloads mid-page)
		updateActiveStep();

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', scheduleUpdate);
			window.removeEventListener('resize', scheduleUpdate);
			if (rafId !== null) window.cancelAnimationFrame(rafId);
		};
	});
</script>

<div bind:this={container}>
	{@render children()}
</div>
