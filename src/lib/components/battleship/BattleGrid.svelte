<script lang="ts">
	import { GRID_SIZE, cellState, coordLabel, isValidShot, type BattleshipBoard, type CellState, type Coord, type PublicBoard } from '@peterho0101/arcade-core';
	import CellIcon from './CellIcon.svelte';

	interface Props {
		label: string;
		board: BattleshipBoard | PublicBoard;
		/** target grids are buttons; own/revealed grids are pictures */
		interactive?: boolean;
		canFire?: boolean;
		pending?: Coord | null;
		lastShot?: Coord | null;
		onfire?: (coord: Coord) => void; // events up: the page decides how to send the shot
	}

	let { label, board, interactive = false, canFire = false, pending = null, lastShot = null, onfire }: Props = $props();

	const STATE_TEXT: Record<CellState, string> = { empty: 'not fired at', ship: 'your ship', hit: 'hit', miss: 'miss', sunk: 'sunk ship' };
	const COLUMNS = Array.from({ length: GRID_SIZE }, (_, i) => String.fromCharCode(65 + i));
	const cells = Array.from({ length: GRID_SIZE * GRID_SIZE }, (_, i) => ({ x: i % GRID_SIZE, y: Math.floor(i / GRID_SIZE) }));

	// Roving focus: the grid is one Tab stop; arrow keys move between squares
	let focusX = $state(0);
	let focusY = $state(0);
	const buttons: Record<string, HTMLButtonElement> = {};

	/** A shot is allowed if it's the player's turn and the square is fresh (same rule the API uses) */
	const fireable = (x: number, y: number) => canFire && 'sunk' in board && isValidShot({ ships: [], shots: board.shots }, x, y);
	const isLast = (x: number, y: number) => lastShot?.x === x && lastShot?.y === y;

	function keydown(event: KeyboardEvent): void {
		const delta: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], Home: [-GRID_SIZE, 0], End: [GRID_SIZE, 0] };
		const d = delta[event.key];
		if (!d) return;
		event.preventDefault();
		focusX = Math.min(GRID_SIZE - 1, Math.max(0, focusX + d[0]));
		focusY = Math.min(GRID_SIZE - 1, Math.max(0, focusY + d[1]));
		buttons[`${focusX},${focusY}`]?.focus();
	}

	function fire(x: number, y: number): void {
		focusX = x;
		focusY = y;
		if (fireable(x, y)) onfire?.({ x, y });
	}
</script>

<figure class="board" class:interactive>
	<figcaption>{label}</figcaption>
	<div class="frame">
		<span class="corner" aria-hidden="true"></span>
		{#each COLUMNS as c (c)}<span class="head" aria-hidden="true">{c}</span>{/each}
		<div class="grid" role={interactive ? 'group' : 'img'} aria-label={label} onkeydown={interactive ? keydown : undefined}>
			{#each cells as { x, y } (`${x},${y}`)}
				{@const state = cellState(board, x, y)}
				{#if x === 0}<span class="head row-head" aria-hidden="true" style:grid-row={y + 1}>{y + 1}</span>{/if}
				{#if interactive}
					<button
						bind:this={buttons[`${x},${y}`]}
						type="button"
						class="cell {state}"
						class:last={isLast(x, y)}
						class:fireable={fireable(x, y)}
						class:pending={pending?.x === x && pending?.y === y}
						tabindex={x === focusX && y === focusY ? 0 : -1}
						aria-disabled={!fireable(x, y)}
						aria-label="{coordLabel(x, y)}, {STATE_TEXT[state]}{fireable(x, y) ? ', fire here' : ''}"
						onclick={() => fire(x, y)}
						onfocus={() => {
							focusX = x;
							focusY = y;
						}}
						style:grid-row={y + 1}
						style:grid-column={x + 2}
					>
						<span class="icon"><CellIcon {state} /></span>
					</button>
				{:else}
					<span class="cell {state}" class:last={isLast(x, y)} style:grid-row={y + 1} style:grid-column={x + 2}>
						<CellIcon {state} />
					</span>
				{/if}
			{/each}
		</div>
	</div>
	{#if !interactive}
		<!-- A text version for screen readers -->
		<p class="visually-hidden">
			{#each cells.filter((c) => cellState(board, c.x, c.y) !== 'empty') as c (`${c.x},${c.y}`)}{coordLabel(c.x, c.y)}: {STATE_TEXT[cellState(board, c.x, c.y)]}. {/each}
		</p>
	{/if}
</figure>

<style>
	.board {
		margin: 0;
		--cell: clamp(24px, 7.6vw, 36px);
	}

	figcaption {
		margin-bottom: var(--space-2);
		font-weight: 700;
		color: var(--gray-50);
	}

	.frame {
		display: grid;
		grid-template-columns: 1.4rem repeat(10, var(--cell));
		grid-template-rows: 1.4rem auto;
		gap: 2px;
		width: max-content;
	}

	.grid {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: 1.4rem repeat(10, var(--cell));
		grid-auto-rows: var(--cell);
		gap: 2px;
	}

	.head {
		display: grid;
		place-items: center;
		font-size: 0.72rem;
		font-weight: 700;
		color: var(--gray-300);
	}

	.row-head {
		grid-column: 1;
	}

	.cell {
		display: grid;
		place-items: center;
		padding: 0;
		border: 1px solid #2f4a6b;
		border-radius: 4px;
		background-color: #12263d; /* deep water */
		color: inherit;
	}

	.cell.ship {
		background-color: #1c3350;
	}

	.cell.hit {
		background-color: #3a2a12;
		border-color: #ffb547;
	}

	.cell.sunk {
		background-color: #3a1820;
		border-color: #ff8a8a;
	}

	.cell.last {
		box-shadow: 0 0 0 2px var(--gray-50);
	}

	.icon {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
	}

	.interactive .cell {
		cursor: not-allowed;
	}

	.interactive .cell.fireable {
		cursor: crosshair;
		transition: background-color 0.15s ease, transform 0.1s ease;
	}

	.interactive .cell.fireable:hover {
		background-color: #1f4266;
		transform: scale(1.06);
	}

	.cell:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 1px;
		z-index: 1;
	}

	.cell.pending {
		background: repeating-linear-gradient(45deg, #1f4266 0 4px, #12263d 4px 8px);
		animation: pulse 0.8s ease-in-out infinite;
	}

	@keyframes pulse {
		50% {
			opacity: 0.5;
		}
	}
</style>
