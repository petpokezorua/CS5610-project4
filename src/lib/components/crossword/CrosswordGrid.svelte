<script lang="ts">
	import { cellLabel, type CellInfo, type Puzzle } from '$lib/data/crossword';

	interface Props {
		puzzle: Puzzle;
		letters: string[][];
		checking: boolean;
		onletter: (row: number, col: number, letter: string) => void; // events up
		onfocuscell: (cell: CellInfo) => void;
	}

	let { puzzle, letters, checking, onletter, onfocuscell }: Props = $props();

	let direction = $state<'across' | 'down'>('across');
	const inputs: Record<string, HTMLInputElement> = {}; // DOM refs, keyed "row-col"

	function focusCell(row: number, col: number): void {
		inputs[`${row}-${col}`]?.focus();
		inputs[`${row}-${col}`]?.select();
	}

	/** The next open square in a direction, skipping blocked ones. */
	function step(row: number, col: number, dr: number, dc: number): { row: number; col: number } | null {
		for (let r = row + dr, c = col + dc; r >= 0 && c >= 0 && r < puzzle.size && c < puzzle.size; r += dr, c += dc) {
			if (!puzzle.cells[r]![c]!.blocked) return { row: r, col: c };
		}
		return null;
	}

	function handleInput(cell: CellInfo, event: Event): void {
		const input = event.currentTarget as HTMLInputElement;
		const letter = input.value.slice(-1).toUpperCase().replace(/[^A-Z]/g, '');
		input.value = letter;
		onletter(cell.row, cell.col, letter);
		if (!letter) return;
		const next = direction === 'across' ? step(cell.row, cell.col, 0, 1) : step(cell.row, cell.col, 1, 0);
		if (next) focusCell(next.row, next.col);
	}

	function handleKeydown(cell: CellInfo, event: KeyboardEvent): void {
		const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
		const delta = moves[event.key];
		if (delta) {
			event.preventDefault();
			direction = delta[0] === 0 ? 'across' : 'down';
			const next = step(cell.row, cell.col, delta[0], delta[1]);
			if (next) focusCell(next.row, next.col);
		} else if (event.key === 'Backspace' && !letters[cell.row]![cell.col]) {
			event.preventDefault();
			const prev = direction === 'across' ? step(cell.row, cell.col, 0, -1) : step(cell.row, cell.col, -1, 0);
			if (prev) {
				onletter(prev.row, prev.col, '');
				focusCell(prev.row, prev.col);
			}
		}
	}

	function status(cell: CellInfo): 'right' | 'wrong' | null {
		const letter = letters[cell.row]![cell.col];
		if (!checking || !letter) return null;
		return letter === cell.solution ? 'right' : 'wrong';
	}
</script>

<div class="grid" style:--size={puzzle.size}>
	{#each puzzle.cells.flat() as cell (`${cell.row}-${cell.col}`)}
		{#if cell.blocked}
			<div class="cell blocked" aria-hidden="true"></div>
		{:else}
			{@const s = status(cell)}
			<div class="cell" class:right={s === 'right'} class:wrong={s === 'wrong'}>
				{#if cell.number}<span class="num" aria-hidden="true">{cell.number}</span>{/if}
				<input
					bind:this={inputs[`${cell.row}-${cell.col}`]}
					type="text"
					inputmode="text"
					maxlength="2"
					autocomplete="off"
					autocapitalize="characters"
					spellcheck="false"
					value={letters[cell.row]![cell.col]}
					aria-label={cellLabel(cell) + (s ? `, ${s === 'right' ? 'correct' : 'incorrect'}` : '')}
					oninput={(e) => handleInput(cell, e)}
					onkeydown={(e) => handleKeydown(cell, e)}
					onfocus={() => onfocuscell(cell)}
				/>
			</div>
		{/if}
	{/each}
</div>

<style>
	.grid {
		--cell: clamp(48px, 15vw, 68px);
		display: grid;
		grid-template-columns: repeat(var(--size), var(--cell));
		grid-auto-rows: var(--cell);
		gap: 3px;
		width: max-content;
		padding: 3px;
		background-color: var(--gray-600);
		border-radius: 10px;
	}

	.cell {
		position: relative;
		background-color: var(--paper);
		border-radius: 4px;
		transition: background-color 0.15s ease;
	}

	.blocked {
		background-color: var(--gray-950);
		background-image: repeating-linear-gradient(45deg, transparent 0 6px, rgb(255 255 255 / 0.05) 6px 12px);
	}

	.num {
		position: absolute;
		top: 2px;
		left: 5px;
		font-size: 0.7rem;
		font-weight: 700;
		color: #4a4366;
		pointer-events: none;
	}

	input {
		width: 100%;
		height: 100%;
		padding: 0.6rem 0 0;
		border: 0;
		border-radius: inherit;
		background-color: transparent;
		color: var(--gray-950);
		font: 700 clamp(1.3rem, 6vw, 1.9rem) var(--font-body);
		text-align: center;
		text-transform: uppercase;
		caret-color: transparent;
	}

	input:focus {
		outline: 3px solid var(--accent);
		outline-offset: -3px;
		background-color: #fff3df;
	}

	.right {
		background-color: #c9f3da;
		box-shadow: inset 0 0 0 3px #1f7a46;
	}

	/* wrong letters are also struck through, so the result doesn't rely on colour */
	.wrong {
		background-color: #ffd9d9;
		box-shadow: inset 0 0 0 3px #b3261e;
	}

	.wrong input {
		text-decoration: line-through;
		text-decoration-thickness: 3px;
	}
</style>
