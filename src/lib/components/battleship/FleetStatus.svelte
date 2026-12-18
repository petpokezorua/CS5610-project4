<script lang="ts">
	import { FLEET, type Ship } from '@peterho0101/arcade-core';

	interface Props {
		title: string;
		sunk: Ship[];
	}

	let { title, sunk }: Props = $props();
	const sunkNames = $derived(new Set(sunk.map((s) => s.name)));
</script>

<div class="fleet">
	<h2>{title}</h2>
	<ul>
		{#each FLEET as ship (ship.name)}
			{@const down = sunkNames.has(ship.name)}
			<li class:down>
				<span class="pips" aria-hidden="true">{#each { length: ship.size } as _, i (i)}<span></span>{/each}</span>
				<span class="name">{ship.name}</span>
				<span class="state">{down ? 'sunk' : 'afloat'}</span>
			</li>
		{/each}
	</ul>
</div>

<style>
	h2 {
		font-size: var(--text-md);
		margin-bottom: var(--space-2);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		gap: var(--space-1);
	}

	li {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-sm);
	}

	.pips {
		display: flex;
		gap: 2px;
		min-width: 5.5rem;
	}

	.pips span {
		width: 0.9rem;
		height: 0.55rem;
		border-radius: 2px;
		background-color: #8a7cf0;
	}

	.name {
		text-transform: capitalize;
		flex: 1;
	}

	.state {
		color: var(--gray-300);
	}

	/* sunk: struck through and labelled, not only recoloured */
	.down .name {
		text-decoration: line-through;
		color: var(--gray-300);
	}

	.down .pips span {
		background-color: #ff8a8a;
	}

	.down .state {
		color: var(--bad);
		font-weight: 700;
	}
</style>
