<script lang="ts">
	import * as d3 from 'd3';
	import {
		DATASET_PRESETS,
		computeDescriptiveStats,
		getQuartileBucket,
		type DataPoint,
		type DatasetId
	} from '$lib/stats/descriptive';

	interface Props {
		presetId: DatasetId;
		points: DataPoint[];
		showMean?: boolean;
		showMedian?: boolean;
		showFulcrum?: boolean;
		showStdBand?: boolean;
		showDeviations?: boolean;
		showSquaredDevs?: boolean;
		showBoxPlot?: boolean;
		showQuartileTint?: boolean;
		zScoreMode?: boolean;
		interactive?: boolean;
		onMovePoint?: (id: number, newValue: number) => void;
		onAddPointAt?: (value: number) => void;
		onRemovePoint?: (id: number) => void;
	}

	let {
		presetId,
		points,
		showMean = true,
		showMedian = true,
		showFulcrum = false,
		showStdBand = false,
		showDeviations = false,
		showSquaredDevs = false,
		showBoxPlot = false,
		showQuartileTint = false,
		zScoreMode = false,
		interactive = true,
		onMovePoint,
		onAddPointAt,
		onRemovePoint
	}: Props = $props();

	let svgEl: SVGSVGElement | undefined = $state();
	let draggingId = $state<number | null>(null);
	let didDrag = $state(false);
	let hoveredId = $state<number | null>(null);

	const preset = $derived(DATASET_PRESETS[presetId]);
	const stats = $derived(computeDescriptiveStats(points));

	// MLU-Explain 4-quartile slice colors (25% / 25% / 25% / 25%)
	const QUARTILE_COLORS: Record<0 | 1 | 2 | 3, string> = {
		0: '#2074d5',
		1: '#007faa',
		2: '#7c5aed',
		3: '#ff9900'
	};

	// Spacious MLU-Explain SVG proportions (legible 660px viewBox directly on --paper)
	const width = 660;
	const dotPanelH = 242;
	const margin = { left: 46, right: 34, top: 54, bottom: 58 };
	const innerW = width - margin.left - margin.right;
	const dotBaselineY = dotPanelH - margin.top - 12;
	const extraFulcrumSpace = $derived(showFulcrum && !showBoxPlot ? 32 : 0);
	const axisY = $derived(showBoxPlot ? dotBaselineY + 98 : dotBaselineY + extraFulcrumSpace);
	const totalH = $derived(margin.top + axisY + margin.bottom);

	const xScale = $derived(d3.scaleLinear().domain(preset.domain).range([0, innerW]));
	const xTicks = $derived(xScale.ticks(6));

	// Z-score ticks in data coordinates when zScoreMode is enabled
	const zTicks = $derived.by(() => {
		if (!zScoreMode || stats.std <= 0) return [];
		const candidates = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
		return candidates
			.map((z) => ({ z, value: stats.mean + z * stats.std }))
			.filter((t) => t.value >= preset.domain[0] && t.value <= preset.domain[1]);
	});

	// Background histogram bars
	const histBins = $derived.by(() => {
		const binner = d3
			.bin<DataPoint, number>()
			.value((d) => d.value)
			.domain(preset.domain)
			.thresholds(16);
		const raw = binner(points);
		const maxLen = Math.max(d3.max(raw, (b) => b.length) ?? 1, 1);
		return raw.map((b) => ({
			x0: b.x0 ?? preset.domain[0],
			x1: b.x1 ?? preset.domain[1],
			count: b.length,
			height: (b.length / maxLen) * (dotBaselineY - 30)
		}));
	});

	// Collision-free stacked dot layout (larger 7.5px radius for comfortable direct manipulation)
	const positionedPoints = $derived.by(() => {
		const r = 7.5;
		const minDx = r * 2.08;
		const rowStep = r * 2.18;
		const sorted = [...points].sort((a, b) => a.value - b.value || a.id - b.id);
		const rows: number[][] = [];

		return sorted.map((p) => {
			const cx = xScale(p.value);
			let rowIdx = 0;
			while (true) {
				if (!rows[rowIdx]) rows[rowIdx] = [];
				const collides = rows[rowIdx].some((otherX) => Math.abs(otherX - cx) < minDx);
				if (!collides) {
					rows[rowIdx].push(cx);
					break;
				}
				rowIdx++;
			}
			const cy = Math.max(14, dotBaselineY - r - 2 - rowIdx * rowStep);
			const isOutlier = stats.outlierIds.has(p.id);
			const quartile = getQuartileBucket(p.value, stats);
			return { ...p, cx, cy, isOutlier, quartile };
		});
	});

	// Uniformly scaled true geometric squares whose areas are strictly proportional to (x - x̄)²
	const squaredBoxes = $derived.by(() => {
		if (!showSquaredDevs || !showMean || positionedPoints.length === 0) return [];
		const meanX = xScale(stats.mean);
		const maxDx = Math.max(...positionedPoints.map((pt) => Math.abs(pt.cx - meanX)), 1);
		const maxAllowedSide = dotBaselineY - 26;
		const scale = Math.min(1, maxAllowedSide / maxDx);

		// Draw smaller squares first, largest last so the outlier dominance is unmistakable
		return [...positionedPoints]
			.map((pt) => {
				const rawDx = pt.cx - meanX;
				const side = Math.abs(rawDx) * scale;
				const x = rawDx >= 0 ? meanX : meanX - side;
				const y = dotBaselineY - side;
				const isLargest = pt.id === stats.maxDevPointId;
				return { id: pt.id, x, y, side, isLargest, isOutlier: pt.isOutlier };
			})
			.sort((a, b) => a.side - b.side);
	});

	function clientXToValue(clientX: number): number {
		if (!svgEl) return preset.domain[0];
		const rect = svgEl.getBoundingClientRect();
		const scaleX = width / rect.width;
		const svgX = (clientX - rect.left) * scaleX - margin.left;
		const clampedX = Math.max(0, Math.min(innerW, svgX));
		const rawVal = xScale.invert(clampedX);
		const snapped = Math.round(rawVal / preset.step) * preset.step;
		return Math.max(preset.domain[0], Math.min(preset.domain[1], Number(snapped.toFixed(2))));
	}

	function handleDotPointerDown(e: PointerEvent, id: number) {
		if (!interactive || !onMovePoint) return;
		e.stopPropagation();
		draggingId = id;
		didDrag = false;
		(e.currentTarget as SVGCircleElement).setPointerCapture(e.pointerId);
	}

	function handleSvgPointerMove(e: PointerEvent) {
		if (draggingId === null || !onMovePoint) return;
		didDrag = true;
		onMovePoint(draggingId, clientXToValue(e.clientX));
	}

	function handleSvgPointerUp() {
		draggingId = null;
	}

	function handlePlotClick(e: MouseEvent) {
		if (!interactive || !onAddPointAt || didDrag) {
			didDrag = false;
			return;
		}
		if (!svgEl) return;
		const rect = svgEl.getBoundingClientRect();
		const scaleY = totalH / rect.height;
		const svgY = (e.clientY - rect.top) * scaleY - margin.top;
		// Only add when clicking inside the upper dot-plot area
		if (svgY >= 0 && svgY <= dotBaselineY) {
			onAddPointAt(clientXToValue(e.clientX));
		}
	}

	function dotFill(pt: { isOutlier: boolean; quartile: 0 | 1 | 2 | 3 }): string {
		if (pt.isOutlier) return '#df2a5d';
		if (showQuartileTint) return QUARTILE_COLORS[pt.quartile];
		return '#ff9900';
	}

	function fmt(v: number): string {
		return Number.isInteger(v) ? String(v) : v.toFixed(1);
	}
