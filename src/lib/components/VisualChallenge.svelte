<script lang="ts">
	import { onMount } from 'svelte';
	import { LESSON_CHALLENGES } from '$lib/data/challenges';
	import { progressStore } from '$lib/stores/progress.svelte';

	interface Props {
		slug: string;
	}

	let { slug }: Props = $props();

	const challenge = $derived(LESSON_CHALLENGES[slug]);

	let selections = $state<Record<string, number>>({});

	onMount(() => {
		progressStore.hydrate();
	});

	const answeredCount = $derived(
		challenge ? challenge.questions.filter((q) => selections[q.id] !== undefined).length : 0
	);

	const correctCount = $derived(
		challenge
			? challenge.questions.filter((q) => selections[q.id] === q.correctIndex).length
			: 0
	);

	const allAnswered = $derived(
		Boolean(challenge && answeredCount === challenge.questions.length && challenge.questions.length > 0)
	);

	const isMarkedDone = $derived(progressStore.isCompleted(slug));
	const savedEntry = $derived(progressStore.getEntry(slug));

	function pickOption(questionId: string, optionIdx: number) {
		selections = { ...selections, [questionId]: optionIdx };
		if (!challenge) return;
		const nextAnswered = challenge.questions.filter(
			(q) => (q.id === questionId ? true : selections[q.id] !== undefined)
		).length;
		if (nextAnswered === challenge.questions.length) {
			const nextCorrect = challenge.questions.filter((q) => {
				const chosen = q.id === questionId ? optionIdx : selections[q.id];
				return chosen === q.correctIndex;
			}).length;
			progressStore.markCompleted(slug, nextCorrect, challenge.questions.length);
		}
	}

	function toggleManualDone() {
		if (isMarkedDone) {
			progressStore.unmark(slug);
		} else {
			progressStore.markCompleted(
				slug,
				allAnswered ? correctCount : undefined,
				challenge?.questions.length
			);
		}
	}

	function resetQuiz() {
		selections = {};
	}
</script>

