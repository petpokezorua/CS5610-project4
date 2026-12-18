<script lang="ts">
	import GameCard from '$lib/components/GameCard.svelte';
	import { GAMES } from '$lib/data/arcade';
</script>

<svelte:head>
	<title>Hoang Ho · Arcade</title>
	<meta name="description" content="Hoang Ho's arcade: small web games built while learning the platform." />
</svelte:head>

<section class="hero" aria-labelledby="hero-title">
	<div>
		<p class="eyebrow">Web Development · CS5610</p>
		<h1 id="hero-title">Small games, <span class="accent-text">built by hand.</span></h1>
		<p class="lede">
			Hi, I'm Hoang. This is my arcade: a place where I build web games from scratch while I learn the course of CS5610.
		</p>
		<div class="actions">
			<a class="button" href="/crossword">Play the mini crossword</a>
			<a class="button button--ghost" href="/about">About me</a>
		</div>
	</div>
	<img
		class="art"
		src="/images/crossword.svg"
		width="250"
		height="250"
		alt="A five by five crossword grid with four blocked squares and the word ELITE filled in across the middle row"
	/>
</section>

<section aria-labelledby="games-title">
	<h2 id="games-title">In the arcade</h2>
	<ul class="game-list">
		{#each GAMES as game (game.slug)}
			<GameCard {game} />
		{/each}
	</ul>
</section>

<style>
	.hero {
		display: grid;
		grid-template-columns: 1.3fr 0.7fr;
		align-items: center;
		gap: var(--space-8);
		padding: var(--space-8) 0 var(--space-12);
	}

	.accent-text {
		color: var(--accent);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-6);
	}

	.art {
		justify-self: center;
		width: min(100%, 280px);
		transform: rotate(-4deg);
		transition: transform 0.4s ease;
		filter: drop-shadow(0 20px 40px rgb(0 0 0 / 0.45));
	}

	.art:hover {
		transform: rotate(0deg) scale(1.03);
	}

	.game-list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	@media (max-width: 640px) {
		.hero {
			grid-template-columns: 1fr;
			padding-top: 0;
			gap: var(--space-6);
		}

		.art {
			order: -1;
			width: 160px;
		}

		.actions .button {
			flex: 1 1 100%;
		}
	}
</style>
