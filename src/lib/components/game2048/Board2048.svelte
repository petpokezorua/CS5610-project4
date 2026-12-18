<script lang="ts">
	import type { Tile as TileData } from '$lib/state/game2048.svelte';
	import Tile from './Tile.svelte';

	interface Props {
		tiles: TileData[];
		board: number[][];
	}

	let { tiles, board }: Props = $props();

	// A text version of the board for screen readers, row by row
	const description = $derived(
		board.map((row, r) => `Row ${r + 1}: ${row.map((v) => (v ? v : 'empty')).join(', ')}`).join('. ')
	);
</script>

<div class="board" role="img" aria-label={`2048 board. ${description}`}>
	{#each { length: 16 } as _, i (i)}
		<div class="slot" style:--row={Math.floor(i / 4)} style:--col={i % 4}></div>
	{/each}
	{#each tiles as tile (tile.id)}
		<Tile value={tile.value} row={tile.row} col={tile.col} />
	{/each}
</div>

<style>
	.board {
		--gap: clamp(6px, 2vw, 12px);
		--cell: calc((min(92vw, 440px) - 5 * var(--gap)) / 4);
		position: relative;
		width: calc(4 * var(--cell) + 5 * var(--gap));
		height: calc(4 * var(--cell) + 5 * var(--gap));
		padding: var(--gap);
		background-color: var(--gray-700);
		border: 1px solid var(--gray-600);
		border-radius: var(--radius);
		user-select: none;
	}

	.slot,
	.board :global(.tile) {
		margin: var(--gap);
	}

	.slot {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--cell);
		height: var(--cell);
		transform: translate(calc(var(--col) * (var(--cell) + var(--gap))), calc(var(--row) * (var(--cell) + var(--gap))));
		border-radius: 8px;
		background-color: var(--gray-800);
	}
</style>
