<script lang="ts">
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import GameList from '$lib/components/battleship/GameList.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let creating = $state(false);
	let refreshing = $state(false);

	async function refresh(): Promise<void> {
		refreshing = true;
		await invalidateAll();
		refreshing = false;
	}
</script>

<svelte:head>
	<title>Battleship · Hoang Ho</title>
	<meta name="description" content="Two-player Battleship: create a game or join one." />
</svelte:head>

<section class="intro" aria-labelledby="bs-title">
	<p class="eyebrow">Game No. 3 · two players</p>
	<h1 id="bs-title">Battleship</h1>
	<p class="lede">Each fleet is placed at random. Take turns firing at the enemy grid; sink all five ships to win.</p>
</section>

{#if !data.user || !data.games}
	<div class="card empty-state">
		<h2>Log in to play</h2>
		<p>Battleship needs an account so the game knows whose fleet is whose. Finished games can be viewed by anyone with the link.</p>
		<div class="actions">
			<a class="button" href="/login?next=/games/battleship">Log in</a>
			<a class="button button--ghost" href="/register?next=/games/battleship">Create an account</a>
		</div>
	</div>
{:else}
	<div class="toolbar">
		<form
			method="POST"
			action="?/create"
			use:enhance={() => {
				creating = true;
				return async ({ update }) => {
					await update();
					creating = false;
				};
			}}
		>
			<button class="button" type="submit" disabled={creating}>{creating ? 'Placing fleets…' : 'New game'}</button>
		</form>
		<button class="button button--ghost" type="button" onclick={refresh} disabled={refreshing}>{refreshing ? 'Refreshing…' : 'Refresh list'}</button>
	</div>
	{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}

	<div class="lists" aria-busy={refreshing}>
		<section aria-labelledby="mine-title">
			<h2 id="mine-title">Your games</h2>
			<GameList games={data.games.mine} me={data.user.id} empty="You're not in any games yet. Start one, or join an open game." />
		</section>
		<section aria-labelledby="open-title">
			<h2 id="open-title">Open games</h2>
			<GameList games={data.games.waiting} me={data.user.id} joinable empty="No one is waiting right now. Create a game and share its link." />
		</section>
	</div>
{/if}

<style>
	.intro {
		margin-bottom: var(--space-8);
	}

	.empty-state {
		max-width: var(--measure);
	}

	.actions,
	.toolbar {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
	}

	.toolbar form {
		margin: 0;
	}

	.error {
		color: var(--bad);
		font-weight: 600;
		margin-top: var(--space-4);
	}

	.lists {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
		gap: var(--space-8);
		margin-top: var(--space-8);
	}

	h2 {
		font-size: var(--text-xl);
	}
</style>
