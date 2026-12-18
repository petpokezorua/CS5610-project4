<script lang="ts">
	import type { Clue } from '$lib/data/crossword';

	interface Props {
		title: string;
		clues: Clue[];
		active: number | null; // clue number containing the focused square
	}

	let { title, clues, active }: Props = $props();
	const id = $derived(`clues-${title.toLowerCase()}`);
</script>

<section aria-labelledby={id}>
	<h2 {id}>{title}</h2>
	<ol>
		{#each clues as clue (clue.number)}
			<li value={clue.number} class:active={clue.number === active}>
				{clue.text} <span class="len">({clue.answer.length})</span>
			</li>
		{/each}
	</ol>
</section>

<style>
	h2 {
		font-size: var(--text-lg);
		margin-bottom: var(--space-2);
		color: var(--accent);
	}

	ol {
		margin: 0;
		padding-left: var(--space-8);
	}

	li {
		padding: var(--space-1) var(--space-2);
		border-radius: 6px;
		transition: background-color 0.15s ease;
	}

	li::marker {
		font-weight: 700;
		color: var(--gray-300);
	}

	li.active {
		background-color: var(--gray-700);
		box-shadow: inset 3px 0 0 var(--accent);
	}

	.len {
		color: var(--gray-300);
	}
</style>
