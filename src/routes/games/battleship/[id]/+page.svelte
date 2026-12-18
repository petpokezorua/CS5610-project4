<script lang="ts">
	import { fade } from 'svelte/transition';
	import { applyAction, deserialize, enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import { coordLabel, sunkShips, type Coord } from '@peterho0101/arcade-core';
	import BattleGrid from '$lib/components/battleship/BattleGrid.svelte';
	import FleetStatus from '$lib/components/battleship/FleetStatus.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	const game = $derived(data.game);
	const me = $derived(data.user?.id ?? null);
	const isPlayer = $derived(game.you !== null);
	const myTurn = $derived(game.status === 'active' && game.turn === me);
	const opponent = $derived(game.players.find((p) => p.id !== me)?.name ?? 'your opponent');
	const canJoin = $derived(game.status === 'waiting' && !isPlayer && data.user !== null);

	let pending = $state<Coord | null>(null);
	let shotError = $state<string | null>(null);
	let refreshing = $state(false);
	let lastChecked = $state<Date | null>(null);

	const headline = $derived.by(() => {
		if (game.status === 'waiting') return isPlayer ? 'Waiting for an opponent' : 'This game needs a second player';
		if (game.status === 'finished') {
			if (!isPlayer) return `${game.players.find((p) => p.id === game.winner)?.name ?? 'Someone'} won`;
			return game.winner === me ? 'Victory! You sank the whole fleet.' : `Defeat. ${opponent} sank your fleet.`;
		}
		return myTurn ? 'Your turn: pick a square on the enemy grid' : `${opponent}'s turn`;
	});

	const lastShotText = $derived(
		game.lastShot
			? `${game.lastShot.by === me ? 'You' : opponent} fired at ${coordLabel(game.lastShot.x, game.lastShot.y)}: ${game.lastShot.hit ? 'hit' : 'miss'}.`
			: ''
	);

	async function refresh(): Promise<void> {
		refreshing = true;
		await invalidateAll();
		lastChecked = new Date();
		refreshing = false;
	}

	/** Sent through our SvelteKit server's form action, never straight to the API */
	async function fire(coord: Coord): Promise<void> {
		if (pending) return;
		pending = coord;
		shotError = null;
		const body = new FormData();
		body.set('x', String(coord.x));
		body.set('y', String(coord.y));
		try {
			const res = await fetch('?/shoot', { method: 'POST', body, headers: { 'x-sveltekit-action': 'true' } });
			const result = deserialize(await res.text());
			if (result.type === 'failure') shotError = String((result.data as { error?: string } | undefined)?.error ?? 'Could not fire');
			else if (result.type === 'error') shotError = 'Something went wrong. Try again.';
			else await applyAction(result);
			await invalidateAll();
		} catch {
			shotError = 'Network problem: the shot was not sent. Try again.';
		} finally {
			pending = null;
		}
	}
</script>

<svelte:head><title>Battleship game · Hoang Ho</title></svelte:head>

<a class="back" href="/games/battleship">← All games</a>

<section class="status card" class:turn={myTurn} class:won={game.status === 'finished' && game.winner === me} aria-labelledby="game-title">
	<p class="eyebrow">Battleship · {game.players.map((p) => p.name).join(' vs ')}</p>
	<h1 id="game-title" aria-live="polite">{headline}</h1>
	{#if lastShotText}<p class="last" aria-live="polite">{lastShotText}</p>{/if}

	{#if game.status === 'waiting' && isPlayer}
		<p>Share this page's link with a friend. Once they join, you fire first.</p>
	{/if}
	{#if canJoin}
		<form method="POST" action="?/join" use:enhance>
			<button class="button" type="submit">Join this game</button>
		</form>
	{/if}
	{#if form?.error && !shotError}<p class="error" role="alert">{form.error}</p>{/if}
	{#if shotError}<p class="error" role="alert" transition:fade>{shotError}</p>{/if}

	{#if game.status !== 'finished'}
		<div class="refresh">
			<button class="button button--ghost" type="button" onclick={refresh} disabled={refreshing}>
				{refreshing ? 'Checking…' : 'Check for updates'}
			</button>
			<span class="muted">The board does not update by itself: check for updates (or reload) to see your opponent's move{lastChecked ? ` · last checked ${lastChecked.toLocaleTimeString()}` : ''}.</span>
		</div>
	{/if}
</section>

{#if isPlayer && game.myBoard}
	<div class="boards">
		{#if game.enemyBoard}
			<div class="side">
				<BattleGrid
					label="Enemy waters: your shots at {opponent}"
					board={game.enemyBoard}
					interactive={game.status === 'active'}
					canFire={myTurn && !pending}
					{pending}
					lastShot={game.lastShot?.by === me ? game.lastShot : null}
					onfire={fire}
				/>
				<FleetStatus title="Enemy fleet" sunk={game.enemyBoard.sunk} />
			</div>
		{/if}
		<div class="side">
			<BattleGrid label="Your fleet and {opponent}'s shots" board={game.myBoard} lastShot={game.lastShot?.by !== me ? game.lastShot : null} />
			<FleetStatus title="Your fleet" sunk={sunkShips(game.myBoard)} />
		</div>
	</div>
{:else if game.revealed}
	<div class="boards">
		{#each game.revealed.boards as board, i (i)}
			<div class="side">
				<BattleGrid label="{game.revealed.players[i]?.name ?? 'Player'}'s fleet" {board} />
				<FleetStatus title="{game.revealed.players[i]?.name ?? 'Player'}'s fleet" sunk={sunkShips(board)} />
			</div>
		{/each}
	</div>
{:else}
	<p class="muted">The boards appear once a second player joins.</p>
{/if}

<details class="legend card">
	<summary>How to read the grids</summary>
	<ul>
		<li><strong>Burst</strong>: hit. <strong>Ring</strong>: miss. <strong>Crossed square</strong>: part of a sunk ship. <strong>Bar</strong>: your own ship.</li>
		<li>Keyboard: Tab into the enemy grid, move with the arrow keys, press Enter or Space to fire.</li>
		<li>{page.data.user ? 'Moves by your opponent appear after you check for updates or reload the page.' : 'Log in to play your own games.'}</li>
	</ul>
</details>

<style>
	.back {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		margin-bottom: var(--space-4);
	}

	.status {
		margin-bottom: var(--space-8);
	}

	.status.turn {
		border-color: var(--accent);
	}

	.status.won {
		border-color: var(--ok);
	}

	h1 {
		font-size: var(--text-2xl);
		margin-bottom: var(--space-2);
	}

	.last {
		color: var(--gray-300);
	}

	.error {
		color: var(--bad);
		font-weight: 600;
	}

	.refresh {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-3);
		margin-top: var(--space-4);
	}

	.muted {
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.boards {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-8);
	}

	.side {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
		align-items: flex-start;
	}

	.legend {
		margin-top: var(--space-8);
		padding: 0;
	}

	.legend summary {
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-4);
		font-weight: 700;
		cursor: pointer;
	}

	.legend ul {
		margin: 0;
		padding: 0 var(--space-4) var(--space-4) var(--space-8);
		color: var(--gray-300);
	}
</style>
