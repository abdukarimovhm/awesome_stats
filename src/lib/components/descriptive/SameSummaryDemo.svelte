<script lang="ts">
	import * as d3 from 'd3';
	import {
		SAME_SUMMARY_TWINS,
		computeDescriptiveStats,
		type DataPoint
	} from '$lib/stats/descriptive';

	const width = 780;
	const rowH = 104;
	const margin = { left: 20, right: 20, top: 38, bottom: 38 };
	const innerW = width - margin.left - margin.right;
	const totalH = margin.top + rowH * SAME_SUMMARY_TWINS.length + margin.bottom;

	const xScale = d3.scaleLinear().domain([0, 125]).range([0, innerW]);
	const xTicks = [0, 25, 50, 75, 100, 125];

	const rows = SAME_SUMMARY_TWINS.map((twin) => {
		const pts: DataPoint[] = twin.values.map((v, idx) => ({ id: idx + 1, value: v }));
		const stats = computeDescriptiveStats(pts);

		// Stack dots cleanly inside each row
		const r = 5.2;
		const minDx = r * 2.05;
		const rowStep = r * 2.1;
		const sorted = [...pts].sort((a, b) => a.value - b.value);
		const layers: number[][] = [];
		const dots = sorted.map((p) => {
			const cx = xScale(p.value);
			let layerIdx = 0;
			while (true) {
				if (!layers[layerIdx]) layers[layerIdx] = [];
				if (!layers[layerIdx].some((ox) => Math.abs(ox - cx) < minDx)) {
					layers[layerIdx].push(cx);
					break;
				}
				layerIdx++;
			}
			return { ...p, cx, dy: layerIdx * rowStep };
		});

		return { twin, stats, dots };
	});
</script>

<div class="same-summary-wrap">
	<svg viewBox={`0 0 ${width} ${totalH}`} class="mlu-svg" role="img" aria-label="Three distributions with identical mean 50 and standard deviation 16 but completely different shapes">
		<g transform={`translate(${margin.left}, ${margin.top})`}>
			<!-- Shared ±1 SD band (34 to 66) running down all 3 rows -->
			<rect
				x={xScale(34)}
				y="0"
				width={xScale(66) - xScale(34)}
				height={rowH * rows.length}
				fill="#ff9900"
				opacity="0.1"
			/>

			<!-- Shared vertical gridlines -->
			{#each xTicks as tick}
				<line class="grid-line" x1={xScale(tick)} x2={xScale(tick)} y1="0" y2={rowH * rows.length} />
			{/each}

			<!-- Shared Mean = 50 vertical line -->
			<line
				x1={xScale(50)}
				x2={xScale(50)}
				y1="-8"
				y2={rowH * rows.length}
				stroke="#df2a5d"
				stroke-width="2.2"
				stroke-dasharray="5 3"
			/>
			<text x={xScale(50)} y="-13" text-anchor="middle" class="shared-mean-label">
				ALL THREE: MEAN = 50.0 · STD = 16.0
			</text>

			<!-- 3 Stacked Rows -->
			{#each rows as row, idx}
				{@const baseY = (idx + 1) * rowH - 16}
				<g>
					<!-- Row Title & Contrasting Robust Stats -->
					<text x="4" y={idx * rowH + 16} class="row-title" fill={row.twin.color}>
						{row.twin.name}
					</text>
					<text x={innerW - 4} y={idx * rowH + 16} text-anchor="end" class="row-stats">
						Median={row.stats.median.toFixed(1)} · IQR={row.stats.iqr.toFixed(1)} · Skew={row.stats.skew >= 0 ? '+' : ''}{row.stats.skew.toFixed(2)}
					</text>

					<!-- Baseline -->
					<line x1="0" x2={innerW} y1={baseY} y2={baseY} stroke="#232f3e" stroke-width="1" opacity="0.45" />

					<!-- Median marker per row -->
					<line
						x1={xScale(row.stats.median)}
						x2={xScale(row.stats.median)}
						y1={baseY - 40}
						y2={baseY + 4}
						stroke="#007faa"
						stroke-width="2.2"
					/>

					<!-- Dots -->
					{#each row.dots as pt (pt.id)}
						<circle
							cx={pt.cx}
							cy={baseY - 6 - pt.dy}
							r="5.2"
							fill={row.twin.color}
							stroke="#232f3e"
							stroke-width="1"
						/>
					{/each}
				</g>
			{/each}

			<!-- Shared Bottom Axis -->
			<line class="axis-line" x1="0" x2={innerW} y1={rowH * rows.length} y2={rowH * rows.length} />
			{#each xTicks as tick}
				<g transform={`translate(${xScale(tick)}, ${rowH * rows.length})`}>
					<line y2="5" stroke="#232f3e" />
					<text class="axis-text" y="19" text-anchor="middle">{tick}</text>
				</g>
			{/each}
		</g>
	</svg>
</div>

<style>
	.same-summary-wrap {
		max-width: 860px;
		margin: 2rem auto 1.5rem;
		padding: 0 1rem;
	}

	svg.mlu-svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.shared-mean-label {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 13.5px;
		font-weight: 700;
		fill: #df2a5d;
		letter-spacing: 0.5px;
	}

	.row-title {
		font-family: var(--font-heavy);
		font-size: 15px;
		letter-spacing: 0.3px;
	}

	.row-stats {
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
		font-size: 13px;
		fill: #232f3e;
	}
</style>
