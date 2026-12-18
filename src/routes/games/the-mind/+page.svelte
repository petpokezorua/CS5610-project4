<script lang="ts">
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let creating = $state(false);
	const when = (iso: string) => new Date(iso).toLocaleString();
</script>

<svelte:head>
	<title>The Mind · Hoang Ho</title>
	<meta name="description" content="The Mind: a real-time cooperative card game for 2 to 4 players." />
</svelte:head>

<section class="intro" aria-labelledby="mind-title">
	<p class="eyebrow">Game No. 4 · 2–4 players · real time</p>
	<h1 id="mind-title">The Mind</h1>
	<p class="lede">
		Everyone gets cards from 1 to 100 that only they can see. Play them all in ascending order: no turns, no talking. A
		card played too early costs the team a life.
	</p>
</section>

{#if !data.user || !data.history}
	<div class="card empty-state">
		<h2>Log in to play</h2>
		<p>The Mind is played live with friends, so each player needs an account.</p>
		<div class="row">
			<a class="button" href="/login?next=/games/the-mind">Log in</a>
			<a class="button button--ghost" href="/register?next=/games/the-mind">Create an account</a>
		</div>
	</div>
{:else}
	<div class="start card">
		<form
			method="POST"
			action="?/create"
			use:enhance={() => {
				creating = true;
				return async ({ update }) => {
					await update();
					creating = false;
				};
			}}
		>
			<button class="button wide" type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create a new room'}</button>
		</form>
		<div class="divider"><span>or join a friend</span></div>
		<form method="POST" action="?/join" use:enhance>
			<label for="code">Room code</label>
			<div class="row">
				<input id="code" name="code" placeholder="e.g. a1b2c3" autocomplete="off" spellcheck="false" required value={form?.code ?? ''} />
				<button class="button button--ghost" type="submit">Join</button>
			</div>
		</form>
		{#if form?.error}<p class="error" role="alert">{form.error}</p>{/if}
	</div>

	<section class="history" aria-labelledby="history-title">
		<h2 id="history-title">Completed games</h2>
		<p class="filters">
			<a href="/games/the-mind" aria-current={data.mine ? undefined : 'page'}>Everyone</a>
			<a href="/games/the-mind?mine=true" aria-current={data.mine ? 'page' : undefined}>Only mine</a>
		</p>
		{#if data.history.length === 0}
			<p class="empty">No finished games yet. Play one and it shows up here.</p>
		{:else}
			<table>
				<thead>
					<tr><th scope="col">Result</th><th scope="col">Reached</th><th scope="col">Players</th><th scope="col">Finished</th></tr>
				</thead>
				<tbody>
					{#each data.history as g (g.id)}
						<tr>
							<td class:won={g.result === 'won'} class:lost={g.result === 'lost'}>{g.result === 'won' ? '✔ Won' : '✘ Lost'}</td>
							<td>Level {g.level} of {g.maxLevel}</td>
							<td>{g.players.join(', ')}</td>
							<td class="muted">{when(g.finishedAt)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>
{/if}

<style>
	.intro {
		margin-bottom: var(--space-8);
	}

	.empty-state,
	.start {
		max-width: 460px;
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.row input {
		flex: 1;
		min-width: 0;
		min-height: var(--tap);
		padding: 0 var(--space-3);
		border: 1px solid var(--gray-600);
		border-radius: 10px;
		background-color: var(--gray-900);
		color: var(--gray-50);
		font: inherit;
	}

	.wide {
		width: 100%;
	}

	label {
		display: block;
		font-weight: 600;
		margin-bottom: var(--space-2);
	}

	.divider {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin: var(--space-6) 0 var(--space-3);
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background-color: var(--gray-600);
	}

	.error {
		margin: var(--space-3) 0 0;
		color: var(--bad);
		font-weight: 600;
	}

	.history {
		margin-top: var(--space-12);
	}

	h2 {
		font-size: var(--text-xl);
	}

	.filters {
		display: flex;
		gap: var(--space-4);
	}

	.filters a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
	}

	.filters a[aria-current='page'] {
		color: var(--gray-50);
		text-decoration-thickness: 3px;
	}

	.empty {
		color: var(--gray-300);
		padding: var(--space-4);
		border: 1px dashed var(--gray-600);
		border-radius: var(--radius);
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		text-align: left;
		padding: var(--space-2);
		border-bottom: 1px solid var(--gray-600);
	}

	th {
		color: var(--gray-300);
		font-size: 0.8rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}

	.won {
		color: var(--ok);
		font-weight: 700;
	}

	.lost {
		color: var(--bad);
		font-weight: 700;
	}

	.muted {
		color: var(--gray-300);
	}

	@media (max-width: 560px) {
		thead {
			display: none;
		}

		tr {
			display: grid;
			grid-template-columns: 1fr auto;
			gap: var(--space-1) var(--space-2);
			padding: var(--space-2) 0;
			border-bottom: 1px solid var(--gray-600);
		}

		td {
			border: 0;
			padding: 0;
		}
	}
</style>
