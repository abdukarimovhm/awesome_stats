<script lang="ts">
	import {
		DEPT_COLORS,
		TEAM_ROWS,
		computeBonusNaStats,
		computeGroupByDept,
		computeSalaryZScores,
		type AggMetric,
		type Department,
		type NaStrategy
	} from '$lib/stats/pandasIntro';

	export type StageMode = 'anatomy' | 'mask' | 'vectorize' | 'groupby' | 'missing';

	interface Props {
		mode: StageMode;
		selectedDepts?: Department[];
		minSalary?: number;
		aggMetric?: AggMetric;
		naStrategy?: NaStrategy;
	}

	let {
		mode = 'anatomy',
		selectedDepts = ['Engineering', 'Product', 'Design'],
		minSalary = 115,
		aggMetric = 'mean',
		naStrategy = 'skipna'
	}: Props = $props();

	let selectedCol = $state<'name' | 'dept' | 'exp_yrs' | 'salary_k' | 'bonus_k'>('salary_k');

	const rowMatches = $derived(
		new Map(
			TEAM_ROWS.map((r) => [r.id, selectedDepts.includes(r.dept) && r.salary_k >= minSalary])
		)
	);

	const filteredRows = $derived(TEAM_ROWS.filter((r) => rowMatches.get(r.id)));
	const zScores = $derived(computeSalaryZScores(filteredRows.length > 0 ? filteredRows : TEAM_ROWS));
	const groups = $derived(computeGroupByDept(filteredRows.length > 0 ? filteredRows : TEAM_ROWS));
	const bonusStats = $derived(computeBonusNaStats(TEAM_ROWS));

	const selectedSeriesInfo = $derived.by(() => {
		if (selectedCol === 'name') {
			return { dtype: 'object (str)', nonNull: '12 / 12', extra: '12 unique names' };
		}
		if (selectedCol === 'dept') {
			return { dtype: 'object (category)', nonNull: '12 / 12', extra: '3 groups (Eng: 5, Prod: 4, Des: 3)' };
		}
		if (selectedCol === 'exp_yrs') {
			const vals = TEAM_ROWS.map((r) => r.exp_yrs);
			const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
			return { dtype: 'int64', nonNull: '12 / 12', extra: `mean = ${mean.toFixed(1)} yrs · min = 1 · max = 8` };
		}
		if (selectedCol === 'salary_k') {
			const vals = TEAM_ROWS.map((r) => r.salary_k);
			const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
			return { dtype: 'int64', nonNull: '12 / 12', extra: `mean = $${mean.toFixed(1)}k · min = $84k · max = $156k` };
		}
		return {
			dtype: 'float64 (nullable)',
			nonNull: `${bonusStats.nonNullCount} / ${bonusStats.totalCount} (${bonusStats.nanCount} NaN)`,
			extra: `mean (skipna) = $${bonusStats.skipnaMean.toFixed(1)}k · median = $${bonusStats.bonusMedian.toFixed(1)}k`
		};
	});

	function displayBonus(val: number | null): { text: string; kind: 'real' | 'nan' | 'filled' } {
		if (val !== null) return { text: String(val), kind: 'real' };
		if (naStrategy === 'fill_zero') return { text: '0.0', kind: 'filled' };
		if (naStrategy === 'fill_median') return { text: bonusStats.bonusMedian.toFixed(1), kind: 'filled' };
		return { text: 'NaN', kind: 'nan' };
	}

	const maxGroupVal = $derived(
		Math.max(
			...groups.map((g) => (aggMetric === 'mean' ? g.mean : aggMetric === 'median' ? g.median : g.std)),
			1
		)
	);
</script>

