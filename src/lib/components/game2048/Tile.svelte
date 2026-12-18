<script lang="ts">
	import { scale } from 'svelte/transition';
	import { tileColour } from '$lib/data/tiles';

	interface Props {
		value: number;
		row: number;
		col: number;
	}

	let { value, row, col }: Props = $props();

	const colour = $derived(tileColour(value));
	const digits = $derived(String(value).length);
</script>

<!-- Position comes from style: custom properties; tiles jump to their new square (no sliding animation) -->
<div
	class="tile"
	class:dark={value >= 128}
	style:--row={row}
	style:--col={col}
	style:--bg={colour.bg}
	style:--fg={colour.fg}
	aria-hidden="true"
>
	{#key value}
		<span class="face" class:small={digits >= 4} class:tiny={digits >= 5} in:scale={{ start: 0.6, duration: 160 }}>{value}</span>
	{/key}
</div>

<style>
	.tile {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--cell);
		height: var(--cell);
		transform: translate(calc(var(--col) * (var(--cell) + var(--gap))), calc(var(--row) * (var(--cell) + var(--gap))));
	}

	.face {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		border-radius: 8px;
		background-color: var(--bg);
		color: var(--fg);
		font-weight: 700;
		font-size: calc(var(--cell) * 0.42);
		line-height: 1;
	}

	/* Dark tiles get an amber rim so they stay visible on the dark board */
	.dark .face {
		box-shadow: inset 0 0 0 2px rgb(255 181 71 / 0.45);
	}

	.face.small {
		font-size: calc(var(--cell) * 0.32);
	}

	.face.tiny {
		font-size: calc(var(--cell) * 0.26);
	}
</style>
