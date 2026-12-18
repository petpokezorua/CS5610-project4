<script lang="ts">
	import type { ArcadeGame } from '$lib/data/arcade';

	let { game }: { game: ArcadeGame } = $props();

	const live = $derived(game.status === 'live');
</script>

<li class="card game-card" class:live>
	<p class="status">{live ? 'Playable now' : `Coming in Project ${game.project}`}</p>
	<h3>{game.title}</h3>
	<p class="blurb">{game.blurb}</p>
	{#if live}
		<a href={game.href}>Play {game.title} <span aria-hidden="true">→</span></a>
	{/if}
</li>

<style>
	.game-card {
		display: flex;
		flex-direction: column;
		max-width: none;
		transition: transform 0.2s ease, border-color 0.2s ease;
	}

	.game-card.live:hover,
	.game-card.live:focus-within {
		transform: translateY(-3px);
		border-color: var(--accent);
	}

	h3 {
		margin-bottom: var(--space-2);
	}

	.blurb {
		color: var(--gray-300);
	}

	.status {
		align-self: flex-start;
		margin-bottom: var(--space-3);
		padding: var(--space-1) var(--space-3);
		border-radius: 999px;
		background-color: var(--gray-700);
		color: var(--gray-300);
		font-size: var(--text-sm);
		font-weight: 700;
	}

	.live .status {
		background-color: var(--ok);
		color: #0c2416;
	}

	.live .status::before {
		content: '\25CF  '; /* ● and a space */
	}

	a {
		margin-top: auto;
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		min-height: var(--tap);
		font-weight: 700;
	}
</style>