<div class="df-stage">
	{#if mode === 'anatomy' || mode === 'mask' || mode === 'vectorize'}
		<!-- Stage Header Bar -->
		<div class="stage-bar">
			{#if mode === 'anatomy'}
				<span class="stage-label">DATAFRAME ANATOMY — CLICK ANY COLUMN HEADER TO INSPECT ITS SERIES</span>
				<span class="stage-stat">shape: (12, 5)</span>
			{:else if mode === 'mask'}
				<span class="stage-label">BOOLEAN MASK: salary_k &ge; {minSalary} &amp; dept filter</span>
				<span class="stage-stat">matched: {filteredRows.length} / {TEAM_ROWS.length}</span>
			{:else}
				<span class="stage-label">VECTORIZED .assign() — ELEMENT-BY-ELEMENT WITHOUT FOR-LOOPS</span>
				<span class="stage-stat">rows: {filteredRows.length}</span>
			{/if}
		</div>

		<!-- Crisp MLU-Explain Tabular DataFrame -->
		<div class="table-scroll">
			<table class="df-table">
				<thead>
					<tr>
						<th class="idx-col" title="DataFrame Index">idx</th>
						{#if mode === 'mask'}
							<th class="mask-col">mask</th>
						{/if}
						<th>
							<button
								type="button"
								class="col-btn"
								class:selected={mode === 'anatomy' && selectedCol === 'name'}
								onclick={() => (selectedCol = 'name')}
							>
								name
							</button>
						</th>
						<th>
							<button
								type="button"
								class="col-btn"
								class:selected={mode === 'anatomy' && selectedCol === 'dept'}
								onclick={() => (selectedCol = 'dept')}
							>
								dept
							</button>
						</th>
						<th class="num">
							<button
								type="button"
								class="col-btn"
								class:selected={mode === 'anatomy' && selectedCol === 'exp_yrs'}
								onclick={() => (selectedCol = 'exp_yrs')}
							>
								exp_yrs
							</button>
						</th>
						<th class="num">
							<button
								type="button"
								class="col-btn"
								class:selected={mode === 'anatomy' && selectedCol === 'salary_k'}
								onclick={() => (selectedCol = 'salary_k')}
							>
								salary_k
							</button>
						</th>
						<th class="num">
							<button
								type="button"
								class="col-btn"
								class:selected={mode === 'anatomy' && selectedCol === 'bonus_k'}
								onclick={() => (selectedCol = 'bonus_k')}
							>
								bonus_k
							</button>
						</th>
						{#if mode === 'vectorize'}
							<th class="num derived-col">total_comp_k</th>
							<th class="num derived-col">salary_z</th>
						{/if}
					</tr>
				</thead>
				<tbody>
					{#each TEAM_ROWS as row (row.id)}
						{@const matched = rowMatches.get(row.id) ?? true}
						{@const dim = (mode === 'mask' || mode === 'vectorize') && !matched}
						{@const z = zScores.get(row.id) ?? 0}
						<tr class:dimmed={dim}>
							<td class="idx-cell">{row.id}</td>
							{#if mode === 'mask'}
								<td class="mask-cell" class:is-true={matched} class:is-false={!matched}>
									{matched ? 'True' : 'False'}
								</td>
							{/if}
							<td class:col-hl={mode === 'anatomy' && selectedCol === 'name'}>{row.name}</td>
							<td class:col-hl={mode === 'anatomy' && selectedCol === 'dept'}>
								<span class="dept-dot" style={`background:${DEPT_COLORS[row.dept]}`}></span>
								{row.dept}
							</td>
							<td class="num" class:col-hl={mode === 'anatomy' && selectedCol === 'exp_yrs'}>
								{row.exp_yrs}
							</td>
							<td class="num" class:col-hl={mode === 'anatomy' && selectedCol === 'salary_k'}>
								{row.salary_k}
							</td>
							<td
								class="num"
								class:col-hl={mode === 'anatomy' && selectedCol === 'bonus_k'}
								class:nan-cell={row.bonus_k === null}
							>
								{row.bonus_k === null ? 'NaN' : row.bonus_k}
							</td>
							{#if mode === 'vectorize'}
								<td class="num derived-cell">
									{dim ? '—' : row.salary_k + (row.bonus_k ?? 0)}
								</td>
								<td class="num derived-cell">
									{#if dim}
										—
									{:else}
										<span class:z-pos={z >= 0} class:z-neg={z < 0}>
											{z >= 0 ? '+' : ''}{z.toFixed(2)}σ
										</span>
									{/if}
								</td>
							{/if}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>

		{#if mode === 'anatomy'}
			<div class="series-inspector">
				<span class="si-name">df["{selectedCol}"]</span>
				<span class="si-meta">dtype: <strong>{selectedSeriesInfo.dtype}</strong></span>
				<span class="si-meta">non-null: <strong>{selectedSeriesInfo.nonNull}</strong></span>
				<span class="si-meta">{selectedSeriesInfo.extra}</span>
			</div>
		{/if}
	{:else if mode === 'groupby'}
		<!-- Visual SPLIT -> APPLY -> COMBINE Diagram -->
		<div class="stage-bar">
			<span class="stage-label">SPLIT &rarr; APPLY &rarr; COMBINE: df.groupby("dept")["salary_k"].agg(...)</span>
			<span class="stage-stat">{groups.length} groups · {filteredRows.length} rows</span>
		</div>

		<div class="sac-grid">
			<!-- SPLIT column -->
			<div class="sac-col">
				<div class="sac-heading">1. SPLIT BY DEPT</div>
				<div class="split-groups">
					{#each groups as g (g.dept)}
						<div class="split-card" style={`border-top: 4px solid ${DEPT_COLORS[g.dept]}`}>
							<div class="split-head">
								<strong style={`color: ${DEPT_COLORS[g.dept]}`}>{g.dept}</strong>
								<span>n = {g.count}</span>
							</div>
							<div class="split-rows">
								{#each g.rows as r (r.id)}
									<div class="split-row">
										<span>{r.name}</span>
										<strong>${r.salary_k}k</strong>
									</div>
								{/each}
							</div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Arrow -->
			<div class="sac-arrow" aria-hidden="true">
				<span>.agg()</span>
				<strong>&rarr;</strong>
			</div>

			<!-- COMBINE column -->
			<div class="sac-col">
				<div class="sac-heading">2. APPLY &amp; COMBINE</div>
				<table class="df-table compact">
					<thead>
						<tr>
							<th>dept</th>
							<th class="num">n</th>
							<th class="num" class:metric-hl={aggMetric === 'mean'}>mean</th>
							<th class="num" class:metric-hl={aggMetric === 'median'}>median</th>
							<th class="num" class:metric-hl={aggMetric === 'std'}>std</th>
						</tr>
					</thead>
					<tbody>
						{#each groups as g (g.dept)}
							<tr>
								<td>
									<span class="dept-dot" style={`background:${DEPT_COLORS[g.dept]}`}></span>
									<strong>{g.dept}</strong>
								</td>
								<td class="num">{g.count}</td>
								<td class="num" class:metric-hl={aggMetric === 'mean'}>{g.mean.toFixed(1)}</td>
								<td class="num" class:metric-hl={aggMetric === 'median'}>{g.median.toFixed(1)}</td>
								<td class="num" class:metric-hl={aggMetric === 'std'}>{g.std.toFixed(1)}</td>
							</tr>
						{/each}
					</tbody>
				</table>

				<!-- Clean Length-Encoded Comparison Bars (dashboard-design-skill Rung 2) -->
				<div class="group-bars">
					<div class="bars-title">COMPARISON BY {aggMetric.toUpperCase()} ($k)</div>
					{#each groups as g (g.dept)}
						{@const val = aggMetric === 'mean' ? g.mean : aggMetric === 'median' ? g.median : g.std}
						<div class="bar-row">
							<span class="bar-name">{g.dept}</span>
							<div class="bar-track">
								<div
									class="bar-fill"
									style={`width:${Math.max(8, (val / maxGroupVal) * 100)}%; background:${DEPT_COLORS[g.dept]}`}
								></div>
							</div>
							<span class="bar-val">{val.toFixed(1)}</span>
						</div>
					{/each}
				</div>
			</div>
		</div>
	{:else}
		<!-- Mode: MISSING VALUES (NaN) -->
		<div class="stage-bar">
			<span class="stage-label">THE NaN TRAP — HOW MISSING VALUES SHIFT YOUR MEAN</span>
			<span class="stage-stat">{bonusStats.nanCount} NaN cells in bonus_k</span>
		</div>

		<div class="missing-grid">
			<!-- Left: Highlighted bonus_k column -->
			<div>
				<table class="df-table compact">
					<thead>
						<tr>
							<th class="idx-col">idx</th>
							<th>name</th>
							<th class="num">bonus_k ({naStrategy})</th>
						</tr>
					</thead>
					<tbody>
						{#each TEAM_ROWS as row (row.id)}
							{@const disp = displayBonus(row.bonus_k)}
							<tr class:nan-row={row.bonus_k === null}>
								<td class="idx-cell">{row.id}</td>
								<td>{row.name}</td>
								<td
									class="num"
									class:nan-cell={disp.kind === 'nan'}
									class:filled-cell={disp.kind === 'filled'}
								>
									{disp.text}
									{#if row.bonus_k === null}
										<span class="nan-tag">
											{naStrategy === 'skipna' ? 'skipped' : 'filled'}
										</span>
									{/if}
								</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>

			<!-- Right: Side-by-side denominator & mean impact -->
			<div class="nan-compare">
				<div class="sac-heading">IMPACT ON MEAN BONUS ($k)</div>

				{#each [
					{
						id: 'skipna',
						label: 'skipna=True (default)',
						denom: `n = ${bonusStats.nonNullCount}`,
						val: bonusStats.skipnaMean,
						color: '#2074d5'
					},
					{
						id: 'fill_zero',
						label: 'fillna(0)',
						denom: `n = ${bonusStats.totalCount}`,
						val: bonusStats.fillZeroMean,
						color: '#df2a5d'
					},
					{
						id: 'fill_median',
						label: `fillna(median = ${bonusStats.bonusMedian.toFixed(1)})`,
						denom: `n = ${bonusStats.totalCount}`,
						val: bonusStats.fillMedianMean,
						color: '#007faa'
					}
				] as item}
					<div class="nan-card" class:active={naStrategy === item.id}>
						<div class="nan-card-top">
							<strong>{item.label}</strong>
							<span>{item.denom}</span>
						</div>
						<div class="bar-track tall">
							<div
								class="bar-fill"
								style={`width:${(item.val / 16) * 100}%; background:${item.color}`}
							></div>
						</div>
						<div class="nan-card-val" style={`color:${item.color}`}>
							mean = ${item.val.toFixed(2)}k
						</div>
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.df-stage {
		width: 100%;
		text-align: left;
		font-family: var(--font-mono);
		font-variant-numeric: tabular-nums;
	}

	.stage-bar {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.5rem;
		padding: 0.55rem 0.8rem;
		background: var(--squidink);
		color: var(--white);
		font-size: 12px;
		letter-spacing: 0.5px;
		border: 2px solid var(--squidink);
		border-bottom: 0;
	}

	.stage-label {
		font-weight: 700;
	}

	.stage-stat {
		color: #9ffcea;
		font-size: 12px;
	}

	.table-scroll {
		overflow-x: auto;
	}

	.df-table {
		width: 100%;
		border-collapse: collapse;
		background: var(--white);
		border: 2px solid var(--squidink);
		font-size: 13.5px;
	}

	.df-table.compact {
		font-size: 13px;
	}

	.df-table th,
	.df-table td {
		padding: 6px 9px;
		border: 1px solid #cfd6d8;
		text-align: left;
		color: var(--squidink);
	}

	.df-table th {
		background: #e6ebed;
		font-weight: 700;
		border-bottom: 2px solid var(--squidink);
	}

	.df-table th.num,
	.df-table td.num {
		text-align: right;
	}

	.df-table tr.dimmed td {
		opacity: 0.24;
	}

	.idx-col,
	.idx-cell {
		background: #eef1f7;
		color: #5b43c9 !important;
		font-weight: 700;
		width: 36px;
		text-align: center !important;
	}

	.mask-col {
		background: #dcebf5 !important;
		text-align: center !important;
	}

	.mask-cell {
		text-align: center !important;
		font-weight: 700;
	}

	.mask-cell.is-true {
		color: #007faa;
		background: rgba(0, 127, 170, 0.1);
	}

	.mask-cell.is-false {
		color: #df2a5d;
	}

	.col-btn {
		background: none;
		border: 0;
		padding: 0;
		font: inherit;
		color: inherit;
		cursor: pointer;
		text-decoration: underline;
		text-decoration-style: dotted;
		text-underline-offset: 3px;
	}

	.col-btn.selected {
		color: #2074d5;
		text-decoration-style: solid;
		text-decoration-thickness: 2px;
	}

	.col-hl {
		background: rgba(32, 116, 213, 0.12);
		font-weight: 600;
	}

	.dept-dot {
		display: inline-block;
		width: 9px;
		height: 9px;
		margin-right: 5px;
		border: 1px solid var(--squidink);
		vertical-align: middle;
	}

	.nan-cell {
		color: #df2a5d !important;
		font-weight: 700;
		background: repeating-linear-gradient(
			-45deg,
			rgba(223, 42, 93, 0.08),
			rgba(223, 42, 93, 0.08) 4px,
			transparent 4px,
			transparent 8px
		);
	}

	.filled-cell {
		color: #007faa !important;
		font-weight: 700;
		background: rgba(0, 127, 170, 0.12);
	}

	.nan-tag {
		display: inline-block;
		margin-left: 5px;
		font-size: 10.5px;
		text-transform: uppercase;
		opacity: 0.85;
	}

	.derived-col {
		background: #fff3dc !important;
		color: #9a5800 !important;
	}

	.derived-cell {
		background: rgba(255, 153, 0, 0.1);
		font-weight: 700;
	}

	.z-pos {
		color: #007faa;
	}

	.z-neg {
		color: #df2a5d;
	}

	.series-inspector {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.25rem;
		padding: 0.65rem 0.85rem;
		background: var(--white);
		border: 2px solid var(--squidink);
		border-top: 0;
		font-size: 13px;
		color: var(--squidink);
	}

	.si-name {
		font-weight: 700;
		color: #2074d5;
	}

	/* SPLIT-APPLY-COMBINE */
	.sac-grid {
		display: grid;
		grid-template-columns: 1fr auto 1.2fr;
		gap: 0.75rem;
		align-items: center;
		padding: 1rem;
		background: var(--white);
		border: 2px solid var(--squidink);
	}

	.sac-heading {
		font-family: var(--font-heavy);
		font-size: 12px;
		letter-spacing: 0.8px;
		margin-bottom: 0.55rem;
		color: var(--squidink);
	}

	.split-groups {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
	}

	.split-card {
		border: 2px solid var(--squidink);
		background: var(--paper);
		padding: 0.45rem 0.6rem;
		font-size: 12.5px;
	}

	.split-head {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.25rem;
		font-size: 12px;
	}

	.split-rows {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.65rem;
		font-size: 12px;
	}

	.split-row {
		display: inline-flex;
		gap: 0.25rem;
	}

	.sac-arrow {
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 12px;
		font-weight: 700;
		color: #2074d5;
	}

	.sac-arrow strong {
		font-size: 24px;
		line-height: 1;
	}

	.metric-hl {
		background: rgba(32, 116, 213, 0.14) !important;
		font-weight: 700;
	}

	.group-bars {
		margin-top: 0.9rem;
		padding-top: 0.7rem;
		border-top: 1px solid #d4dada;
	}

	.bars-title {
		font-size: 11.5px;
		font-weight: 700;
		margin-bottom: 0.5rem;
		color: #3f4d5c;
	}

	.bar-row {
		display: grid;
		grid-template-columns: 96px 1fr 48px;
		gap: 0.5rem;
		align-items: center;
		margin-bottom: 0.4rem;
		font-size: 12.5px;
	}

	.bar-track {
		height: 12px;
		background: #e6ebed;
		border: 1px solid var(--squidink);
	}

	.bar-track.tall {
		height: 14px;
		margin: 0.35rem 0;
	}

	.bar-fill {
		height: 100%;
		transition: width 220ms ease;
	}

	.bar-val {
		text-align: right;
		font-weight: 700;
	}

	/* MISSING VALUES GRID */
	.missing-grid {
		display: grid;
		grid-template-columns: 1.05fr 0.95fr;
		gap: 1rem;
		padding: 1rem;
		background: var(--white);
		border: 2px solid var(--squidink);
		align-items: start;
	}

	.nan-compare {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.nan-card {
		padding: 0.7rem 0.8rem;
		border: 2px solid #cbd2d4;
		background: var(--paper);
	}

	.nan-card.active {
		border: 3px solid var(--squidink);
		background: var(--white);
	}

	.nan-card-top {
		display: flex;
		justify-content: space-between;
		font-size: 12.5px;
	}

	.nan-card-val {
		font-size: 14px;
		font-weight: 700;
	}

	@media (max-width: 720px) {
		.sac-grid,
		.missing-grid {
			grid-template-columns: 100%;
		}

		.sac-arrow {
			transform: rotate(90deg);
			margin: 0.25rem 0;
		}
	}
</style>
