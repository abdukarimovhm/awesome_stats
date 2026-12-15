<script lang="ts">
	import { highlightPython } from '$lib/python/highlight';
	import {
		runPythonInBrowser,
		type PyodideRunResult,
		type PyodideStatus
	} from '$lib/python/pyodide';

	interface Props {
		code: string;
		title?: string;
		subtitle?: string;
		packages?: string[];
		syncBadge?: string;
	}

	let {
		code,
		title = 'PYTHON + PANDAS',
		subtitle = '',
		packages = ['numpy', 'pandas'],
		syncBadge = 'LIVE SYNC'
	}: Props = $props();

	let interactiveMode = $state(false);
	let editableCode = $state('');
	let userEdited = $state(false);
	let copied = $state(false);

	let status = $state<PyodideStatus>('idle');
	let statusMessage = $state('');
	let result = $state<PyodideRunResult | null>(null);

	$effect(() => {
		if (!userEdited) {
			editableCode = code;
		}
	});

	const highlighted = $derived(highlightPython(code));
	const isBusy = $derived(
		status === 'loading-runtime' || status === 'loading-packages' || status === 'running'
	);

	async function copyCode() {
		try {
			await navigator.clipboard.writeText(interactiveMode ? editableCode : code);
			copied = true;
			setTimeout(() => (copied = false), 1600);
		} catch {
			// Ignore clipboard failures
		}
	}

	async function runCode() {
		if (!interactiveMode) {
			interactiveMode = true;
			if (!userEdited) editableCode = code;
		}
		result = await runPythonInBrowser(editableCode, packages, (nextStatus, msg) => {
			status = nextStatus;
			statusMessage = msg;
		});
	}

	function resetToSynced() {
		editableCode = code;
		userEdited = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey || e.shiftKey) && e.key === 'Enter') {
			e.preventDefault();
			runCode();
		}
	}
</script>

