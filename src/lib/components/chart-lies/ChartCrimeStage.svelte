<script lang="ts">
	import * as d3 from 'd3';
	import {
		BINNING_SAMPLE,
		DUAL_AXIS_SERIES,
		NOISY_METRIC_36M,
		RETENTION_QUARTERS,
		computeBubbleMetrics,
		computeCherryPickMetrics,
		computeDualAxisCorrelation,
		computeTruncatedMetrics,
		type CrimeMode
	} from '$lib/stats/chartLies';
	import { buildHistogramBins } from '$lib/stats/chartsIntro';

	interface Props {
		mode: CrimeMode;
		yMin?: number;
		bubbleRatio?: number;
		bubbleScaleBy?: 'area' | 'radius';
		rightStretch?: number;
		rightShift?: number;
		startMonth?: number;
		endMonth?: number;
		binCount?: number;
	}

	let {
		mode,
		yMin = 92,
		bubbleRatio = 2.0,
		bubbleScaleBy = 'radius',
		rightStretch = 1.0,
		rightShift = 0,
		startMonth = 17,
		endMonth = 26,
		binCount = 4
	}: Props = $props();

	const width = 640;
	const height = 400;
	const margin = { top: 52, right: 54, bottom: 56, left: 60 };
	const innerW = width - margin.left - margin.right;
	const innerH = height - margin.top - margin.bottom;

	// 1. Truncated Axis
	const trunc = $derived(computeTruncatedMetrics(yMin));
	const xTrunc = $derived(
		d3
			.scaleBand()
			.domain(RETENTION_QUARTERS.map((d) => d.quarter))
			.range([0, innerW])
			.padding(0.32)
	);
	const yTrunc = $derived(d3.scaleLinear().domain([trunc.yMin, 100]).range([innerH, 0]));

	// 2. Bubble Area vs Radius
	const bubble = $derived(computeBubbleMetrics(bubbleRatio, bubbleScaleBy));
	const baseRadius = 32;
	const radiusB = $derived(
		bubbleScaleBy === 'radius'
			? Math.min(118, baseRadius * bubbleRatio)
			: Math.min(118, baseRadius * Math.sqrt(bubbleRatio))
	);

	// 3. Dual-Axis Spurious Correlation
	const dualR = computeDualAxisCorrelation();
	const xDual = $derived(d3.scaleLinear().domain([1, 12]).range([0, innerW]));
	const yLeft = $derived(d3.scaleLinear().domain([30, 80]).range([innerH, 0]));
	const yRight = $derived.by(() => {
		const center = 235 + rightShift;
		const halfSpan = 60 / Math.max(0.4, rightStretch);
		return d3.scaleLinear().domain([center - halfSpan, center + halfSpan]).range([innerH, 0]);
	});
	const leftLinePath = $derived(
		d3
			.line<(typeof DUAL_AXIS_SERIES)[number]>()
			.x((d) => xDual(d.monthIdx))
			.y((d) => yLeft(d.arcadeTokens))(DUAL_AXIS_SERIES) ?? ''
	);
	const rightLinePath = $derived(
		d3
			.line<(typeof DUAL_AXIS_SERIES)[number]>()
			.x((d) => xDual(d.monthIdx))
			.y((d) => yRight(d.libraryBooks))(DUAL_AXIS_SERIES) ?? ''
	);

	// 4. Cherry-Picked Time Window
	const cherry = $derived(computeCherryPickMetrics(startMonth, endMonth));
	const xCherryFull = $derived(d3.scaleLinear().domain([1, 36]).range([0, innerW]));
	const yCherry = $derived(d3.scaleLinear().domain([75, 125]).range([innerH, 0]));
	const fullLinePath = $derived(
		d3
			.line<(typeof NOISY_METRIC_36M)[number]>()
			.x((d) => xCherryFull(d.month))
			.y((d) => yCherry(d.value))(NOISY_METRIC_36M) ?? ''
	);
	const slicedPoints = $derived(
		NOISY_METRIC_36M.filter((d) => d.month >= cherry.startMonth && d.month <= cherry.endMonth)
	);
	const slicedLinePath = $derived(
		d3
			.line<(typeof NOISY_METRIC_36M)[number]>()
			.x((d) => xCherryFull(d.month))
			.y((d) => yCherry(d.value))(slicedPoints) ?? ''
	);

	// 5. Histogram Binning Illusion
	const binItems = $derived(buildHistogramBins(BINNING_SAMPLE, binCount));
	const xBin = $derived(d3.scaleLinear().domain([10, 82]).range([0, innerW]));
	const yBin = $derived.by(() => {
		const maxC = Math.max(2, ...binItems.map((b) => b.count));
		return d3.scaleLinear().domain([0, maxC + 1]).range([innerH, 0]).nice();
	});
	const emptyGapBins = $derived(binItems.filter((b) => b.count === 0).length);

	// Integrity Banner Badge
	const banner = $derived.by(() => {
		if (mode === 'truncated-axis') {
			const honest = trunc.lieFactor <= 1.05;
			return {
				honest,
				title: honest
					? `HONEST BASELINE · LIE FACTOR ${trunc.lieFactor.toFixed(1)}×`
					: `${trunc.verdict} · LIE FACTOR ${trunc.lieFactor.toFixed(1)}×`,
				detail: `Real gain: +${trunc.dataPctChange.toFixed(1)}% · Visual bar jump: +${trunc.visualPctChange.toFixed(0)}%`
			};
		}
		if (mode === 'area-radius') {
			const honest = bubbleScaleBy === 'area';
			return {
				honest,
				title: honest
					? `HONEST AREA SCALING · LIE FACTOR 1.0×`
					: `SQUARED RADIUS TRAP · LIE FACTOR ${bubble.lieFactor.toFixed(1)}×`,
				detail: `Real value: ${bubble.ratio.toFixed(1)}× · Visual circle area: ${bubble.visualAreaRatio.toFixed(1)}×`
			};
		}
		if (mode === 'dual-axis') {
			const distorted = Math.abs(rightStretch - 1) > 0.25 || Math.abs(rightShift) > 10;
			return {
				honest: !distorted,
				title: `TRUE CORRELATION r = ${dualR.toFixed(2)} (WEAK / UNRELATED)`,
				detail: distorted
					? 'Two independent axes stretched to fake visual overlap!'
					: 'Drag stretch/shift sliders to force unrelated lines together.'
			};
		}
		if (mode === 'cherry-pick') {
			const isFull = cherry.startMonth <= 2 && cherry.endMonth >= 35;
			return {
				honest: isFull,
				title: cherry.headline,
				detail: `Selected M${cherry.startMonth}–M${cherry.endMonth}: ${cherry.windowPctChange >= 0 ? '+' : ''}${cherry.windowPctChange.toFixed(1)}% vs. Full 36m: +${cherry.fullPctChange.toFixed(1)}%`
			};
		}
		const hidesGap = emptyGapBins === 0;
		return {
			honest: !hidesGap && binCount <= 12,
			title: hidesGap
				? `TOO FEW BINS (${binCount}) · TWO-PEAK GAP HIDDEN!`
				: binCount > 12
					? `NOISY OVER-BINNING (${binCount} BINS)`
					: `CLEAR BIMODAL SHAPE (${binCount} BINS)`,
			detail: `Same 36 points · Empty valley bins visible: ${emptyGapBins}`
		};
	});
