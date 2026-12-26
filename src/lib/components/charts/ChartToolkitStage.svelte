<script lang="ts">
	import * as d3 from 'd3';
	import {
		CAFE_ORDERS,
		SHAPE_DATASETS,
		STUDY_SCATTER,
		buildHistogramBins,
		computeFiveNumberSummary,
		computePearsonR,
		type ChartMode,
		type ShapeDatasetId,
		type StudyPoint
	} from '$lib/stats/chartsIntro';

	interface Props {
		mode: ChartMode;
		shapeId?: ShapeDatasetId;
		binCount?: number;
		showTrendHint?: boolean;
		showDotsOnBox?: boolean;
	}

	let {
		mode,
		shapeId = 'symmetric',
		binCount = 8,
		showTrendHint = true,
		showDotsOnBox = true
	}: Props = $props();

	const width = 640;
	const height = 400;
	const margin = { top: 44, right: 32, bottom: 58, left: 58 };
	const innerW = width - margin.left - margin.right;
	const innerH = height - margin.top - margin.bottom;

	let hoveredPoint = $state<StudyPoint | null>(null);
	let hoveredBinIdx = $state<number | null>(null);
	let hoveredBar = $state<string | null>(null);

	const activeDataset = $derived(SHAPE_DATASETS[shapeId]);
	const fiveNum = $derived(computeFiveNumberSummary(activeDataset.values));
	const histBins = $derived(buildHistogramBins(activeDataset.values, binCount));
	const scatterR = $derived(computePearsonR(STUDY_SCATTER));

	// Scales for 1D charts (dotplot, histogram, boxplot)
	const x1D = $derived.by(() => {
		const vals = activeDataset.values;
		const min = Math.min(...vals);
		const max = Math.max(...vals);
		const pad = (max - min) * 0.08 || 2;
		return d3.scaleLinear().domain([Math.max(0, min - pad), max + pad]).range([0, innerW]).nice();
	});

	// Stacked dot coordinates for Dot Plot
	const stackedDots = $derived.by(() => {
		const sorted = [...activeDataset.values].sort((a, b) => a - b);
		const bucketWidth = 14; // px
		const stacks = new Map<number, number>();
		return sorted.map((val, idx) => {
			const px = x1D(val);
			const bucket = Math.round(px / bucketWidth);
			const stackLevel = stacks.get(bucket) ?? 0;
			stacks.set(bucket, stackLevel + 1);
			return {
				id: idx,
				val,
				cx: px,
				cy: innerH - 18 - stackLevel * 16,
				isOutlier: val < fiveNum.lowerFence || val > fiveNum.upperFence
			};
		});
	});

	// Histogram Y scale
	const yHist = $derived.by(() => {
		const maxCount = Math.max(1, ...histBins.map((b) => b.count));
		return d3.scaleLinear().domain([0, maxCount + 1]).range([innerH, 0]).nice();
	});

	// Bar chart scales
	const xBar = $derived(
		d3
			.scaleBand()
			.domain(CAFE_ORDERS.map((d) => d.drink))
			.range([0, innerW])
			.padding(0.28)
	);
	const yBar = $derived(d3.scaleLinear().domain([0, 75]).range([innerH, 0]));

	// Scatterplot scales
	const xScatter = $derived(d3.scaleLinear().domain([0, 10]).range([0, innerW]));
	const yScatter = $derived(d3.scaleLinear().domain([45, 102]).range([innerH, 0]));

	// Simple least squares line for scatter trend hint
	const scatterLine = $derived.by(() => {
		const n = STUDY_SCATTER.length;
		const mx = STUDY_SCATTER.reduce((a, p) => a + p.hours, 0) / n;
		const my = STUDY_SCATTER.reduce((a, p) => a + p.score, 0) / n;
		let num = 0;
		let den = 0;
		for (const p of STUDY_SCATTER) {
			num += (p.hours - mx) * (p.score - my);
			den += (p.hours - mx) ** 2;
		}
		const slope = num / den;
		const intercept = my - slope * mx;
		return {
			x1: 0.6,
			y1: slope * 0.6 + intercept,
			x2: 9.2,
			y2: slope * 9.2 + intercept
		};
	});
