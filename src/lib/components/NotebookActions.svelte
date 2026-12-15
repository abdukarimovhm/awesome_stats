<script lang="ts">
	import { colabUrl, githubBlobUrl, githubTreeUrl } from '$lib/config/site';

	interface Props {
		notebookPath: string;
		dataPath?: string;
		downloadLabel?: string;
		csvLabel?: string;
		caption?: string;
		variant?: 'header' | 'lab';
		onDownloadNotebook: () => void;
		onDownloadCsv?: () => void;
	}

	let {
		notebookPath,
		dataPath = 'data',
		downloadLabel = '↓ Download Notebook (.ipynb)',
		csvLabel = '↓ Export CSV',
		caption = '',
		variant = 'header',
		onDownloadNotebook,
		onDownloadCsv
	}: Props = $props();

	let justDownloadedNb = $state(false);
	let justDownloadedCsv = $state(false);

	function handleNbClick() {
		onDownloadNotebook();
		justDownloadedNb = true;
		setTimeout(() => (justDownloadedNb = false), 1800);
	}

	function handleCsvClick() {
		if (!onDownloadCsv) return;
		onDownloadCsv();
		justDownloadedCsv = true;
		setTimeout(() => (justDownloadedCsv = false), 1800);
	}
</script>

<div class="nb-actions" class:lab={variant === 'lab'}>
	<div class="nb-buttons">
		<button type="button" class="mlu-btn" onclick={handleNbClick}>
			{justDownloadedNb ? '✓ Notebook Downloaded' : downloadLabel}
		</button>

		{#if onDownloadCsv}
			<button type="button" class="mlu-btn-secondary" onclick={handleCsvClick}>
				{justDownloadedCsv ? '✓ CSV Downloaded' : csvLabel}
			</button>
		{/if}

		<a
			class="mlu-btn-secondary nb-link"
			href={githubBlobUrl(notebookPath)}
			target="_blank"
			rel="noreferrer"
		>
			&#8599; View on GitHub
		</a>

		<a
			class="mlu-btn-secondary nb-link"
			href={colabUrl(notebookPath)}
			target="_blank"
			rel="noreferrer"
		>
			&#8599; Open in Colab
		</a>

		{#if variant === 'lab'}
			<a
				class="mlu-btn-secondary nb-link"
				href={githubTreeUrl(dataPath)}
				target="_blank"
				rel="noreferrer"
			>
				&#8599; data/ CSVs
			</a>
		{/if}
	</div>

	{#if caption}
		<p class="nb-caption">{caption}</p>
	{/if}
</div>

<style>
	.nb-actions {
		margin: 1.25rem auto 0;
		text-align: center;
	}

	.nb-actions.lab {
		max-width: 1140px;
		width: 95%;
		margin: 1.75rem auto 0;
		padding: 1rem 1.25rem;
		background: var(--white);
		border: 3px solid var(--squidink);
	}

	.nb-buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.55rem;
	}

	.nb-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
	}

	.nb-caption {
		margin: 0.65rem 0 0;
		font-family: var(--font-sans);
		font-size: 14px;
		line-height: 1.5;
		color: #3f4d5c;
	}
</style>
