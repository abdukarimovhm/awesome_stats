<script lang="ts">
	import type { ArticleMeta } from '$lib/data/articles';

	let {
		type,
		title,
		accent
	}: { type: ArticleMeta['previewType']; title: string; accent: string } = $props();
</script>

<!-- MLU-Explain style crisp editorial article thumbnail: paper bg, bold uppercase title, direct D3-style chart graphic -->
<svg viewBox="0 0 460 250" class="thumb-svg" role="img" aria-label={`${title} thumbnail`}>
	<rect width="460" height="250" fill="#f1f3f3" />

	<!-- Subtle dashed grid matching Scatterplot.svelte -->
	<g stroke="#000000" stroke-dasharray="4" opacity="0.08">
		{#each [60, 120, 180, 240, 300, 360, 420] as gx}
			<line x1={gx} y1="68" x2={gx} y2="222" />
		{/each}
		{#each [85, 130, 175, 220] as gy}
			<line x1="28" y1={gy} x2="432" y2={gy} />
		{/each}
	</g>

	<!-- Top bold MLU-style title banner -->
	<text
		x="28"
		y="44"
		font-family="'Archivo Black', sans-serif"
		font-size="22"
		fill="#232f3e"
		letter-spacing="0.8"
	>
		{title.toUpperCase()}
	</text>
	<line x1="28" y1="53" x2="112" y2="53" stroke={accent} stroke-width="4" />

	{#if type === 'descriptive'}
		<!-- Axis -->
		<line x1="36" y1="162" x2="424" y2="162" stroke="#232f3e" stroke-width="1.4" />
		<!-- Stacked cluster dots -->
		{#each [
			[72, 150],
			[90, 150],
			[108, 150],
			[108, 134],
			[126, 150],
			[126, 134],
			[126, 118],
			[144, 150],
			[144, 134],
			[162, 150],
			[162, 134],
			[180, 150],
			[198, 150]
		] as [cx, cy]}
			<circle {cx} {cy} r="6.5" fill="#ff9900" stroke="#232f3e" stroke-width="1.2" />
		{/each}
		<!-- Highlighted Outlier on right -->
		<line x1="176" y1="150" x2="392" y2="150" stroke="#df2a5d" stroke-width="2" stroke-dasharray="4 3" />
		<circle cx="392" cy="150" r="8" fill="#df2a5d" stroke="#232f3e" stroke-width="1.5" />
		<text
			x="392"
			y="130"
			text-anchor="middle"
			font-family="'IBM Plex Mono', monospace"
			font-size="11"
			font-weight="700"
			fill="#df2a5d"
		>
			OUTLIER
		</text>

		<!-- Median solid line & Mean dashed line -->
		<line x1="132" y1="78" x2="132" y2="215" stroke="#007faa" stroke-width="2.8" />
		<line x1="176" y1="78" x2="176" y2="215" stroke="#df2a5d" stroke-width="2.4" stroke-dasharray="5 3" />
		<text x="126" y="92" text-anchor="end" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="700" fill="#007faa">
			MEDIAN
		</text>
		<text x="182" y="92" text-anchor="start" font-family="'IBM Plex Mono', monospace" font-size="11" font-weight="700" fill="#df2a5d">
			MEAN
		</text>

		<!-- Boxplot below -->
		<line x1="72" y1="196" x2="198" y2="196" stroke="#232f3e" stroke-width="2" />
		<line x1="72" y1="186" x2="72" y2="206" stroke="#232f3e" stroke-width="2" />
		<line x1="198" y1="186" x2="198" y2="206" stroke="#232f3e" stroke-width="2" />
		<rect x="106" y="182" width="58" height="28" fill="#7c5aed" fill-opacity="0.22" stroke="#232f3e" stroke-width="2" />
		<line x1="132" y1="182" x2="132" y2="210" stroke="#007faa" stroke-width="3" />
		<circle cx="392" cy="196" r="5" fill="#df2a5d" stroke="#232f3e" stroke-width="1.2" />
	{:else if type === 'clt'}
		<!-- Left: Skewed Population -->
		<line x1="36" y1="210" x2="180" y2="210" stroke="#232f3e" stroke-width="1.4" />
		<g fill="#ff9900" stroke="#232f3e" stroke-width="1">
			<rect x="44" y="102" width="18" height="108" />
			<rect x="66" y="138" width="18" height="72" />
			<rect x="88" y="164" width="18" height="46" />
			<rect x="110" y="182" width="18" height="28" />
			<rect x="132" y="194" width="18" height="16" />
			<rect x="154" y="202" width="18" height="8" />
		</g>
		<!-- Arrow -->
		<path d="M 192 155 L 230 155 M 222 148 L 231 155 L 222 162" stroke="#232f3e" stroke-width="2.5" fill="none" />
		<!-- Right: Bell Curve -->
		<line x1="244" y1="210" x2="424" y2="210" stroke="#232f3e" stroke-width="1.4" />
		<g fill="#007faa" fill-opacity="0.35" stroke="#232f3e" stroke-width="1">
			<rect x="266" y="190" width="16" height="20" />
			<rect x="284" y="160" width="16" height="50" />
			<rect x="302" y="122" width="16" height="88" />
			<rect x="320" y="96" width="16" height="114" />
			<rect x="338" y="118" width="16" height="92" />
			<rect x="356" y="158" width="16" height="52" />
			<rect x="374" y="188" width="16" height="22" />
		</g>
		<path
			d="M 248 210 C 282 208, 302 90, 328 90 C 354 90, 374 208, 412 210"
			fill="none"
			stroke="#df2a5d"
			stroke-width="3"
		/>
	{:else}
		<!-- Generic crisp stat graphic for planned articles -->
		<line x1="40" y1="205" x2="420" y2="205" stroke="#232f3e" stroke-width="1.5" />
		<path
			d="M 55 205 C 120 205, 165 95, 230 95 C 295 95, 340 205, 405 205"
			fill={accent}
			fill-opacity="0.18"
			stroke="#232f3e"
			stroke-width="2.5"
		/>
	{/if}
</svg>

<style>
	.thumb-svg {
		display: block;
		width: 100%;
		height: auto;
		border: 1px solid #232f3e;
	}
</style>
