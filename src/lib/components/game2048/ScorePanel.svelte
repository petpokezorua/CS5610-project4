<script lang="ts">
	import { fly } from 'svelte/transition';

	interface Props {
		score: number;
		best: number;
		gain: number;
	}

	let { score, best, gain }: Props = $props();
</script>

<div class="scores">
	<div class="box">
		<span class="label">Score</span>
		<span class="value">{score}</span>
		{#key score}
			{#if gain > 0}
				<span class="gain" aria-hidden="true" in:fly={{ y: 8, duration: 400 }}>+{gain}</span>
			{/if}
		{/key}
	</div>
	<div class="box">
		<span class="label">Best</span>
		<span class="value">{best}</span>
	</div>
</div>

<style>
	.scores {
		display: flex;
		gap: var(--space-2);
	}

	.box {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 5.5rem;
		padding: var(--space-2) var(--space-4);
		background-color: var(--gray-800);
		border: 1px solid var(--gray-600);
		border-radius: 12px;
	}

	.label {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--gray-300);
	}

	.value {
		font-size: var(--text-xl);
		font-weight: 700;
	}

	.gain {
		position: absolute;
		top: -0.9rem;
		right: 0.4rem;
		color: var(--ok);
		font-weight: 700;
		font-size: var(--text-sm);
	}
</style>
