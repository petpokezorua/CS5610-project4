<script lang="ts">
	import { fade } from 'svelte/transition';
	import ClueList from '$lib/components/crossword/ClueList.svelte';
	import CrosswordGrid from '$lib/components/crossword/CrosswordGrid.svelte';
	import SolutionPanel from '$lib/components/crossword/SolutionPanel.svelte';
	import { PUZZLE, type CellInfo } from '$lib/data/crossword';

	const emptyLetters = () => PUZZLE.cells.map((row) => row.map(() => ''));

	let letters = $state<string[][]>(emptyLetters());
	let checking = $state(false);
	let focused = $state<CellInfo | null>(null);

	const openCells = PUZZLE.cells.flat().filter((c) => !c.blocked);
	const filled = $derived(openCells.filter((c) => letters[c.row]![c.col]).length);
	const solved = $derived(openCells.every((c) => letters[c.row]![c.col] === c.solution));
	const across = PUZZLE.clues.filter((c) => c.direction === 'across');
	const down = PUZZLE.clues.filter((c) => c.direction === 'down');

	function setLetter(row: number, col: number, letter: string): void {
		letters[row]![col] = letter;
	}

	function clear(): void {
		letters = emptyLetters();
		checking = false;
	}
</script>

<svelte:head>
	<title>Mini Crossword · Hoang Ho</title>
	<meta name="description" content="A 5×5 mini crossword." />
</svelte:head>

<section class="intro" aria-labelledby="puzzle-title">
	<p class="eyebrow">Puzzle No. 1</p>
	<h1 id="puzzle-title">Mini Crossword</h1>
	<p class="lede">Click a square and type. Letters jump to the next square; arrow keys move around and Backspace goes back.</p>
</section>

<div class="puzzle">
	<div class="board">
		<CrosswordGrid puzzle={PUZZLE} {letters} {checking} onletter={setLetter} onfocuscell={(cell) => (focused = cell)} />

		<div class="controls">
			<label class="toggle">
				<input type="checkbox" bind:checked={checking} />
				<span>Check my letters</span>
			</label>
			<button class="button button--ghost" type="button" onclick={clear}>Clear the grid</button>
		</div>
		<p class="progress" role="status" aria-live="polite">
			{#if solved}
				<span class="done" in:fade>Solved! Every square is right.</span>
			{:else}
				{filled} of {openCells.length} squares filled{checking ? ': correct letters are green, wrong ones red and struck through' : ''}
			{/if}
		</p>
	</div>

	<div class="clues">
		<ClueList title="Across" clues={across} active={focused?.across ?? null} />
		<ClueList title="Down" clues={down} active={focused?.down ?? null} />
		<SolutionPanel puzzle={PUZZLE} />
	</div>
</div>

<style>
	.intro {
		margin-bottom: var(--space-8);
	}

	.puzzle {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: start;
		gap: var(--space-8);
	}

	.clues {
		display: grid;
		gap: var(--space-6);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-3);
		margin-top: var(--space-6);
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		gap: var(--space-3);
		min-height: var(--tap);
		padding: 0 var(--space-4);
		border: 1px solid var(--gray-600);
		border-radius: 999px;
		font-weight: 700;
		cursor: pointer;
	}

	.toggle input {
		width: 1.25rem;
		height: 1.25rem;
		accent-color: var(--accent);
	}

	.progress {
		margin-top: var(--space-3);
		max-width: 34ch;
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.done {
		color: var(--ok);
		font-weight: 700;
	}

	@media (max-width: 760px) {
		.puzzle {
			grid-template-columns: 1fr;
		}

		.board {
			justify-self: center;
		}

		.controls > * {
			flex: 1 1 100%;
			justify-content: center;
		}
	}
</style>
