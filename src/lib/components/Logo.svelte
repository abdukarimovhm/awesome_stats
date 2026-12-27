<script lang="ts">
	import { base } from '$app/paths';
	import Wordmark from '$lib/components/Wordmark.svelte';

	interface Props {
		accentColor?: string;
		inkColor?: string;
	}

	let { accentColor = 'var(--primary)', inkColor = 'var(--squidink)' }: Props = $props();
</script>

<div id="intro-icon" style={`--wordmark-bar: ${accentColor}; --logo-ink: ${inkColor};`}>
	<a href={`${base}/`} aria-label="Back to Awesome Stats home">
		<h2 class="logo"><Wordmark /></h2>
	</a>
</div>

<style>
	#intro-icon {
		display: flex;
		justify-content: center;
		align-items: center;
		padding-top: 0.75rem;
	}

	#intro-icon > a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		padding: 0.5rem 0.75rem;
	}

	.logo {
		font-size: 20px;
		color: var(--logo-ink);
		margin: 0;
	}
</style>