</script>

<div class="chart-wrap">
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<svg
		bind:this={svgEl}
		role="application"
		aria-label={`Interactive dot plot for ${preset.label}`}
		viewBox={`0 0 ${width} ${totalH}`}
		class="mlu-svg"
		class:is-dragging={draggingId !== null}
		onpointermove={handleSvgPointerMove}
		onpointerup={handleSvgPointerUp}
		onpointercancel={handleSvgPointerUp}
		onclick={handlePlotClick}
	>
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			<!-- Subtle dashed vertical gridlines -->
			{#if zScoreMode && zTicks.length > 0}
				{#each zTicks as zt}
					<line
						class="grid-line"
						x1={xScale(zt.value)}
						x2={xScale(zt.value)}
						y1="0"
						y2={axisY}
					/>
				{/each}
			{:else}
				{#each xTicks as tick}
					<line class="grid-line" x1={xScale(tick)} x2={xScale(tick)} y1="0" y2={axisY} />
				{/each}
			{/if}

			<!-- Subtle horizontal gridlines -->
			{#each [0.25, 0.5, 0.75] as frac}
				<line
					class="grid-line"
					x1="0"
					x2={innerW}
					y1={dotBaselineY * frac}
					y2={dotBaselineY * frac}
				/>
			{/each}

			<!-- ±1 SD Shaded Band -->
			{#if showStdBand && stats.std > 0}
				{@const sdLeft = xScale(Math.max(preset.domain[0], stats.mean - stats.std))}
				{@const sdRight = xScale(Math.min(preset.domain[1], stats.mean + stats.std))}
				<rect
					class="smooth"
					x={sdLeft}
					y="0"
					width={Math.max(0, sdRight - sdLeft)}
					height={dotBaselineY}
					fill="#ff9900"
					opacity="0.13"
				/>
				<line
					class="smooth"
					x1={sdLeft}
					x2={sdLeft}
					y1="0"
					y2={dotBaselineY}
					stroke="#ff9900"
					stroke-width="1.5"
					stroke-dasharray="4 3"
				/>
				<line
					class="smooth"
					x1={sdRight}
					x2={sdRight}
					y1="0"
					y2={dotBaselineY}
					stroke="#ff9900"
					stroke-width="1.5"
					stroke-dasharray="4 3"
				/>
			{/if}

			<!-- Proportional Squared Deviation Areas: Area ∝ (xᵢ - x̄)² -->
			{#if showSquaredDevs && squaredBoxes.length > 0}
				{#each squaredBoxes as sq (sq.id)}
					<rect
						x={sq.x}
						y={sq.y}
						width={sq.side}
						height={sq.side}
						fill="#df2a5d"
						fill-opacity={sq.isLargest ? 0.16 : 0.05}
						stroke="#df2a5d"
						stroke-width={sq.isLargest ? 1.8 : 0.8}
						stroke-opacity={sq.isLargest ? 0.8 : 0.3}
						class="pointer-events-none"
					/>
				{/each}
			{/if}

			<!-- Subtle Histogram Silhouette -->
			{#each histBins as b}
				{#if b.count > 0}
					<rect
						x={xScale(b.x0) + 1}
						y={dotBaselineY - b.height}
						width={Math.max(1, xScale(b.x1) - xScale(b.x0) - 2)}
						height={b.height}
						fill="#232f3e"
						opacity="0.07"
						class="pointer-events-none"
					/>
				{/if}
			{/each}

			<!-- Horizontal Deviation Stems from each dot to the Mean -->
			{#if showDeviations && showMean}
				{@const meanX = xScale(stats.mean)}
				{#each positionedPoints as pt (pt.id)}
					<line
						x1={pt.cx}
						y1={pt.cy}
						x2={meanX}
						y2={pt.cy}
						stroke="#df2a5d"
						stroke-width={pt.isOutlier ? 2.4 : 1.4}
						opacity={pt.isOutlier ? 0.8 : 0.4}
						class="pointer-events-none"
					/>
				{/each}
			{/if}

			<!-- Dot-plot Baseline -->
			<line class="axis-line" x1="0" x2={innerW} y1={dotBaselineY} y2={dotBaselineY} />

			<!-- Seesaw Fulcrum Triangle directly underneath Mean (shows Σ(xᵢ - x̄) = 0) -->
			{#if showFulcrum && showMean}
				{@const meanX = xScale(stats.mean)}
				<g transform={`translate(${meanX}, ${dotBaselineY})`} class="pointer-events-none">
					<polygon points="0,1 -9,14 9,14" fill="#df2a5d" stroke="#232f3e" stroke-width="1.3" />
					<text x="-15" y="13" text-anchor="end" class="fulcrum-text">
						&larr; {stats.negPull.toFixed(0)}
					</text>
					<text x="15" y="13" text-anchor="start" class="fulcrum-text">
						+{stats.posPull.toFixed(0)} &rarr;
					</text>
				</g>
			{/if}

			<!-- Median Solid Line -->
			{#if showMedian}
				{@const medX = xScale(stats.median)}
				{@const closeToMean = showMean && Math.abs(xScale(stats.mean) - medX) < 105}
				<line
					class="smooth"
					x1={medX}
					x2={medX}
					y1="-10"
					y2={showBoxPlot ? axisY : dotBaselineY}
					stroke="#007faa"
					stroke-width="3"
				/>
				<text
					x={medX}
					y="-18"
					text-anchor={closeToMean && stats.mean >= stats.median ? 'end' : 'middle'}
					dx={closeToMean && stats.mean >= stats.median ? -8 : 0}
					class="marker-label median"
				>
					MEDIAN: {fmt(stats.median)}
				</text>
			{/if}

			<!-- Mean Dashed Line -->
			{#if showMean}
				{@const meanX = xScale(stats.mean)}
				{@const closeToMed = showMedian && Math.abs(meanX - xScale(stats.median)) < 105}
				<line
					class="smooth"
					x1={meanX}
					x2={meanX}
					y1="-10"
					y2={showBoxPlot ? axisY : dotBaselineY}
					stroke="#df2a5d"
					stroke-width="2.8"
					stroke-dasharray="5 3"
				/>
				<text
					x={meanX}
					y="-18"
					text-anchor={closeToMed && stats.mean >= stats.median ? 'start' : 'middle'}
					dx={closeToMed && stats.mean >= stats.median ? 8 : 0}
					class="marker-label mean"
				>
					MEAN: {fmt(stats.mean)}
				</text>
			{/if}

			<!-- Foreground Badge for ±1 SD or Largest Variance Square (painted ABOVE lines) -->
			{#if showSquaredDevs && squaredBoxes.length > 0}
				{@const big = squaredBoxes[squaredBoxes.length - 1]}
				{#if big && big.side > 28}
					<text
						x={big.x + big.side / 2}
						y={Math.max(14, big.y + big.side / 2)}
						text-anchor="middle"
						class="highlight-text"
					>
						1 POINT = {stats.maxPointVarShare.toFixed(0)}% OF VARIANCE
					</text>
				{/if}
			{:else if showStdBand && stats.std > 0}
				{@const sdLeft = xScale(Math.max(preset.domain[0], stats.mean - stats.std))}
				{@const sdRight = xScale(Math.min(preset.domain[1], stats.mean + stats.std))}
				<text x={(sdLeft + sdRight) / 2} y="14" text-anchor="middle" class="highlight-text">
					±1 SD ({fmt(stats.std)} {preset.unit})
				</text>
			{/if}

			<!-- Draggable / Removable Observation Circles -->
			{#each positionedPoints as pt (pt.id)}
				{@const isDragging = draggingId === pt.id}
				{@const isHovered = hoveredId === pt.id}
				<g>
					{#if pt.isOutlier || isDragging}
						<circle
							cx={pt.cx}
							cy={pt.cy}
							r={isDragging ? 14 : 11}
							fill={pt.isOutlier ? '#df2a5d' : '#ff9900'}
							opacity="0.22"
							class="pointer-events-none"
						/>
					{/if}
					<circle
						cx={pt.cx}
						cy={pt.cy}
						r={isDragging ? 9 : isHovered ? 8.5 : 7.3}
						fill={dotFill(pt)}
						stroke="#232f3e"
						stroke-width={isDragging || isHovered ? 2 : 1.2}
						class={interactive ? 'dot interactive' : 'dot'}
						role="slider"
						tabindex={interactive ? 0 : -1}
						aria-label={`Observation ${pt.id}: ${fmt(pt.value)} ${preset.unit}`}
						aria-valuemin={preset.domain[0]}
						aria-valuemax={preset.domain[1]}
						aria-valuenow={pt.value}
						onpointerdown={(e) => handleDotPointerDown(e, pt.id)}
						onpointerenter={() => (hoveredId = pt.id)}
						onpointerleave={() => (hoveredId = null)}
						onclick={(e) => e.stopPropagation()}
						ondblclick={(e) => {
							e.stopPropagation();
							if (interactive && onRemovePoint && points.length > 4) {
								onRemovePoint(pt.id);
							}
						}}
						onkeydown={(e) => {
							if (!interactive || !onMovePoint) return;
							if (e.key === 'ArrowRight') {
								e.preventDefault();
								onMovePoint(pt.id, Math.min(preset.domain[1], pt.value + preset.step * 2));
							} else if (e.key === 'ArrowLeft') {
								e.preventDefault();
								onMovePoint(pt.id, Math.max(preset.domain[0], pt.value - preset.step * 2));
							} else if ((e.key === 'Backspace' || e.key === 'Delete') && onRemovePoint && points.length > 4) {
								e.preventDefault();
								onRemovePoint(pt.id);
							}
						}}
					/>
					{#if isDragging || isHovered || (pt.label && pt.isOutlier)}
						<text x={pt.cx} y={pt.cy - 14} text-anchor="middle" class="highlight-text">
							{#if isDragging || isHovered}
								{zScoreMode && stats.std > 0
									? `z = ${((pt.value - stats.mean) / stats.std).toFixed(2)}σ`
									: `${fmt(pt.value)} ${preset.unit}`}
							{:else}
								{pt.label}
							{/if}
						</text>
					{/if}
				</g>
			{/each}

			<!-- Tukey Box Plot & 1.5×IQR Fences -->
			{#if showBoxPlot && stats.count > 0}
				{@const boxY = dotBaselineY + 48}
				{@const boxH = 30}
				{@const q1X = xScale(stats.q1)}
				{@const medX = xScale(stats.median)}
				{@const q3X = xScale(stats.q3)}
				{@const wLowX = xScale(stats.whiskerLow)}
				{@const wHighX = xScale(stats.whiskerHigh)}
				{@const narrowBox = q3X - q1X < 105}

				<!-- Upper 1.5*IQR fence -->
				{#if stats.upperFence <= preset.domain[1]}
					{@const ufX = xScale(stats.upperFence)}
					<line
						x1={ufX}
						x2={ufX}
						y1={dotBaselineY + 8}
						y2={axisY - 4}
						stroke="#7c5aed"
						stroke-width="1.6"
						stroke-dasharray="4 3"
					/>
					<text x={ufX + 5} y={boxY - 17} class="fence-label">
						1.5×IQR FENCE ({fmt(stats.upperFence)})
					</text>
				{/if}

				<!-- Lower 1.5*IQR fence -->
				{#if stats.lowerFence >= preset.domain[0]}
					{@const lfX = xScale(stats.lowerFence)}
					<line
						x1={lfX}
						x2={lfX}
						y1={dotBaselineY + 8}
						y2={axisY - 4}
						stroke="#7c5aed"
						stroke-width="1.6"
						stroke-dasharray="4 3"
					/>
				{/if}

				<!-- Whiskers -->
				<line x1={wLowX} x2={q1X} y1={boxY} y2={boxY} stroke="#232f3e" stroke-width="2" />
				<line x1={q3X} x2={wHighX} y1={boxY} y2={boxY} stroke="#232f3e" stroke-width="2" />
				<line x1={wLowX} x2={wLowX} y1={boxY - 9} y2={boxY + 9} stroke="#232f3e" stroke-width="2" />
				<line
					x1={wHighX}
					x2={wHighX}
					y1={boxY - 9}
					y2={boxY + 9}
					stroke="#232f3e"
					stroke-width="2"
				/>

				<!-- IQR Box (Q1 to Q3) -->
				<rect
					x={q1X}
					y={boxY - boxH / 2}
					width={Math.max(2, q3X - q1X)}
					height={boxH}
					fill="#7c5aed"
					fill-opacity="0.2"
					stroke="#232f3e"
					stroke-width="2"
				/>

				<!-- Median bar inside box -->
				<line
					x1={medX}
					x2={medX}
					y1={boxY - boxH / 2}
					y2={boxY + boxH / 2}
					stroke="#007faa"
					stroke-width="3.2"
				/>

				<!-- Outliers on box row -->
				{#each points.filter((p) => stats.outlierIds.has(p.id)) as out (out.id)}
					<circle
						cx={xScale(out.value)}
						cy={boxY}
						r="4.8"
						fill="#df2a5d"
						stroke="#232f3e"
						stroke-width="1.2"
					/>
				{/each}

				<!-- Q1 / Q3 annotations (auto-spread outward when narrow) -->
				<text
					x={narrowBox ? q1X - 6 : q1X}
					y={boxY + 30}
					text-anchor={narrowBox ? 'end' : 'middle'}
					class="quartile-label"
				>
					Q1 {fmt(stats.q1)}
				</text>
				<text
					x={narrowBox ? q3X + 6 : q3X}
					y={boxY + 30}
					text-anchor={narrowBox ? 'start' : 'middle'}
					class="quartile-label"
				>
					Q3 {fmt(stats.q3)}
				</text>
			{/if}

			<!-- Bottom Axis Line & Ticks (Raw Units OR Standardized Z-Scores) -->
			<line class="axis-line" x1="0" x2={innerW} y1={axisY} y2={axisY} />
			{#if zScoreMode && zTicks.length > 0}
				{#each zTicks as zt}
					<g transform={`translate(${xScale(zt.value)}, ${axisY})`}>
						<line y2="5" stroke="#232f3e" stroke-width="1.2" />
						<text class="axis-text" y="19" text-anchor="middle" font-weight={zt.z === 0 ? '700' : '400'}>
							{zt.z === 0 ? '0σ' : `${zt.z > 0 ? '+' : ''}${zt.z}σ`}
						</text>
					</g>
				{/each}
			{:else}
				{#each xTicks as tick}
					<g transform={`translate(${xScale(tick)}, ${axisY})`}>
						<line y2="5" stroke="#232f3e" stroke-width="1" />
						<text class="axis-text" y="19" text-anchor="middle">{tick}</text>
					</g>
				{/each}
			{/if}

			<!-- Uppercase MLU Axis Label -->
			<text class="axis-label" x={innerW / 2} y={axisY + 42} text-anchor="middle">
				{zScoreMode ? `Z-SCORE: (X − MEAN) / STD  [σ UNITS]` : preset.label}
			</text>
		</g>
	</svg>

	<!-- Optional 4-Quartile Legend when Quartile Slicing is Active -->
	{#if showQuartileTint}
		<div class="quartile-legend">
			<span><i style="background:#2074d5"></i>Q1 (0–25%)</span>
			<span><i style="background:#007faa"></i>Q2 (25–50%)</span>
			<span><i style="background:#7c5aed"></i>Q3 (50–75%)</span>
			<span><i style="background:#ff9900"></i>Q4 (75–100%)</span>
			<span><i style="background:#df2a5d"></i>Outlier</span>
		</div>
	{/if}

	{#if interactive}
		<p class="drag-caption">
			&#8596; Drag any dot{onAddPointAt ? ' · Click empty plot to add' : ''}{onRemovePoint
				? ' · Double-click dot to remove'
				: ''} (n={stats.count}, skew={stats.skew >= 0 ? '+' : ''}{stats.skew.toFixed(2)})
		</p>
	{/if}
</div>

<style>
	.chart-wrap {
		width: 100%;
	}

	svg.mlu-svg {
		display: block;
		width: 100%;
		height: auto;
		user-select: none;
		touch-action: none;
		overflow: visible;
	}

	svg.mlu-svg:not(.is-dragging) .smooth {
		transition: all 240ms ease;
	}

	.dot {
		transition: r 120ms ease, fill 200ms ease;
	}

	.dot.interactive {
		cursor: grab;
	}

	.dot.interactive:active {
		cursor: grabbing;
	}

	.marker-label {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 13.5px;
		font-weight: 700;
		letter-spacing: 0.4px;
	}

	.marker-label.median {
		fill: #007faa;
	}

	.marker-label.mean {
		fill: #df2a5d;
	}

	.fulcrum-text {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 12.5px;
		font-weight: 700;
		fill: #df2a5d;
	}

	.fence-label {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 12px;
		font-weight: 700;
		fill: #7c5aed;
	}

	.quartile-label {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 12.5px;
		font-weight: 700;
		fill: #232f3e;
	}

	.quartile-legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.9rem;
		margin-top: 0.5rem;
		font-family: var(--font-sans);
		font-size: 13px;
		font-weight: 500;
		color: var(--squidink);
	}

	.quartile-legend span {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}

	.quartile-legend i {
		display: inline-block;
		width: 11px;
		height: 11px;
		border: 1px solid #232f3e;
	}

	.drag-caption {
		text-align: center;
		font-family: var(--font-sans);
		font-variant-numeric: tabular-nums;
		font-size: 13.5px;
		color: #3f4d5c;
		margin: 0.7rem 0 0;
		line-height: 1.5;
	}
</style>
