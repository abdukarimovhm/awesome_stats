<script lang="ts">
	import { base } from '$app/paths';

	interface Props {
		accentColor?: string;
		inkColor?: string;
	}

	let { accentColor = 'var(--primary)', inkColor = 'var(--squidink)' }: Props = $props();
</script>

<div id="intro-icon" style={`--logo-accent: ${accentColor}; --logo-ink: ${inkColor};`}>
	<a href={`${base}/`} aria-label="Back to Awesome Stats home">
		<!-- Minimal geometric histogram-bell mark inspired by MLU-Explain's pixel/geometric icon -->
		<svg width="28" height="28" viewBox="0 0 36 36" fill="none" aria-hidden="true">
			<rect x="2" y="2" width="32" height="32" stroke="var(--logo-ink)" stroke-width="2.5" />
			<rect x="7" y="21" width="4" height="9" fill="var(--logo-ink)" />
			<rect x="13" y="14" width="4" height="16" fill="var(--logo-ink)" />
			<rect x="19" y="8" width="4" height="22" fill="var(--logo-accent)" />
			<rect x="25" y="17" width="4" height="13" fill="var(--logo-ink)" />
		</svg>
		<h2 class="logo">AWESOME ST<span class="accent">AT</span>S</h2>
	</a>
</div>

<style>
	#intro-icon {
		display: flex;
		text-transform: uppercase;
		font-weight: bold;
		flex-direction: row;
		justify-content: center;
		align-items: center;
		padding-top: 0.75rem;
	}

	#intro-icon > a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.65rem;
		text-decoration: none;
		padding: 0.5rem 0.75rem;
	}

	.logo {
		font-family: var(--font-heavy);
		font-size: 19px;
		letter-spacing: 2px;
		color: var(--logo-ink);
		margin: 0;
	}

	.accent {
		color: var(--logo-accent);
	}
</style>