</script>

<div class="stage-wrap">
	<svg viewBox={`0 0 ${width} ${height}`} class="mlu-svg stage-svg" role="img" aria-label={`Interactive ${mode} visualization`}>
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			{#if mode === 'bar'}
				<!-- Horizontal gridlines -->
				{#each yBar.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yBar(t)} y2={yBar(t)} />
					<text
						class="axis-text"
						x="-10"
						y={yBar(t) + 4}
						text-anchor="end"
						fill={t === 0 ? '#007faa' : undefined}
						font-weight={t === 0 ? '700' : undefined}
					>
						{t}
					</text>
				{/each}

				<!-- Bars -->
				{#each CAFE_ORDERS as d}
					{@const bx = xBar(d.drink) ?? 0}
					{@const bw = xBar.bandwidth()}
					{@const by = yBar(d.orders)}
					{@const bh = innerH - by}
					<g
						role="presentation"
						onmouseenter={() => (hoveredBar = d.drink)}
						onmouseleave={() => (hoveredBar = null)}
					>
						<rect
							x={bx}
							y={by}
							width={bw}
							height={bh}
							fill={d.color}
							fill-opacity={hoveredBar && hoveredBar !== d.drink ? 0.35 : 0.88}
							stroke="#232f3e"
							stroke-width="2"
							class="bar-rect"
						/>
						<text
							x={bx + bw / 2}
							y={by - 8}
							text-anchor="middle"
							class="axis-text"
							font-weight="700"
						>
							{d.orders}
						</text>
						<text x={bx + bw / 2} y={innerH + 22} text-anchor="middle" class="axis-text">
							{d.drink}
						</text>
					</g>
				{/each}

				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />

				<!-- Honest zero baseline highlight (painted above bar bottoms so it stays crisp) -->
				<line x1="0" x2={innerW} y1={yBar(0)} y2={yBar(0)} stroke="#007faa" stroke-width="3" />

				<!-- Non-overlapping baseline legend badge in open upper-right space -->
				<g class="baseline-badge" transform={`translate(${innerW - 196}, 4)`}>
					<rect
						x="0"
						y="0"
						width="196"
						height="26"
						rx="2"
						fill="rgba(0, 127, 170, 0.1)"
						stroke="#007faa"
						stroke-width="1.5"
					/>
					<line x1="10" x2="24" y1="13" y2="13" stroke="#007faa" stroke-width="3" />
					<text class="baseline-badge-text" x="32" y="17">HONEST BASELINE = 0</text>
				</g>

				<text class="axis-label" x={innerW / 2} y={innerH + 48} text-anchor="middle">
					CAFÉ DRINK CATEGORY (DISCRETE GROUPS)
				</text>
				<text
					class="axis-label"
					transform={`translate(-42, ${innerH / 2}) rotate(-90)`}
					text-anchor="middle"
				>
					MORNING ORDERS
				</text>
				<text class="stage-kicker" x="0" y="-18">
					BAR CHART · COMPARE CATEGORIES SIDE-BY-SIDE
				</text>
			{:else if mode === 'dotplot'}
				<!-- Vertical gridlines -->
				{#each x1D.ticks(7) as t}
					<line class="grid-line" x1={x1D(t)} x2={x1D(t)} y1="16" y2={innerH} />
					<text class="axis-text" x={x1D(t)} y={innerH + 20} text-anchor="middle">{t}</text>
				{/each}

				<!-- Median reference line -->
				<line
					x1={x1D(fiveNum.median)}
					x2={x1D(fiveNum.median)}
					y1="26"
					y2={innerH}
					stroke="#007faa"
					stroke-width="2.2"
					stroke-dasharray="5 4"
				/>
				<text class="highlight-text" x={x1D(fiveNum.median)} y="18" text-anchor="middle">
					MEDIAN {fiveNum.median.toFixed(1)}
				</text>

				<!-- Stacked Dots (every single observation visible) -->
				{#each stackedDots as dot (dot.id)}
					<circle
						cx={dot.cx}
						cy={dot.cy}
						r={dot.isOutlier ? 7 : 6}
						fill={dot.isOutlier ? '#df2a5d' : '#ff9900'}
						stroke="#232f3e"
						stroke-width="1.4"
					>
						<title>{dot.val} {activeDataset.unit}</title>
					</circle>
				{/each}

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<text class="axis-label" x={innerW / 2} y={innerH + 46} text-anchor="middle">
					{activeDataset.xLabel.toUpperCase()}
				</text>
				<text class="stage-kicker" x="0" y="-18">
					DOT PLOT · EVERY SINGLE DOT IS ONE REAL OBSERVATION (n = {activeDataset.values.length})
				</text>
			{:else if mode === 'histogram'}
				<!-- Horizontal gridlines -->
				{#each yHist.ticks(5) as t}
					<line class="grid-line" x1="0" x2={innerW} y1={yHist(t)} y2={yHist(t)} />
					<text class="axis-text" x="-10" y={yHist(t) + 4} text-anchor="end">{t}</text>
				{/each}

				<!-- Histogram Bars -->
				{#each histBins as bin, idx}
					{@const bx = x1D(bin.x0)}
					{@const bw = Math.max(2, x1D(bin.x1) - x1D(bin.x0) - 1.5)}
					{@const by = yHist(bin.count)}
					{@const bh = innerH - by}
					<g
						role="presentation"
						onmouseenter={() => (hoveredBinIdx = idx)}
						onmouseleave={() => (hoveredBinIdx = null)}
					>
						<rect
							x={bx}
							y={by}
							width={bw}
							height={bh}
							fill={hoveredBinIdx === idx ? '#fc6a49' : '#ff9900'}
							fill-opacity="0.82"
							stroke="#232f3e"
							stroke-width="1.6"
							class="bar-rect"
						/>
						{#if bin.count > 0 && bw >= 20}
							<text x={bx + bw / 2} y={by - 6} text-anchor="middle" class="axis-text">
								{bin.count}
							</text>
						{/if}
					</g>
				{/each}

				<!-- Rug marks showing individual values underneath -->
				{#each activeDataset.values as v}
					<line
						x1={x1D(v)}
						x2={x1D(v)}
						y1={innerH + 1}
						y2={innerH + 7}
						stroke="#232f3e"
						stroke-width="1.4"
						opacity="0.65"
					/>
				{/each}

				<!-- X axis -->
				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />
				{#each x1D.ticks(7) as t}
					<text class="axis-text" x={x1D(t)} y={innerH + 22} text-anchor="middle">{t}</text>
				{/each}

				<text class="axis-label" x={innerW / 2} y={innerH + 48} text-anchor="middle">
					{activeDataset.xLabel.toUpperCase()}
				</text>
				<text
					class="axis-label"
					transform={`translate(-40, ${innerH / 2}) rotate(-90)`}
					text-anchor="middle"
				>
					COUNT OF ITEMS
				</text>
				<text class="stage-kicker" x="0" y="-18">
					HISTOGRAM ({binCount} BINS) · {activeDataset.shapeTag}
				</text>
			{:else if mode === 'boxplot'}
				{@const q1X = x1D(fiveNum.q1)}
				{@const medX = x1D(fiveNum.median)}
				{@const q3X = x1D(fiveNum.q3)}
				{@const narrowBox = q3X - q1X < 96}
				{@const q1FitsLeft = q1X >= 68}
				{@const lowOutliers = fiveNum.outliers.filter((v) => v < fiveNum.lowerFence)}
				{@const highOutliers = fiveNum.outliers.filter((v) => v > fiveNum.upperFence)}

				<!-- Vertical gridlines -->
				{#each x1D.ticks(7) as t}
					<line class="grid-line" x1={x1D(t)} x2={x1D(t)} y1="14" y2={innerH} />
					<text class="axis-text" x={x1D(t)} y={innerH + 20} text-anchor="middle">{t}</text>
				{/each}

				<!-- Vertical guides connecting Q1, Median, Q3 from dots down into box -->
				{#each [
					{ x: q1X, label: `Q1 ${fiveNum.q1.toFixed(1)}`, color: '#7c5aed' },
					{ x: medX, label: `MED ${fiveNum.median.toFixed(1)}`, color: '#007faa' },
					{ x: q3X, label: `Q3 ${fiveNum.q3.toFixed(1)}`, color: '#7c5aed' }
				] as q}
					<line
						x1={q.x}
						x2={q.x}
						y1="36"
						y2="242"
						stroke={q.color}
						stroke-width="1.6"
						stroke-dasharray="4 4"
						opacity="0.55"
					/>
				{/each}

				<!-- Top half: Raw individual dots so the box plot isn't a mystery -->
				{#if showDotsOnBox}
					<text class="box-zone-label" x="0" y="28">RAW OBSERVATIONS (EACH DOT = 1 VALUE)</text>
					{#each activeDataset.values as v, i}
						{@const jitterY = 54 + ((i * 29) % 42)}
						{@const isOut = v < fiveNum.lowerFence || v > fiveNum.upperFence}
						<circle
							cx={x1D(v)}
							cy={jitterY}
							r={isOut ? 6.5 : 5}
							fill={isOut ? '#df2a5d' : '#ff9900'}
							fill-opacity="0.88"
							stroke="#232f3e"
							stroke-width="1.2"
						/>
					{/each}
				{/if}

				<!-- Bottom half: Box Plot -->
				<text class="box-zone-label" x="0" y="136">
					BOX PLOT (MIDDLE 50% INSIDE THE BOX · WHISKERS TO 1.5&times;IQR)
				</text>
				<!-- Whisker line -->
				<line
					x1={x1D(fiveNum.whiskerLow)}
					x2={x1D(fiveNum.whiskerHigh)}
					y1="212"
					y2="212"
					stroke="#232f3e"
					stroke-width="2.5"
				/>
				<!-- Whisker caps -->
				<line
					x1={x1D(fiveNum.whiskerLow)}
					x2={x1D(fiveNum.whiskerLow)}
					y1="196"
					y2="228"
					stroke="#232f3e"
					stroke-width="2.5"
				/>
				<line
					x1={x1D(fiveNum.whiskerHigh)}
					x2={x1D(fiveNum.whiskerHigh)}
					y1="196"
					y2="228"
					stroke="#232f3e"
					stroke-width="2.5"
				/>
				<!-- IQR Box -->
				<rect
					x={q1X}
					y="184"
					width={Math.max(4, q3X - q1X)}
					height="56"
					fill="#7c5aed"
					fill-opacity="0.22"
					stroke="#232f3e"
					stroke-width="2.5"
				/>
				<!-- Median Bar -->
				<line
					x1={medX}
					x2={medX}
					y1="184"
					y2="240"
					stroke="#007faa"
					stroke-width="4"
				/>

				<!-- Outliers -->
				{#each fiveNum.outliers as outVal}
					<circle
						cx={x1D(outVal)}
						cy="212"
						r="7"
						fill="#df2a5d"
						stroke="#232f3e"
						stroke-width="1.6"
					/>
				{/each}
				{#if lowOutliers.length > 0}
					{@const lowMidX = (x1D(lowOutliers[0]) + x1D(lowOutliers[lowOutliers.length - 1])) / 2}
					<text
						class="highlight-text"
						x={Math.max(46, Math.min(innerW - 46, lowMidX))}
						y="192"
						text-anchor="middle"
					>
						{lowOutliers.length === 1 ? 'OUTLIER' : `OUTLIERS (${lowOutliers.length})`}
					</text>
				{/if}
				{#if highOutliers.length > 0}
					{@const highMidX = (x1D(highOutliers[0]) + x1D(highOutliers[highOutliers.length - 1])) / 2}
					<text
						class="highlight-text"
						x={Math.max(46, Math.min(innerW - 46, highMidX))}
						y="192"
						text-anchor="middle"
					>
						{highOutliers.length === 1 ? 'OUTLIER' : `OUTLIERS (${highOutliers.length})`}
					</text>
				{/if}

				<!-- Quartile tick connectors + adaptive direct labels -->
				<line x1={q1X} x2={q1X} y1="240" y2="248" stroke="#7c5aed" stroke-width="1.8" />
				<line x1={q3X} x2={q3X} y1="240" y2="248" stroke="#7c5aed" stroke-width="1.8" />
				<text
					class="axis-text"
					x={narrowBox ? (q1FitsLeft ? q1X - 4 : Math.max(0, q1X)) : q1X}
					y="264"
					text-anchor={narrowBox ? (q1FitsLeft ? 'end' : 'start') : 'middle'}
					font-weight="700"
				>
					Q1: {fiveNum.q1.toFixed(1)}
				</text>
				<text
					class="highlight-text"
					x={Math.max(54, Math.min(innerW - 54, medX))}
					y="168"
					text-anchor="middle"
				>
					MEDIAN {fiveNum.median.toFixed(1)}
				</text>
				<text
					class="axis-text"
					x={narrowBox ? (q1FitsLeft ? q3X + 4 : Math.max(q3X + 4, q1X + 86)) : q3X}
					y="264"
					text-anchor={narrowBox ? 'start' : 'middle'}
					font-weight="700"
				>
					Q3: {fiveNum.q3.toFixed(1)}
				</text>

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<text class="axis-label" x={innerW / 2} y={innerH + 46} text-anchor="middle">
					{activeDataset.xLabel.toUpperCase()}
				</text>
				<text class="stage-kicker" x="0" y="-18">
					BOX PLOT · 5-NUMBER SUMMARY SIDE-BY-SIDE WITH RAW DOTS
				</text>
			{:else if mode === 'scatter'}
				<!-- Gridlines -->
				{#each xScatter.ticks(5) as tx}
					<line class="grid-line" x1={xScatter(tx)} x2={xScatter(tx)} y1="0" y2={innerH} />
					<text class="axis-text" x={xScatter(tx)} y={innerH + 20} text-anchor="middle">{tx}h</text>
				{/each}
				{#each yScatter.ticks(5) as ty}
					<line class="grid-line" x1="0" x2={innerW} y1={yScatter(ty)} y2={yScatter(ty)} />
					<text class="axis-text" x="-10" y={yScatter(ty) + 4} text-anchor="end">{ty}</text>
				{/each}

				<!-- Optional gentle trend line foreshadowing Linear Regression -->
				{#if showTrendHint}
					<line
						x1={xScatter(scatterLine.x1)}
						y1={yScatter(scatterLine.y1)}
						x2={xScatter(scatterLine.x2)}
						y2={yScatter(scatterLine.y2)}
						stroke="#232f3e"
						stroke-width="2.4"
						stroke-dasharray="6 5"
						opacity="0.55"
					/>
					<text
						class="highlight-text"
						x={xScatter(7.7)}
						y={yScatter(96)}
						text-anchor="end"
					>
						UPWARD TREND (r = {scatterR.toFixed(2)})
					</text>
				{/if}

				<!-- Hover crosshairs -->
				{#if hoveredPoint}
					<line
						x1={xScatter(hoveredPoint.hours)}
						x2={xScatter(hoveredPoint.hours)}
						y1={yScatter(hoveredPoint.score)}
						y2={innerH}
						stroke="#df2a5d"
						stroke-width="1.5"
						stroke-dasharray="3 3"
					/>
					<line
						x1="0"
						x2={xScatter(hoveredPoint.hours)}
						y1={yScatter(hoveredPoint.score)}
						y2={yScatter(hoveredPoint.score)}
						stroke="#df2a5d"
						stroke-width="1.5"
						stroke-dasharray="3 3"
					/>
				{/if}

				<!-- Scatter dots -->
				{#each STUDY_SCATTER as p (p.id)}
					{@const isOut = Boolean(p.note)}
					<circle
						cx={xScatter(p.hours)}
						cy={yScatter(p.score)}
						r={hoveredPoint?.id === p.id ? 8.5 : isOut ? 7 : 6}
						fill={isOut ? '#df2a5d' : '#7c5aed'}
						fill-opacity="0.88"
						stroke="#232f3e"
						stroke-width="1.5"
						style="cursor: pointer;"
						role="presentation"
						onmouseenter={() => (hoveredPoint = p)}
						onmouseleave={() => (hoveredPoint = null)}
					/>
				{/each}

				<!-- Annotate the all-nighter outlier -->
				<text class="highlight-text" x={xScatter(7.8)} y={yScatter(64) + 22} text-anchor="middle">
					ALL-NIGHTER OUTLIER
				</text>

				<line class="axis-line" x1="0" x2={innerW} y1={innerH} y2={innerH} />
				<line class="axis-line" x1="0" x2="0" y1="0" y2={innerH} />
				<text class="axis-label" x={innerW / 2} y={innerH + 46} text-anchor="middle">
					HOURS STUDIED BEFORE EXAM (X)
				</text>
				<text
					class="axis-label"
					transform={`translate(-40, ${innerH / 2}) rotate(-90)`}
					text-anchor="middle"
				>
					EXAM SCORE (Y)
				</text>
				<text class="stage-kicker" x="0" y="-18">
					SCATTERPLOT · TWO NUMBERS PER STUDENT (X, Y)
				</text>
			{/if}
		</g>
	</svg>

	<!-- Live Readout Caption Strip -->
	<div class="stage-caption">
		{#if mode === 'scatter' && hoveredPoint}
			<strong>{hoveredPoint.student}:</strong> studied <code>{hoveredPoint.hours}h</code> &rarr;
			scored <code>{hoveredPoint.score}%</code>
			{#if hoveredPoint.note}
				<span class="caption-note">({hoveredPoint.note})</span>
			{/if}
		{:else if mode === 'histogram' && hoveredBinIdx !== null && histBins[hoveredBinIdx]}
			{@const b = histBins[hoveredBinIdx]}
			<strong>Bin [{b.x0.toFixed(1)}, {b.x1.toFixed(1)}):</strong>
			<code>{b.count}</code> observations &middot; {activeDataset.takeaway}
		{:else if mode === 'bar'}
			<strong>Rule of thumb:</strong> Bar charts compare <em>separate categories</em>. Always start
			the bar height at <code>0</code> so lengths match true ratios.
		{:else if mode === 'scatter'}
			Hover any dot to inspect <code>(hours, score)</code>. Notice how dots rise diagonally &mdash;
			that visual pattern is the direct doorway to <strong>Linear Regression</strong>.
		{:else}
			<strong>{activeDataset.label}:</strong> {activeDataset.takeaway}
		{/if}
	</div>
</div>

<style>
	.stage-wrap {
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.stage-svg {
		width: 100%;
		height: auto;
		display: block;
		overflow: visible;
	}

	.stage-kicker {
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		letter-spacing: 0.8px;
		fill: #232f3e;
	}

	.box-zone-label {
		font-family: var(--font-mono);
		font-size: 11.5px;
		font-weight: 700;
		letter-spacing: 0.6px;
		fill: #465464;
	}

	.baseline-badge-text {
		font-family: var(--font-mono);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.6px;
		fill: #005276;
	}

	.bar-rect {
		transition:
			y 200ms ease,
			height 200ms ease,
			fill-opacity 150ms ease;
	}

	.stage-caption {
		font-family: var(--font-sans);
		font-size: 14.5px;
		line-height: 1.5;
		color: #232f3e;
		padding: 0.6rem 0.85rem;
		background: var(--white);
		border: 2px solid var(--squidink);
		font-variant-numeric: tabular-nums;
	}

	.stage-caption code {
		font-family: var(--font-mono);
		font-size: 0.9em;
		background: #e3e7e8;
		padding: 1px 5px;
	}

	.caption-note {
		color: #b51845;
		font-weight: 600;
		margin-left: 0.3rem;
	}
</style>
