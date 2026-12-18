<script lang="ts">
	import type { CellState } from '@peterho0101/arcade-core';

	// Each state has its own SHAPE, so hit / miss / sunk never depend on colour alone
	let { state }: { state: CellState } = $props();
</script>

{#if state !== 'empty'}
	<svg viewBox="0 0 24 24" class={state} aria-hidden="true" focusable="false">
		{#if state === 'hit'}
			<!-- burst -->
			<path d="M12 2l2.2 5.6L20 5l-2.6 5.8L23 12l-5.6 1.2L20 19l-5.8-2.6L12 22l-2.2-5.6L4 19l2.6-5.8L1 12l5.6-1.2L4 5l5.8 2.6z" />
		{:else if state === 'miss'}
			<!-- splash ring -->
			<circle cx="12" cy="12" r="5" fill="none" stroke-width="3" />
		{:else if state === 'sunk'}
			<!-- cross in a square -->
			<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke-width="2.5" />
			<path d="M7.5 7.5l9 9M16.5 7.5l-9 9" fill="none" stroke-width="3" stroke-linecap="round" />
		{:else}
			<!-- ship hull -->
			<rect x="4" y="7" width="16" height="10" rx="3" />
		{/if}
	</svg>
{/if}

<style>
	svg {
		width: 72%;
		height: 72%;
	}

	.hit {
		fill: #ffb547;
	}

	.miss {
		stroke: #b9b3d6;
	}

	.sunk {
		stroke: #ff8a8a;
	}

	.ship {
		fill: #8a7cf0;
	}
</style>