<div class="mlu-code-box">
	<div class="mlu-code-header">
		<div class="mlu-code-meta">
			<span class="mlu-code-title">{title}</span>
			{#if userEdited}
				<span class="mlu-code-tag edited">EDITED</span>
			{:else if syncBadge}
				<span class="mlu-code-tag">{syncBadge}</span>
			{/if}
		</div>

		<div class="mlu-code-actions">
			{#if userEdited}
				<button type="button" class="code-btn ghost" onclick={resetToSynced}>RE-SYNC</button>
			{/if}
			<button type="button" class="code-btn ghost" onclick={copyCode}>
				{copied ? 'COPIED' : 'COPY'}
			</button>
			<button type="button" class="code-btn run" onclick={runCode} disabled={isBusy}>
				{#if isBusy}
					{status === 'running' ? 'RUNNING...' : 'LOADING PYTHON...'}
				{:else}
					{interactiveMode ? '▶ RUN' : '▶ RUN IN BROWSER'}
				{/if}
			</button>
		</div>
	</div>

	{#if subtitle}
		<div class="mlu-code-sub">{subtitle}</div>
	{/if}

	{#if !interactiveMode}
		<div class="mlu-code-body">
			<pre><code>{@html highlighted}</code></pre>
		</div>
		<div class="mlu-code-foot">
			<span>{packages.join(' · ')}</span>
			<span>Zero-load preview · Click <strong>RUN IN BROWSER</strong> for Pyodide</span>
		</div>
	{:else}
		<div class="mlu-code-editor">
			<textarea
				bind:value={editableCode}
				oninput={() => (userEdited = true)}
				onkeydown={handleKeydown}
				spellcheck="false"
				rows={Math.max(8, Math.min(22, editableCode.split('\n').length + 1))}
			></textarea>
			<div class="mlu-code-foot">
				<span>Editable Pyodide cell · Press <strong>Shift+Enter</strong> to execute</span>
				<button
					type="button"
					class="plain-link"
					onclick={() => {
						interactiveMode = false;
						userEdited = false;
					}}
				>
					Close editor
				</button>
			</div>
		</div>
	{/if}

	{#if isBusy}
		<div class="mlu-code-output loading">
			<div>{statusMessage || 'Initializing Pyodide WebAssembly runtime...'}</div>
			<div class="loading-note">
				First run fetches Pyodide + {packages.join(', ')} (cached by your browser). Subsequent runs
				take milliseconds.
			</div>
		</div>
	{:else if result}
		<div class="mlu-code-output">
			<div class="output-bar">
				<span>OUTPUT</span>
				<span>{result.durationMs} ms</span>
			</div>

			{#if result.error}
				<pre class="output-error">{result.error}</pre>
			{/if}

			{#if result.stdout}
				<pre class="output-stdout">{result.stdout}</pre>
			{/if}

			{#if result.stderr}
				<pre class="output-stderr">{result.stderr}</pre>
			{/if}

			{#if result.htmlTable}
				<div class="pyodide-df-output">
					{@html result.htmlTable}
				</div>
			{/if}

			{#if !result.error && !result.stdout && !result.htmlTable}
				<div class="output-empty">(Executed cleanly with no output)</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.mlu-code-box {
		border: 3px solid var(--squidink);
		background: var(--darksquidink);
		color: #e8ecef;
		font-family: var(--font-mono);
		text-align: left;
		width: 100%;
	}

	.mlu-code-header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		background: var(--squidink);
		padding: 0.7rem 1rem;
		border-bottom: 2px solid #334357;
	}

	.mlu-code-meta {
		display: flex;
		align-items: center;
		gap: 0.65rem;
	}

	.mlu-code-title {
		font-family: var(--font-heavy);
		font-size: 13.5px;
		letter-spacing: 0.8px;
		text-transform: uppercase;
		color: var(--white);
	}

	.mlu-code-tag {
		font-size: 11.5px;
		padding: 2px 7px;
		border: 1px solid var(--primary);
		color: var(--primary);
		text-transform: uppercase;
		letter-spacing: 0.5px;
		font-variant-numeric: tabular-nums;
	}

	.mlu-code-tag.edited {
		border-color: var(--lab);
		color: var(--lab);
	}

	.mlu-code-actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.code-btn {
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		padding: 6px 12px;
		min-height: 34px;
		border-radius: 0;
		cursor: pointer;
		letter-spacing: 0.4px;
	}

	.code-btn.ghost {
		background: transparent;
		border: 1px solid #6c7f94;
		color: #e5e9ec;
	}

	.code-btn.ghost:hover {
		border-color: var(--white);
		color: var(--white);
	}

	.code-btn.run {
		background: var(--primary);
		border: 1px solid var(--primary);
		color: var(--white);
	}

	.code-btn.run:hover {
		outline: 2px solid var(--white);
	}

	.code-btn:disabled {
		opacity: 0.65;
		cursor: wait;
	}

	.mlu-code-sub {
		background: #1b2536;
		padding: 0.5rem 1rem;
		font-size: 13.5px;
		font-family: var(--font-sans);
		color: #cbd6e2;
		border-bottom: 1px solid #2b394a;
	}

	.mlu-code-body {
		overflow-x: auto;
		padding: 1.1rem 1.2rem;
	}

	.mlu-code-body pre {
		margin: 0;
		font-family: var(--font-mono);
		font-size: 14.5px;
		line-height: 1.62;
		color: #eef2f5;
	}

	.mlu-code-editor textarea {
		display: block;
		width: 100%;
		background: #101724;
		color: #f3f6f8;
		border: 0;
		padding: 1.1rem 1.2rem;
		font-family: var(--font-mono);
		font-size: 14.5px;
		line-height: 1.62;
		resize: vertical;
		outline: none;
	}

	.mlu-code-foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		background: #1b2536;
		border-top: 1px solid #2b394a;
		font-size: 12.5px;
		color: #b7c4d1;
	}

	.plain-link {
		background: none;
		border: 0;
		color: #e5eef7;
		font-family: var(--font-mono);
		font-size: 12.5px;
		text-decoration: underline;
		cursor: pointer;
		padding: 0;
	}

	.mlu-code-output {
		border-top: 2px solid var(--primary);
		background: #0d131f;
		padding: 1rem 1.2rem;
		font-size: 14px;
	}

	.mlu-code-output.loading {
		color: var(--primary);
	}

	.loading-note {
		margin-top: 0.4rem;
		font-size: 12.5px;
		color: #b7c4d1;
	}

	.output-bar {
		display: flex;
		justify-content: space-between;
		font-size: 12px;
		letter-spacing: 1px;
		color: #b7c4d1;
		margin-bottom: 0.6rem;
		font-variant-numeric: tabular-nums;
	}

	.output-stdout {
		margin: 0 0 0.6rem;
		color: #9ffcea;
		white-space: pre-wrap;
		font-family: var(--font-mono);
		line-height: 1.5;
	}

	.output-stderr {
		margin: 0 0 0.6rem;
		color: var(--smile);
		white-space: pre-wrap;
		font-family: var(--font-mono);
	}

	.output-error {
		margin: 0 0 0.6rem;
		color: #ff8fa3;
		background: rgba(223, 42, 93, 0.14);
		border: 1px solid var(--cosmos);
		padding: 0.5rem;
		overflow-x: auto;
		font-family: var(--font-mono);
	}

	.output-empty {
		color: #8a9db0;
		font-style: italic;
	}
</style>
