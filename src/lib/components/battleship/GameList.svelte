<script lang="ts">
	import { enhance } from '$app/forms';
	import type { GameSummary } from '@peterho0101/arcade-core';

	interface Props {
		games: GameSummary[];
		me: string;
		joinable?: boolean;
		empty: string;
	}

	let { games, me, joinable = false, empty }: Props = $props();
	let joining = $state<string | null>(null);

	function describe(game: GameSummary): string {
		if (game.status === 'waiting') return game.players[0]?.id === me ? 'Waiting for an opponent' : `${game.players[0]?.name ?? 'Someone'} is waiting`;
		if (game.status === 'finished') return game.winner === me ? 'You won' : 'You lost';
		return game.turn === me ? 'Your turn' : 'Their turn';
	}

	const opponent = (game: GameSummary) => game.players.find((p) => p.id !== me)?.name ?? '—';
</script>

{#if games.length === 0}
	<p class="empty">{empty}</p>
{:else}
	<ul class="games">
		{#each games as game (game.id)}
			<li class="row" class:yours={game.status === 'active' && game.turn === me}>
				<div class="info">
					<span class="badge {game.status}">{game.status}</span>
					<span class="title">{joinable ? `${game.players[0]?.name}'s game` : `vs ${opponent(game)}`}</span>
					<span class="sub">{describe(game)} · created {new Date(game.createdAt).toLocaleString()}</span>
				</div>
				{#if joinable}
					<form
						method="POST"
						action="?/join"
						use:enhance={() => {
							joining = game.id;
							return async ({ update }) => {
								await update();
								joining = null;
							};
						}}
					>
						<input type="hidden" name="id" value={game.id} />
						<button class="button" type="submit" disabled={joining !== null}>{joining === game.id ? 'Joining…' : 'Join'}</button>
					</form>
				{:else}
					<a class="button button--ghost" href="/games/battleship/{game.id}">{game.status === 'finished' ? 'View' : 'Open'}</a>
				{/if}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.empty {
		color: var(--gray-300);
		padding: var(--space-4);
		border: 1px dashed var(--gray-600);
		border-radius: var(--radius);
	}

	.games {
		display: grid;
		gap: var(--space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		max-width: none;
		padding: var(--space-3) var(--space-4);
		background-color: var(--gray-800);
		border: 1px solid var(--gray-600);
		border-radius: 12px;
	}

	.row.yours {
		border-color: var(--accent);
	}

	.info {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.title {
		font-weight: 700;
	}

	.sub {
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.badge {
		align-self: flex-start;
		padding: 0 var(--space-2);
		border-radius: 999px;
		background-color: var(--gray-700);
		color: var(--gray-300);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
	}

	.badge.active {
		background-color: var(--accent);
		color: var(--accent-ink);
	}

	form {
		margin: 0;
	}

	.button {
		flex: none;
	}
</style>
