<script lang="ts">
	import * as d3 from 'd3';
	import {
		DISTRIBUTIONS,
		normalPdf,
		type DistributionId
	} from '$lib/stats/distributions';

	interface Props {
		distId: DistributionId;
		sampleSize: number;
		lastSample: number[];
		sampleMeans: number[];
		showNormalOverlay: boolean;
	}

	let {
		distId,
		sampleSize,
		lastSample,
		sampleMeans,
		showNormalOverlay
	}: Props = $props();

	const dist = $derived(DISTRIBUTIONS[distId]);
	const theoreticalSe = $derived(dist.std / Math.sqrt(sampleSize));
	const lastSampleMean = $derived(
		lastSample.length > 0 ? lastSample.reduce((a, b) => a + b, 0) / lastSample.length : null
	);

	// Spacious MLU-Explain SVG proportions
	const width = 620;
	const popHeight = 165;
	const sampHeight = 222;
	const margin = { left: 42, right: 24, top: 22, bottom: 44 };
	const innerW = width - margin.left - margin.right;

	const xScale = d3.scaleLinear().domain([0, 100]).range([0, innerW]);
	const xTicks = [0, 20, 40, 60, 80, 100];

	const popCurveData = $derived.by(() => {
		const pts: { x: number; y: number }[] = [];
		for (let x = 0; x <= 100; x += 1) pts.push({ x, y: dist.pdf(x) });
		return pts;
	});

	const popInnerH = popHeight - margin.top - margin.bottom;
	const popMaxY = $derived(d3.max(popCurveData, (d) => d.y) ?? 0.05);
	const popYScale = $derived(
		d3
			.scaleLinear()
			.domain([0, popMaxY * 1.18])
			.range([popInnerH, 0])
	);

	const popAreaPath = $derived(
		d3
			.area<{ x: number; y: number }>()
			.x((d) => xScale(d.x))
			.y0(popInnerH)
			.y1((d) => popYScale(d.y))
			.curve(d3.curveMonotoneX)(popCurveData) ?? ''
	);

	const popLinePath = $derived(
		d3
			.line<{ x: number; y: number }>()
			.x((d) => xScale(d.x))
			.y((d) => popYScale(d.y))
			.curve(d3.curveMonotoneX)(popCurveData) ?? ''
	);

	const binCount = 40;
	const binWidth = 100 / binCount;

	const bins = $derived.by(() => {
		const binner = d3
			.bin<number, number>()
			.domain([0, 100])
			.thresholds(d3.range(0, 100, binWidth));
		const rawBins = binner(sampleMeans);
		const total = Math.max(sampleMeans.length, 1);
		return rawBins.map((b) => ({
			x0: b.x0 ?? 0,
			x1: b.x1 ?? binWidth,
			count: b.length,
			density: b.length / (total * binWidth)
		}));
	});

	const normalCurveData = $derived.by(() => {
		const pts: { x: number; y: number }[] = [];
		for (let x = 0; x <= 100; x += 0.8) {
			pts.push({ x, y: normalPdf(x, dist.mean, theoreticalSe) });
		}
		return pts;
	});

	const sampInnerH = sampHeight - margin.top - margin.bottom;
	const sampMaxDensity = $derived.by(() => {
		const maxHist = d3.max(bins, (b) => b.density) ?? 0;
		const maxNorm = showNormalOverlay ? (d3.max(normalCurveData, (d) => d.y) ?? 0) : 0;
		return Math.max(maxHist, maxNorm, 0.03) * 1.18;
	});

	const sampYScale = $derived(d3.scaleLinear().domain([0, sampMaxDensity]).range([sampInnerH, 0]));

	const normalLinePath = $derived(
		d3
			.line<{ x: number; y: number }>()
			.x((d) => xScale(d.x))
			.y((d) => sampYScale(d.y))
			.curve(d3.curveMonotoneX)(normalCurveData) ?? ''
	);
</script>

