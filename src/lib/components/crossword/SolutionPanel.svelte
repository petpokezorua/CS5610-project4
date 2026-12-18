<script lang="ts">
	import type { Puzzle } from '$lib/data/crossword';

	let { puzzle }: { puzzle: Puzzle } = $props();
</script>

<!-- details/summary works with keyboard, touch and screen readers with no extra code -->
<details class="solution">
	<summary>Reveal the solution</summary>
	<div class="body">
		<div class="mini" style:--size={puzzle.size} aria-hidden="true">
			{#each puzzle.cells.flat() as cell (`${cell.row}-${cell.col}`)}
				<span class:blocked={cell.blocked}>{cell.solution}</span>
			{/each}
		</div>
		<h3>Answers</h3>
		<ul>
			{#each puzzle.clues as clue (`${clue.number}-${clue.direction}`)}
				<li>{clue.number} {clue.direction === 'across' ? 'Across' : 'Down'}: {clue.answer}</li>
			{/each}
		</ul>
	</div>
</details>

<style>
	.solution {
		border: 1px solid var(--gray-600);
		border-radius: var(--radius);
		background-color: var(--gray-800);
	}

	summary {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap);
		padding: var(--space-2) var(--space-4);
		font-weight: 700;
		cursor: pointer;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::before {
		content: '\25B8'; /* ▸ */
		color: var(--accent);
		transition: transform 0.2s ease;
	}

	.solution[open] summary::before {
		transform: rotate(90deg);
	}

	.body {
		padding: 0 var(--space-4) var(--space-4);
	}

	.mini {
		display: grid;
		grid-template-columns: repeat(var(--size), 40px);
		grid-auto-rows: 40px;
		gap: 3px;
		width: max-content;
		padding: 3px;
		margin-bottom: var(--space-4);
		background-color: var(--gray-600);
		border-radius: 8px;
	}

	.mini span {
		display: grid;
		place-items: center;
		background-color: var(--paper);
		color: var(--gray-950);
		font-weight: 700;
		border-radius: 3px;
	}

	.mini .blocked {
		background-color: var(--gray-950);
	}

	h3 {
		font-size: var(--text-md);
		margin-bottom: var(--space-2);
	}

	ul {
		margin: 0;
		padding-left: var(--space-6);
		color: var(--gray-300);
	}
</style>
