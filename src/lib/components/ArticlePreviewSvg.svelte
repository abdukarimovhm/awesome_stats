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

	{#if type === 'pandas-intro'}
		<!-- Visual DataFrame -> Split-Apply-Combine thumbnail -->
		<!-- Left: Mini DataFrame with Index + Boolean Mask + NaN -->
		<rect x="28" y="76" width="168" height="140" fill="#ffffff" stroke="#232f3e" stroke-width="2" />
		<rect x="28" y="76" width="168" height="24" fill="#232f3e" />
		<text x="38" y="92" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" fill="#ffffff">
			idx  dept   sal   bon
		</text>
		{#each [
			{ y: 100, dept: '#2074d5', hi: true, nan: false },
			{ y: 123, dept: '#007faa', hi: true, nan: false },
			{ y: 146, dept: '#7c5aed', hi: false, nan: true },
			{ y: 169, dept: '#2074d5', hi: true, nan: false },
			{ y: 192, dept: '#007faa', hi: false, nan: false }
		] as row, idx}
			<rect x="28" y={row.y} width="26" height="23" fill="#eef1f7" stroke="#cfd6d8" stroke-width="0.8" />
			<rect
				x="54"
				y={row.y}
				width="142"
				height="23"
				fill={row.hi ? 'rgba(32,116,213,0.1)' : '#ffffff'}
				stroke="#cfd6d8"
				stroke-width="0.8"
			/>
			<text x="41" y={row.y + 15} text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="#5b43c9">
				{idx}
			</text>
			<rect x="64" y={row.y + 7} width="9" height="9" fill={row.dept} stroke="#232f3e" stroke-width="0.8" />
			<rect x="82" y={row.y + 8} width="32" height="6" fill="#232f3e" opacity={row.hi ? 0.75 : 0.25} />
			<rect x="122" y={row.y + 8} width="26" height="6" fill="#232f3e" opacity={row.hi ? 0.75 : 0.25} />
			{#if row.nan}
				<text x="172" y={row.y + 15} text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="9.5" font-weight="700" fill="#df2a5d">
					NaN
				</text>
			{:else}
				<rect x="158" y={row.y + 8} width="24" height="6" fill="#007faa" opacity={row.hi ? 0.7 : 0.25} />
			{/if}
		{/each}

		<!-- Arrow: groupby().agg() -->
		<path d="M 208 146 L 254 146 M 246 139 L 255 146 L 246 153" stroke="#232f3e" stroke-width="2.5" fill="none" />
		<text x="231" y="135" text-anchor="middle" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="#2074d5">
			.groupby()
		</text>

		<!-- Right: Combined Group Summary + Horizontal Bars -->
		<rect x="266" y="88" width="164" height="118" fill="#ffffff" stroke="#232f3e" stroke-width="2" />
		<rect x="266" y="88" width="164" height="22" fill="#2074d5" />
		<text x="276" y="103" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" fill="#ffffff">
			dept        mean($k)
		</text>
		{#each [
			{ y: 126, label: 'Eng', w: 92, color: '#2074d5' },
			{ y: 154, label: 'Prod', w: 78, color: '#007faa' },
			{ y: 182, label: 'Des', w: 66, color: '#7c5aed' }
		] as g}
			<text x="276" y={g.y + 8} font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" fill="#232f3e">
				{g.label}
			</text>
			<rect x="316" y={g.y - 3} width={g.w} height="14" fill={g.color} stroke="#232f3e" stroke-width="1" />
		{/each}
	{:else if type === 'descriptive'}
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
	{:else if type === 'charts-intro'}
		<!-- 3-panel visual chart toolkit preview: Bar, Histogram, Scatter -->
		<rect x="28" y="84" width="122" height="130" fill="#ffffff" stroke="#232f3e" stroke-width="1.8" />
		<text x="38" y="102" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="#232f3e">BARS</text>
		<rect x="42" y="154" width="22" height="46" fill="#ff9900" stroke="#232f3e" stroke-width="1" />
		<rect x="74" y="124" width="22" height="76" fill="#2074d5" stroke="#232f3e" stroke-width="1" />
		<rect x="106" y="140" width="22" height="60" fill="#007faa" stroke="#232f3e" stroke-width="1" />

		<rect x="169" y="84" width="122" height="130" fill="#ffffff" stroke="#232f3e" stroke-width="1.8" />
		<text x="179" y="102" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="#232f3e">HISTOGRAM</text>
		<rect x="184" y="176" width="16" height="24" fill="#ff9900" fill-opacity="0.7" stroke="#232f3e" stroke-width="1" />
		<rect x="200" y="148" width="16" height="52" fill="#ff9900" fill-opacity="0.7" stroke="#232f3e" stroke-width="1" />
		<rect x="216" y="122" width="16" height="78" fill="#ff9900" fill-opacity="0.7" stroke="#232f3e" stroke-width="1" />
		<rect x="232" y="138" width="16" height="62" fill="#ff9900" fill-opacity="0.7" stroke="#232f3e" stroke-width="1" />
		<rect x="248" y="168" width="16" height="32" fill="#ff9900" fill-opacity="0.7" stroke="#232f3e" stroke-width="1" />

		<rect x="310" y="84" width="122" height="130" fill="#ffffff" stroke="#232f3e" stroke-width="1.8" />
		<text x="320" y="102" font-family="'IBM Plex Mono', monospace" font-size="10" font-weight="700" fill="#232f3e">SCATTER</text>
		{#each [[332, 188], [346, 174], [358, 166], [372, 152], [386, 140], [404, 126], [414, 118]] as [cx, cy]}
			<circle {cx} {cy} r="5" fill="#7c5aed" stroke="#232f3e" stroke-width="1.1" />
		{/each}
	{:else if type === 'chart-lies'}
		<!-- Split honest vs truncated baseline preview -->
		<rect x="28" y="82" width="184" height="134" fill="#ffffff" stroke="#232f3e" stroke-width="1.8" />
		<text x="40" y="100" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" fill="#007faa">HONEST (Y FROM 0)</text>
		<rect x="64" y="120" width="38" height="82" fill="#007faa" fill-opacity="0.45" stroke="#232f3e" stroke-width="1.2" />
		<rect x="130" y="116" width="38" height="86" fill="#007faa" stroke="#232f3e" stroke-width="1.2" />

		<rect x="244" y="82" width="188" height="134" fill="#ffffff" stroke="#df2a5d" stroke-width="2" />
		<text x="256" y="100" font-family="'IBM Plex Mono', monospace" font-size="10.5" font-weight="700" fill="#df2a5d">CROPPED (LIE FACTOR 6×)</text>
		<rect x="280" y="182" width="38" height="20" fill="#df2a5d" fill-opacity="0.45" stroke="#232f3e" stroke-width="1.2" />
		<rect x="346" y="116" width="38" height="86" fill="#df2a5d" stroke="#232f3e" stroke-width="1.2" />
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
