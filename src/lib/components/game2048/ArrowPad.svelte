<script lang="ts">
	import type { Direction } from '@peterho0101/arcade-core';

	let { onmove }: { onmove: (direction: Direction) => void } = $props();

	const KEYS: Array<{ direction: Direction; label: string; symbol: string }> = [
		{ direction: 'up', label: 'Move up', symbol: '↑' },
		{ direction: 'left', label: 'Move left', symbol: '←' },
		{ direction: 'down', label: 'Move down', symbol: '↓' },
		{ direction: 'right', label: 'Move right', symbol: '→' }
	];
</script>

<!-- On-screen arrows, shown only on touch devices and narrow screens (see the media query) -->
<div class="pad" role="group" aria-label="Move tiles">
	{#each KEYS as key (key.direction)}
		<button type="button" class={key.direction} aria-label={key.label} onclick={() => onmove(key.direction)}>
			<span aria-hidden="true">{key.symbol}</span>
		</button>
	{/each}
</div>

<style>
	.pad {
		display: none;
		grid-template-areas:
			'. up .'
			'left down right';
		grid-template-columns: repeat(3, 64px);
		gap: var(--space-2);
		justify-content: center;
		margin-top: var(--space-6);
	}

	@media (hover: none) and (pointer: coarse), (max-width: 640px) {
		.pad {
			display: grid;
		}
	}

	button {
		height: 56px;
		border: 1px solid var(--gray-600);
		border-radius: 12px;
		background-color: var(--gray-800);
		color: var(--gray-50);
		font-size: 1.5rem;
		font-weight: 700;
		cursor: pointer;
		transition: background-color 0.15s ease, transform 0.1s ease;
	}

	button:active {
		background-color: var(--accent);
		color: var(--accent-ink);
		transform: scale(0.96);
	}

	.up {
		grid-area: up;
	}
	.left {
		grid-area: left;
	}
	.down {
		grid-area: down;
	}
	.right {
		grid-area: right;
	}
</style>