</script>

<div class="crime-stage">
	<!-- Top Integrity Banner -->
	<div class="integrity-bar" class:integrity-bar--honest={banner.honest}>
		<span class="integrity-title">{banner.title}</span>
		<span class="integrity-detail">{banner.detail}</span>
	</div>

	<svg viewBox={`0 0 ${width} ${height}`} class="mlu-svg crime-svg" role="img" aria-label={`Interactive ${mode} chart distortion demo`}>
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			{#if mode === 'truncated-axis'}
				<!-- Gridlines -->
				{#each yTrunc.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yTrunc(t)} y2={yTrunc(t)} />
					<text class="axis-text" x="-10" y={yTrunc(t) + 4} text-anchor="end">{t}%</text>
				{/each}

				<!-- Bars -->
				{#each RETENTION_QUARTERS as d}
					{@const bx = xTrunc(d.quarter) ?? 0}
					{@const bw = xTrunc.bandwidth()}
					{@const by = yTrunc(d.retention)}
					{@const bh = Math.max(2, innerH - by)}
					<rect
						x={bx}
						y={by}
						width={bw}
						height={bh}
						fill={trunc.lieFactor > 1.05 ? '#df2a5d' : '#007faa'}
						fill-opacity="0.82"
						stroke="#232f3e"
						stroke-width="2"
					/>
					<text x={bx + bw / 2} y={by - 8} text-anchor="middle" class="axis-text" font-weight="700">
						{d.retention.toFixed(1)}%
					</text>
					<text x={bx + bw / 2} y={innerH + 22} text-anchor="middle" class="axis-text">
						{d.quarter}
					</text>
				{/each}

				<!-- Baseline Indicator -->
				<line
					x1="0"
					x2={innerW}
					y1={innerH}
					y2={innerH}
					stroke={trunc.yMin > 0 ? '#df2a5d' : '#007faa'}
					stroke-width="3"
				/>
				<!-- Non-overlapping baseline badge in top margin -->
				{@const isHonestBase = trunc.yMin === 0}
				{@const badgeW = isHonestBase ? 214 : 168}
				<g transform={`translate(${innerW - badgeW}, -42)`}>
					<rect
						x="0"
						y="0"
						width={badgeW}
						height="24"
						rx="2"
						fill={isHonestBase ? 'rgba(0, 127, 170, 0.1)' : 'rgba(223, 42, 93, 0.1)'}
						stroke={isHonestBase ? '#007faa' : '#df2a5d'}
						stroke-width="1.5"
					/>
					<line
						x1="10"
						x2="24"
						y1="12"
						y2="12"
						stroke={isHonestBase ? '#007faa' : '#df2a5d'}
						stroke-width="3"
					/>
					<text
						class="baseline-badge-text"
						class:baseline-badge-text--cropped={!isHonestBase}
						x="32"
						y="16"
					>
						{isHonestBase ? 'BASELINE = 0% (HONEST)' : `CROPPED AT ${trunc.yMin.toFixed(0)}%`}
					</text>
				</g>

				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />
				<text class="axis-label" x={innerW / 2} y={innerH + 46} text-anchor="middle">
					QUARTERLY CUSTOMER RETENTION
				</text>
			{:else if mode === 'area-radius'}
				<!-- Side-by-side Bubble Comparison -->
				<line class="grid-line" x1="0" x2={innerW} y1={innerH / 2} y2={innerH / 2} />

				<!-- Store A Circle -->
				<g transform={`translate(${innerW * 0.25}, ${innerH / 2})`}>
					<circle
						cx="0"
						cy="0"
						r={baseRadius}
						fill="#2074d5"
						fill-opacity="0.72"
						stroke="#232f3e"
						stroke-width="2.5"
					/>
					<text y="5" text-anchor="middle" class="highlight-text">STORE A</text>
					<text y={baseRadius + 24} text-anchor="middle" class="axis-text" font-weight="700">
						${bubble.valA}M (1.0&times;)
					</text>
				</g>

				<!-- Store B Circle -->
				<g transform={`translate(${innerW * 0.68}, ${innerH / 2})`}>
					<!-- Honest reference dashed ring when lying by radius -->
					{#if bubbleScaleBy === 'radius'}
						<circle
							cx="0"
							cy="0"
							r={baseRadius * Math.sqrt(bubbleRatio)}
							fill="none"
							stroke="#007faa"
							stroke-width="2.5"
							stroke-dasharray="6 4"
						/>
					{/if}
					<circle
						cx="0"
						cy="0"
						r={radiusB}
						fill={bubbleScaleBy === 'radius' ? '#df2a5d' : '#007faa'}
						fill-opacity={bubbleScaleBy === 'radius' ? 0.35 : 0.72}
						stroke="#232f3e"
						stroke-width="2.5"
					/>
					<text y="5" text-anchor="middle" class="highlight-text">STORE B</text>
					<text y={radiusB + 24} text-anchor="middle" class="axis-text" font-weight="700">
						${bubble.valB}M (True: {bubble.ratio.toFixed(1)}&times; · Looks: {bubble.visualAreaRatio.toFixed(1)}&times;)
					</text>
				</g>

				{#if bubbleScaleBy === 'radius'}
					<text class="axis-text" x={innerW / 2} y="16" text-anchor="middle" fill="#007faa">
						Dashed blue ring = honest area size · Red circle = inflated radius&sup2; trap
					</text>
				{:else}
					<text class="axis-text" x={innerW / 2} y="16" text-anchor="middle" fill="#007faa">
						Scaling radius by &radic;value keeps circle area strictly proportional to revenue
					</text>
				{/if}
			{:else if mode === 'dual-axis'}
				<!-- Gridlines -->
				{#each yLeft.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yLeft(t)} y2={yLeft(t)} />
					<text class="axis-text" x="-10" y={yLeft(t) + 4} text-anchor="end" fill="#2074d5">
						{t}
					</text>
				{/each}
				{#each yRight.ticks(5) as t}
					<text class="axis-text" x={innerW + 10} y={yRight(t) + 4} text-anchor="start" fill="#df2a5d">
						{Math.round(t)}
					</text>
				{/each}

				<!-- Clip lines cleanly inside chart area -->
				<defs>
					<clipPath id="dual-clip">
						<rect x="0" y="0" width={innerW} height={innerH} />
					</clipPath>
				</defs>

				<g clip-path="url(#dual-clip)">
					<path d={leftLinePath} fill="none" stroke="#2074d5" stroke-width="3" />
					<path
						d={rightLinePath}
						fill="none"
						stroke="#df2a5d"
						stroke-width="3"
						stroke-dasharray="7 4"
					/>
					{#each DUAL_AXIS_SERIES as d}
						<circle cx={xDual(d.monthIdx)} cy={yLeft(d.arcadeTokens)} r="4.5" fill="#2074d5" stroke="#232f3e" stroke-width="1.2" />
						<circle cx={xDual(d.monthIdx)} cy={yRight(d.libraryBooks)} r="4.5" fill="#df2a5d" stroke="#232f3e" stroke-width="1.2" />
					{/each}
				</g>

				<!-- X axis months -->
				{#each DUAL_AXIS_SERIES as d}
					<text class="axis-text" x={xDual(d.monthIdx)} y={innerH + 22} text-anchor="middle">
						{d.month}
					</text>
				{/each}

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<line x1="0" x2="0" y1="0" y2={innerH} stroke="#2074d5" stroke-width="2.5" />
				<line x1={innerW} x2={innerW} y1="0" y2={innerH} stroke="#df2a5d" stroke-width="2.5" />

				<text class="axis-text" x="4" y="-12" fill="#2074d5" font-weight="700">
					&#9644; ARCADE TOKENS (LEFT AXIS)
				</text>
				<text class="axis-text" x={innerW - 4} y="-12" text-anchor="end" fill="#df2a5d" font-weight="700">
					&#9476; LIBRARY BOOKS (RIGHT AXIS)
				</text>
			{:else if mode === 'cherry-pick'}
				<!-- Gridlines -->
				{#each yCherry.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yCherry(t)} y2={yCherry(t)} />
					<text class="axis-text" x="-10" y={yCherry(t) + 4} text-anchor="end">{t}</text>
				{/each}

				<!-- Highlighted Cherry-Picked Window Band -->
				<rect
					x={xCherryFull(cherry.startMonth)}
					y="0"
					width={Math.max(4, xCherryFull(cherry.endMonth) - xCherryFull(cherry.startMonth))}
					height={innerH}
					fill={cherry.windowPctChange >= 15
						? 'rgba(15, 118, 110, 0.14)'
						: cherry.windowPctChange <= -15
							? 'rgba(223, 42, 93, 0.14)'
							: 'rgba(255, 153, 0, 0.14)'}
					stroke="#232f3e"
					stroke-width="1.5"
					stroke-dasharray="4 3"
				/>

				<!-- Full 36-Month Context Line (faded) -->
				<path d={fullLinePath} fill="none" stroke="#232f3e" stroke-width="2" opacity="0.28" />

				<!-- Selected Slice Line (bold) -->
				<path
					d={slicedLinePath}
					fill="none"
					stroke={cherry.windowPctChange >= 0 ? '#0f766e' : '#df2a5d'}
					stroke-width="3.5"
				/>

				<!-- Start and End Dots of Window -->
				<circle
					cx={xCherryFull(cherry.startMonth)}
					cy={yCherry(cherry.windowStartVal)}
					r="6.5"
					fill="#232f3e"
					stroke="#ffffff"
					stroke-width="2"
				/>
				<circle
					cx={xCherryFull(cherry.endMonth)}
					cy={yCherry(cherry.windowEndVal)}
					r="6.5"
					fill={cherry.windowPctChange >= 0 ? '#0f766e' : '#df2a5d'}
					stroke="#232f3e"
					stroke-width="2"
				/>

				<!-- X axis ticks -->
				{#each [1, 6, 12, 18, 24, 30, 36] as m}
					<text class="axis-text" x={xCherryFull(m)} y={innerH + 22} text-anchor="middle">
						M{m}
					</text>
				{/each}

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />
				<text class="axis-label" x={innerW / 2} y={innerH + 46} text-anchor="middle">
					36-MONTH TIMELINE (GRAY = FULL CONTEXT · COLORED = CHERRY-PICKED SLICE)
				</text>
			{:else if mode === 'binning'}
				<!-- Horizontal gridlines -->
				{#each yBin.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yBin(t)} y2={yBin(t)} />
					<text class="axis-text" x="-10" y={yBin(t) + 4} text-anchor="end">{t}</text>
				{/each}

				<!-- Histogram Bars -->
				{#each binItems as bin}
					{@const bx = xBin(bin.x0)}
					{@const bw = Math.max(2, xBin(bin.x1) - xBin(bin.x0) - 1.5)}
					{@const by = yBin(bin.count)}
					{@const bh = innerH - by}
					<rect
						x={bx}
						y={by}
						width={bw}
						height={bh}
						fill={emptyGapBins === 0 ? '#df2a5d' : '#ff9900'}
						fill-opacity="0.8"
						stroke="#232f3e"
						stroke-width="1.6"
					/>
				{/each}

				<!-- Raw Rug Ticks (exposes the hidden gap even when bins=3 hides it!) -->
				{#each BINNING_SAMPLE as v}
					<line
						x1={xBin(v)}
						x2={xBin(v)}
						y1={innerH + 2}
						y2={innerH + 9}
						stroke="#007faa"
						stroke-width="2"
					/>
				{/each}

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />
				{#each xBin.ticks(7) as t}
					<text class="axis-text" x={xBin(t)} y={innerH + 26} text-anchor="middle">{t}</text>
				{/each}
				<text class="axis-label" x={innerW / 2} y={innerH + 48} text-anchor="middle">
					BLUE RUG TICKS SHOW THE TRUE GAP (39–54) EVEN WHEN 3 BINS HIDE IT
				</text>
			{/if}
		</g>
	</svg>
</div>

<style>
	.crime-stage {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.integrity-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.4rem 1rem;
		padding: 0.6rem 0.9rem;
		border: 3px solid #df2a5d;
		background: rgba(223, 42, 93, 0.1);
		color: #232f3e;
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
	}

	.integrity-bar--honest {
		border-color: #007faa;
		background: rgba(0, 127, 170, 0.1);
	}

	.integrity-title {
		font-size: 13.5px;
		font-weight: 700;
		letter-spacing: 0.5px;
	}

	.integrity-detail {
		font-size: 12.5px;
		color: #465464;
	}

	.crime-svg {
		width: 100%;
		height: auto;
		display: block;
		overflow: visible;
	}

	.baseline-badge-text {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.6px;
		fill: #005276;
	}

	.baseline-badge-text--cropped {
		fill: #9b1239;
	}
</style>