<div class="clt-chart-wrap">
	<!-- Panel 1: Population Distribution -->
	<div class="panel-head">
		<span class="panel-title">1. POPULATION — {dist.label.toUpperCase()}</span>
		<span class="panel-meta">μ = {dist.mean.toFixed(1)} · σ = {dist.std.toFixed(1)}</span>
	</div>

	<svg viewBox={`0 0 ${width} ${popHeight}`} class="mlu-svg">
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			{#each xTicks as tick}
				<line class="grid-line" x1={xScale(tick)} x2={xScale(tick)} y1="0" y2={popInnerH} />
			{/each}

			<path d={popAreaPath} fill="#ff9900" opacity="0.2" />
			<path d={popLinePath} fill="none" stroke="#232f3e" stroke-width="2.4" />

			<line
				x1={xScale(dist.mean)}
				x2={xScale(dist.mean)}
				y1="0"
				y2={popInnerH}
				stroke="#232f3e"
				stroke-width="1.6"
				stroke-dasharray="4 3"
			/>
			<text x={xScale(dist.mean) + 6} y="10" class="axis-text" font-weight="700">
				μ = {dist.mean.toFixed(1)}
			</text>

			<!-- Individual sampled observations -->
			{#each lastSample as val, i (i)}
				<circle
					cx={xScale(val)}
					cy={popInnerH - 6 - ((i * 7) % 18)}
					r="3.6"
					fill="#007faa"
					stroke="#232f3e"
					stroke-width="0.9"
				/>
			{/each}

			{#if lastSampleMean !== null}
				<g transform={`translate(${xScale(lastSampleMean)}, ${popInnerH})`}>
					<polygon points="0,0 -6,9 6,9" fill="#df2a5d" />
					<text y="-26" text-anchor="middle" class="highlight-text">
						x̄ = {lastSampleMean.toFixed(1)}
					</text>
				</g>
			{/if}

			<line class="axis-line" x1="0" x2={innerW} y1={popInnerH} y2={popInnerH} />
			{#each xTicks as tick}
				<g transform={`translate(${xScale(tick)}, ${popInnerH})`}>
					<line y2="4" stroke="#232f3e" />
					<text class="axis-text" y="17" text-anchor="middle">{tick}</text>
				</g>
			{/each}
		</g>
	</svg>

	<!-- Panel 2: Sampling Distribution -->
	<div class="panel-head second">
		<span class="panel-title">
			2. SAMPLING DISTRIBUTION OF x̄ (n = {sampleSize}, {sampleMeans.length.toLocaleString()} DRAWS)
		</span>
		<span class="panel-meta">σ/√n = {theoreticalSe.toFixed(2)}</span>
	</div>

	<svg viewBox={`0 0 ${width} ${sampHeight}`} class="mlu-svg">
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			{#each xTicks as tick}
				<line class="grid-line" x1={xScale(tick)} x2={xScale(tick)} y1="0" y2={sampInnerH} />
			{/each}

			<!-- ±1 SE Shaded Band -->
			<rect
				x={xScale(Math.max(0, dist.mean - theoreticalSe))}
				width={Math.max(
					0,
					xScale(Math.min(100, dist.mean + theoreticalSe)) -
						xScale(Math.max(0, dist.mean - theoreticalSe))
				)}
				y="0"
				height={sampInnerH}
				fill="#007faa"
				opacity="0.09"
			/>

			<!-- Histogram Bars -->
			{#each bins as b (b.x0)}
				{#if b.count > 0}
					{@const barH = Math.max(2, sampInnerH - sampYScale(b.density))}
					<rect
						x={xScale(b.x0) + 0.6}
						y={sampInnerH - barH}
						width={Math.max(1, xScale(b.x1) - xScale(b.x0) - 1.2)}
						height={barH}
						fill="#007faa"
						opacity="0.78"
						stroke="#232f3e"
						stroke-width="0.6"
					/>
				{/if}
			{/each}

			<!-- Theoretical CLT Normal Overlay -->
			{#if showNormalOverlay}
				<path
					d={normalLinePath}
					fill="none"
					stroke="#df2a5d"
					stroke-width="2.6"
					stroke-dasharray="5 3"
				/>
			{/if}

			<line
				x1={xScale(dist.mean)}
				x2={xScale(dist.mean)}
				y1="0"
				y2={sampInnerH}
				stroke="#232f3e"
				stroke-width="1.5"
				stroke-dasharray="4 3"
			/>

			{#if sampleMeans.length === 0}
				<text x={innerW / 2} y={sampInnerH / 2} text-anchor="middle" class="axis-text" opacity="0.6">
					Draw samples to build the sampling distribution
				</text>
			{/if}

			<line class="axis-line" x1="0" x2={innerW} y1={sampInnerH} y2={sampInnerH} />
			{#each xTicks as tick}
				<g transform={`translate(${xScale(tick)}, ${sampInnerH})`}>
					<line y2="4" stroke="#232f3e" />
					<text class="axis-text" y="17" text-anchor="middle">{tick}</text>
				</g>
			{/each}

			<text class="axis-label" x={innerW / 2} y={sampInnerH + 34} text-anchor="middle">
				SAMPLE MEAN OF {dist.domainLabel}
			</text>
		</g>
	</svg>
</div>

<style>
	.clt-chart-wrap {
		width: 100%;
	}

	.panel-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		padding: 0 0.5rem;
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 13px;
		color: var(--squidink);
	}

	.panel-head.second {
		margin-top: 0.75rem;
	}

	.panel-title {
		font-weight: 700;
		letter-spacing: 0.5px;
	}

	.panel-meta {
		opacity: 0.75;
	}

	svg.mlu-svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
</style>
