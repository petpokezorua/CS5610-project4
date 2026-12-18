<script lang="ts">
	import { onMount } from 'svelte';
	import { fade, scale } from 'svelte/transition';
	import type { Direction } from '@peterho0101/arcade-core';
	import ArrowPad from '$lib/components/game2048/ArrowPad.svelte';
	import Board2048 from '$lib/components/game2048/Board2048.svelte';
	import ScorePanel from '$lib/components/game2048/ScorePanel.svelte';
	import { game2048 as game } from '$lib/state/game2048.svelte';

	onMount(() => game.init());

	const KEY_DIRECTIONS: Record<string, Direction> = {
		ArrowUp: 'up',
		ArrowDown: 'down',
		ArrowLeft: 'left',
		ArrowRight: 'right',
		w: 'up',
		s: 'down',
		a: 'left',
		d: 'right'
	};

	function onKeydown(event: KeyboardEvent): void {
		const target = event.target;
		if (target instanceof HTMLElement && target.closest('input, textarea, select')) return; // typing in a form field
		const direction = KEY_DIRECTIONS[event.key];
		if (!direction) return;
		event.preventDefault();
		game.move(direction);
	}
</script>

<svelte:window onkeydown={onKeydown} />
<svelte:head>
	<title>2048 · Hoang Ho</title>
	<meta name="description" content="Play 2048: slide and merge tiles to reach 2048." />
</svelte:head>

<section class="game" aria-labelledby="game-title">
	<div class="top">
		<div>
			<p class="eyebrow">Puzzle No. 2</p>
			<h1 id="game-title">2048</h1>
		</div>
		<ScorePanel score={game.score} best={game.best} gain={game.lastGain} />
	</div>

	<p class="lede">Use the arrow keys (or WASD) to slide every tile. Equal tiles merge. Reach 2048 to win.</p>

	<div class="actions">
		<button class="button" type="button" onclick={() => game.newGame()}>New game</button>
	</div>

	<!-- Screen readers hear score changes and the end of the game -->
	<p class="visually-hidden" aria-live="polite" aria-atomic="true">{game.announcement}</p>

	<div class="stage">
		<Board2048 tiles={game.tiles} board={game.board} />

		{#if game.over || game.showWin}
			<div class="message" class:win={game.showWin} transition:fade={{ duration: 200 }}>
				<div class="message-box" in:scale={{ start: 0.9, duration: 200 }}>
					<h2>{game.showWin ? 'You made 2048!' : 'No more moves'}</h2>
					<p>Score {game.score}{game.score >= game.best && game.score > 0 ? ' · new best!' : ''}</p>
					<div class="message-actions">
						{#if game.showWin}
							<button class="button" type="button" onclick={() => game.continueAfterWin()}>Keep playing</button>
						{/if}
						<button class="button" class:button--ghost={game.showWin} type="button" onclick={() => game.newGame()}>Try again</button>
					</div>
				</div>
			</div>
		{/if}
	</div>

	<ArrowPad onmove={(d) => game.move(d)} />
</section>

<style>
	.game {
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.top,
	.lede,
	.actions {
		width: min(100%, 440px);
	}

	.top {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--space-4);
		flex-wrap: wrap;
	}

	h1 {
		margin: 0;
	}

	.lede {
		font-size: var(--text-md);
		margin: var(--space-4) 0;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin-bottom: var(--space-4);
	}


	.stage {
		position: relative;
	}

	.message {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: var(--radius);
		background-color: rgb(20 18 31 / 0.82);
		z-index: 5;
	}

	.message.win {
		background-color: rgb(55 28 2 / 0.85);
	}

	.message-box {
		text-align: center;
		padding: var(--space-6);
	}

	.message-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-3);
	}
</style>