{#if challenge}
	<section class="challenge-section" aria-label={challenge.title}>
		<div class="challenge-shell">
			<div class="challenge-header">
				<div>
					<p class="challenge-kicker">ACTIVE RECALL &middot; PREDICT BEFORE YOU MOVE ON</p>
					<h2 class="challenge-title">{challenge.title}</h2>
					<p class="challenge-sub">{challenge.subtitle}</p>
				</div>

				<div class="challenge-status">
					{#if isMarkedDone}
						<span class="done-badge">
							&#10003; STEP COMPLETED
							{#if savedEntry?.score !== undefined && savedEntry?.total !== undefined}
								({savedEntry.score}/{savedEntry.total})
							{/if}
						</span>
					{:else}
						<span class="score-pill">
							{answeredCount}/{challenge.questions.length} ANSWERED
						</span>
					{/if}
				</div>
			</div>

			<div class="questions-list">
				{#each challenge.questions as q, qIdx (q.id)}
					{@const chosen = selections[q.id]}
					{@const isAnswered = chosen !== undefined}
					{@const isRight = chosen === q.correctIndex}
					<div class="q-block">
						<p class="q-prompt">
							<span class="q-num">0{qIdx + 1}.</span>
							{q.prompt}
						</p>

						<div class="q-options">
							{#each q.options as opt, oIdx}
								{@const isChosen = chosen === oIdx}
								{@const showCorrect = isAnswered && oIdx === q.correctIndex}
								{@const showWrong = isChosen && oIdx !== q.correctIndex}
								<button
									type="button"
									class="q-opt"
									class:q-opt--correct={showCorrect}
									class:q-opt--wrong={showWrong}
									onclick={() => pickOption(q.id, oIdx)}
								>
									<span class="opt-letter">{String.fromCharCode(65 + oIdx)}</span>
									<span class="opt-text">{opt}</span>
								</button>
							{/each}
						</div>

						{#if isAnswered}
							<p class="q-feedback" class:q-feedback--right={isRight} class:q-feedback--wrong={!isRight}>
								<strong>{isRight ? 'Spot on!' : 'Not quite —'}</strong>
								{q.explanation}
							</p>
						{/if}
					</div>
				{/each}
			</div>

			<div class="challenge-footer">
				<div class="challenge-footer-note">
					{#if allAnswered}
						<strong>Score: {correctCount} / {challenge.questions.length}.</strong>
						Saved locally in your browser &mdash; checkmarks appear on the homepage &amp; Field Guide.
					{:else}
						Answer all {challenge.questions.length} checks to record this step automatically, or mark
						it done manually:
					{/if}
				</div>
				<div class="challenge-footer-actions">
					{#if answeredCount > 0}
						<button type="button" class="mlu-btn-secondary" onclick={resetQuiz}>
							Reset Quiz
						</button>
					{/if}
					<button type="button" class="mlu-btn" onclick={toggleManualDone}>
						{isMarkedDone ? '✓ Completed (Undo)' : 'Mark Step Complete ✓'}
					</button>
				</div>
			</div>
		</div>
	</section>
{/if}

<style>
	.challenge-section {
		max-width: 960px;
		margin: 4rem auto 0;
		padding: 0 1.25rem;
	}

	.challenge-shell {
		background: var(--white);
		border: 3px solid var(--squidink);
		padding: 1.5rem 1.75rem;
	}

	.challenge-header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
		padding-bottom: 1.15rem;
		border-bottom: 2px solid rgba(35, 47, 62, 0.2);
	}

	.challenge-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 1px;
		color: var(--primary);
		margin: 0 0 0.3rem;
	}

	.challenge-title {
		font-family: var(--font-heavy);
		font-size: 26px;
		line-height: 1.2;
		color: var(--squidink);
		margin: 0 0 0.35rem;
	}

	.challenge-sub {
		font-size: 15.5px;
		color: #465464;
		margin: 0;
	}

	.done-badge,
	.score-pill {
		display: inline-block;
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		padding: 6px 10px;
		border: 2px solid var(--squidink);
		white-space: nowrap;
	}

	.done-badge {
		background: rgba(15, 118, 110, 0.14);
		border-color: #0f766e;
		color: #0f766e;
	}

	.score-pill {
		background: var(--paper);
		color: var(--squidink);
	}

	.questions-list {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		margin-top: 1.35rem;
	}

	.q-block {
		padding-bottom: 1.35rem;
		border-bottom: 1.5px dashed rgba(35, 47, 62, 0.2);
	}

	.q-block:last-child {
		padding-bottom: 0;
		border-bottom: none;
	}

	.q-prompt {
		font-size: 17px;
		font-weight: 600;
		line-height: 1.5;
		color: var(--squidink);
		margin: 0 0 0.75rem;
	}

	.q-num {
		font-family: var(--font-mono);
		color: var(--primary);
		font-weight: 700;
		margin-right: 0.4rem;
	}

	.q-options {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.q-opt {
		display: flex;
		align-items: flex-start;
		gap: 0.7rem;
		text-align: left;
		padding: 0.65rem 0.9rem;
		background: var(--paper);
		border: 2px solid var(--squidink);
		color: var(--squidink);
		font-family: var(--font-sans);
		font-size: 15.5px;
		line-height: 1.45;
		cursor: pointer;
		border-radius: 0;
		transition: background-color 120ms ease;
	}

	.q-opt:hover {
		background: #e7ecee;
	}

	.q-opt--correct {
		background: rgba(15, 118, 110, 0.14);
		border-color: #0f766e;
	}

	.q-opt--wrong {
		background: rgba(223, 42, 93, 0.13);
		border-color: #df2a5d;
	}

	.opt-letter {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
		width: 24px;
		height: 24px;
		font-family: var(--font-mono);
		font-size: 12.5px;
		font-weight: 700;
		background: var(--squidink);
		color: var(--white);
	}

	.q-opt--correct .opt-letter {
		background: #0f766e;
	}

	.q-opt--wrong .opt-letter {
		background: #df2a5d;
	}

	.q-feedback {
		margin: 0.7rem 0 0;
		padding: 0.65rem 0.85rem;
		font-size: 15px;
		line-height: 1.5;
		border-left: 4px solid var(--squidink);
		background: var(--paper);
	}

	.q-feedback--right {
		border-left-color: #0f766e;
		color: #134e4a;
	}

	.q-feedback--wrong {
		border-left-color: #df2a5d;
		color: #7f1d3a;
	}

	.challenge-footer {
		margin-top: 1.5rem;
		padding-top: 1.1rem;
		border-top: 2px solid rgba(35, 47, 62, 0.2);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.challenge-footer-note {
		font-size: 14.5px;
		line-height: 1.5;
		color: #465464;
		max-width: 54ch;
		font-variant-numeric: tabular-nums;
	}

	.challenge-footer-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
	}

	@media screen and (max-width: 720px) {
		.challenge-shell {
			padding: 1.15rem 1rem;
		}
		.challenge-title {
			font-size: 22px;
		}
	}
</style>
