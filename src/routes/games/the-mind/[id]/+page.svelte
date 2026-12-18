<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { ClientMessage, MindPhase as Phase, PlayerView, ServerMessage, TicketResponse } from '@peterho0101/arcade-core';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// ---------- connection state ----------

	type Conn = 'connecting' | 'connected' | 'reconnecting' | 'closed';
	let conn = $state<Conn>('connecting');
	let view = $state<PlayerView | null>(null);
	let toast = $state('');
	let fatal = $state(''); // a reason we stopped trying (409, opened in another tab...)
	let copied = $state(false);

	let socket: WebSocket | null = null;
	let stopped = false;
	let retries = 0;
	let joined = false;
	let toastTimer: ReturnType<typeof setTimeout> | undefined;

	// For effects that compare with the previous state
	let lostLife = $state(false);
	let newTopCard = $state(false);
	let prevLives: number | null = null;
	let prevPileLength = 0;

	function showToast(message: string, ms = 3500): void {
		toast = message;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => (toast = ''), ms);
	}

	function send(msg: ClientMessage): void {
		if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(msg));
	}

	/** Ask our SvelteKit server for a fresh ticket, open the socket, send the ticket first. */
	async function connect(): Promise<void> {
		if (stopped) return;
		conn = retries === 0 ? 'connecting' : 'reconnecting';

		let ticket: string;
		try {
			const res = await fetch('/api/ticket', { method: 'POST' });
			if (res.status === 401) return void goto(`/login?next=${encodeURIComponent(location.pathname)}`);
			if (!res.ok) throw new Error(String(res.status));
			ticket = ((await res.json()) as TicketResponse).ticket;
		} catch {
			return scheduleReconnect();
		}
		if (stopped) return;

		const ws = new WebSocket(data.wsUrl);
		socket = ws;
		joined = false;

		ws.addEventListener('open', () => send({ type: 'auth', payload: { ticket } }));

		ws.addEventListener('message', (event: MessageEvent<string>) => {
			const msg = JSON.parse(event.data) as ServerMessage;
			switch (msg.type) {
				case 'authed':
					send({ type: 'join', payload: { roomId: data.room.roomId } });
					break;
				case 'joined':
					joined = true;
					retries = 0;
					conn = 'connected';
					break;
				case 'state':
					onState(msg.payload);
					break;
				case 'error':
					if (!joined && (msg.payload.code === 404 || msg.payload.code === 409)) {
						stop(`Error ${msg.payload.code}: ${msg.payload.message}`); // can't get in: don't retry
					} else {
						showToast(`Error ${msg.payload.code}: ${msg.payload.message}`);
					}
					break;
			}
		});

		ws.addEventListener('close', (event) => {
			if (socket !== ws) return;
			socket = null;
			if (event.code === 4000) return stop('This game is open in another tab.');
			scheduleReconnect();
		});
	}

	function scheduleReconnect(): void {
		if (stopped) return;
		conn = 'reconnecting';
		const delay = Math.min(1000 * 2 ** retries, 10_000); // 1s, 2s, 4s… up to 10s
		retries++;
		setTimeout(() => void connect(), delay);
	}

	function stop(reason: string): void {
		stopped = true;
		fatal = reason;
		conn = 'closed';
		socket?.close();
		socket = null;
	}

	function onState(next: PlayerView): void {
		lostLife = prevLives !== null && next.lives < prevLives;
		prevLives = next.phase === 'lobby' ? null : next.lives;
		newTopCard = next.pile.length > prevPileLength; // only animate a card that just arrived
		prevPileLength = next.pile.length;
		view = next;
	}

	onMount(() => void connect());
	onDestroy(() => {
		stopped = true;
		clearTimeout(toastTimer);
		socket?.close();
	});

	// ---------- derived display values ----------

	const PHASE_LABEL: Record<Phase, string> = {
		lobby: 'Waiting in lobby',
		playing: 'Playing',
		levelComplete: 'Level complete',
		won: 'You won!',
		lost: 'Game over'
	};
	const EMPTY_HAND: Record<Phase, string> = {
		lobby: 'Cards are dealt when the game starts.',
		playing: 'No cards left — wait for your team.',
		levelComplete: 'Level cleared! Anyone can start the next level.',
		won: 'All levels cleared. Great teamwork!',
		lost: 'Out of lives. Better luck next time!'
	};
	const AVATAR_COLORS = ['#ffb547', '#7be0a5', '#8ab4ff', '#ff9ecb'];

	function avatarColor(id: string): string {
		let h = 0;
		for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
		return AVATAR_COLORS[h % AVATAR_COLORS.length] ?? AVATAR_COLORS[0]!;
	}

	const connected = $derived(view?.players.filter((p) => p.connected).length ?? 0);
	const topCard = $derived(view?.pile.at(-1));
	const eventClass = $derived(
		!view ? '' : lostLife || view.phase === 'lost' ? 'bad' : view.phase === 'won' || view.phase === 'levelComplete' ? 'good' : ''
	);
	const canPlay = $derived(view?.phase === 'playing' && view.myHand.length > 0 && conn === 'connected');

	async function copyCode(): Promise<void> {
		try {
			await navigator.clipboard.writeText(data.room.roomId);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {
			showToast(`Room code: ${data.room.roomId}`);
		}
	}

	// Keyboard: Space plays your lowest card (unless you're on a button or typing)
	function onKeydown(e: KeyboardEvent): void {
		if (e.code !== 'Space' || !canPlay) return;
		if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
		e.preventDefault();
		send({ type: 'play', payload: {} });
	}
</script>

<svelte:window onkeydown={onKeydown} />
<svelte:head><title>The Mind room {data.room.roomId} · Hoang Ho</title></svelte:head>

<section class="game" aria-label="Game table">
	<div class="statusbar">
		<div class="room-chip">
			<span>Room <strong>{data.room.roomId}</strong></span>
			<button class="chip-btn" type="button" onclick={copyCode}>{copied ? 'Code copied!' : 'Copy code'}</button>
		</div>
		<p class="conn" class:bad={conn !== 'connected'} role="status">
			{conn === 'connected' ? '● Live' : conn === 'connecting' ? 'Connecting…' : conn === 'reconnecting' ? 'Connection lost — reconnecting…' : 'Disconnected'}
		</p>
	</div>

	{#if fatal}
		<div class="card" role="alert">
			<p class="form-error">{fatal}</p>
			<a class="button" href="/games/the-mind">Back to the lobby</a>
		</div>
	{:else if view}
		<div class="statusbar" aria-live="polite">
			<div class="stat"><span class="stat-label">Level</span><span class="stat-value">{view.level ? `${view.level} / ${view.maxLevel}` : '–'}</span></div>
			<div class="stat">
				<span class="stat-label">Lives</span>
				<span class="stat-value">
					{#if view.phase === 'lobby'}–{:else}
						<span class="hearts" aria-hidden="true">
							{#each { length: Math.max(view.players.length, view.lives) } as _, i (i)}
								<span class:lost={i >= view.lives}>♥</span>
							{/each}
						</span>
						<span class="visually-hidden">{view.lives} lives left</span>
					{/if}
				</span>
			</div>
			<div class="stat"><span class="stat-label">Status</span><span class="badge {view.phase}">{PHASE_LABEL[view.phase]}</span></div>
		</div>

		<div class="layout">
			<aside class="card players-panel" aria-labelledby="players-title">
				<h2 id="players-title">Players <span class="muted">({view.players.length}/4)</span></h2>
				<ul class="players">
					{#each view.players as p (p.id)}
						<li class="player" class:me={p.id === data.me.id} class:offline={!p.connected}>
							<span class="avatar" style:background={avatarColor(p.id)} aria-hidden="true">{p.name.charAt(0).toUpperCase()}</span>
							<span class="player-info">
								<span class="player-name">{p.id === data.me.id ? `${p.name} (you)` : p.name}</span>
								<span class="player-status">{p.connected ? 'Connected' : 'Disconnected'}</span>
							</span>
							{#if view.phase !== 'lobby'}
								<span class="backs" role="img" aria-label="{p.cardCount} card{p.cardCount === 1 ? '' : 's'} left">
									{#each { length: Math.min(p.cardCount, 5) } as _, i (i)}<span class="back"></span>{/each}
									<span class="back-count" aria-hidden="true">×{p.cardCount}</span>
								</span>
							{/if}
						</li>
					{/each}
				</ul>
				{#if view.phase === 'lobby'}
					<p class="hint">
						{connected < 2 ? 'Waiting for at least 2 players. Share the room code!' : `${connected} players ready. Anyone can press Start.`}
					</p>
				{/if}
			</aside>

			<div class="table-area">
				<div class="card table" aria-labelledby="pile-title">
					<h2 id="pile-title" class="visually-hidden">Pile</h2>
					<div class="pile-wrap">
						<div class="pile-top" aria-live="polite">
							{#if topCard === undefined}
								<div class="empty-slot">{view.phase === 'lobby' ? 'Cards land here' : 'Play the lowest card'}</div>
							{:else}
								{#key topCard}
									<div class="pcard" class:top={newTopCard} data-value={topCard} role="img" aria-label="Top card {topCard}">{topCard}</div>
								{/key}
							{/if}
						</div>
						<div class="pile-meta">
							<span class="muted">Played this level</span>
							<ol class="pile-history" aria-label="Played cards">
								{#each view.pile as v (v)}<li class="mini">{v}</li>{/each}
							</ol>
							{#if view.discarded.length}<span class="muted small">Discarded: {view.discarded.join(', ')}</span>{/if}
						</div>
					</div>
					<p class="event {eventClass}" role="status" aria-live="polite">{view.lastEvent}</p>
				</div>

				<div class="card hand-panel" aria-labelledby="hand-title">
					<h2 id="hand-title">Your hand</h2>
					<div class="hand">
						{#if view.myHand.length === 0}
							<p class="hand-empty">{EMPTY_HAND[view.phase]}</p>
						{:else}
							{#each view.myHand as v, i (v)}
								{@const next = i === 0 && view.phase === 'playing'}
								<div class="pcard" class:next data-value={v} role="img" aria-label="{next ? 'Next card, ' : 'Card '}{v}">
									{v}
									{#if next}<span class="tag" aria-hidden="true">Next</span>{/if}
								</div>
							{/each}
						{/if}
					</div>
					<div class="actions">
						{#if view.phase === 'lobby'}
							<button class="button" type="button" disabled={connected < 2} onclick={() => send({ type: 'start', payload: {} })}>Start game</button>
						{:else if view.phase === 'playing'}
							<button class="button big" type="button" disabled={!canPlay} onclick={() => send({ type: 'play', payload: {} })}>
								{view.myHand.length ? `Play ${view.myHand[0]}` : 'No cards left'}
							</button>
							<span class="muted small">Tip: press Space to play</span>
						{:else if view.phase === 'levelComplete'}
							<button class="button" type="button" onclick={() => send({ type: 'nextLevel', payload: {} })}>Next level →</button>
						{:else}
							<a class="button" href="/games/the-mind">Back to the lobby</a>
							<a class="button button--ghost" href="/games/the-mind">Lobby &amp; history</a>
						{/if}
					</div>
				</div>
			</div>
		</div>
	{:else}
		<p class="muted">Joining room…</p>
	{/if}
</section>

{#if toast}<div class="toast" role="alert">{toast}</div>{/if}

<style>
	.statusbar {
		display: flex;
		gap: var(--space-4);
		flex-wrap: wrap;
		align-items: center;
		margin-bottom: var(--space-4);
	}

	.room-chip {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		flex-wrap: wrap;
		padding: var(--space-1) var(--space-1) var(--space-1) var(--space-4);
		background-color: var(--gray-800);
		border: 1px solid var(--gray-600);
		border-radius: 999px;
	}

	.room-chip strong {
		font-family: ui-monospace, 'Courier New', monospace;
		letter-spacing: 0.08em;
		color: var(--accent);
	}

	.chip-btn {
		min-height: 36px;
		padding: 0 var(--space-3);
		border: 0;
		border-radius: 999px;
		background-color: var(--gray-700);
		color: var(--gray-50);
		font-size: var(--text-sm);
		cursor: pointer;
	}

	.chip-btn:hover {
		background-color: var(--gray-600);
	}

	.conn {
		margin: 0;
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.conn.bad {
		color: var(--bad);
	}

	.stat {
		display: flex;
		flex-direction: column;
		min-width: 7rem;
		padding: var(--space-2) var(--space-4);
		background-color: var(--gray-800);
		border: 1px solid var(--gray-600);
		border-radius: 12px;
	}

	.stat-label {
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--gray-300);
	}

	.stat-value {
		font-size: var(--text-lg);
		font-weight: 700;
	}

	.hearts {
		color: var(--bad);
		letter-spacing: 0.1em;
	}

	.hearts .lost {
		color: #5a5274;
	}

	.badge {
		align-self: flex-start;
		margin-top: 0.2rem;
		padding: 0.15rem 0.6rem;
		border-radius: 999px;
		background-color: var(--gray-700);
		font-weight: 700;
		font-size: 0.9rem;
	}

	.badge.playing {
		background-color: #3d3460;
	}

	.badge.won {
		background-color: var(--ok);
		color: #0c2416;
	}

	.badge.lost {
		background-color: var(--bad);
		color: #2b0b0b;
	}

	.badge.levelComplete {
		background-color: var(--accent);
		color: var(--accent-ink);
	}

	.layout {
		display: grid;
		grid-template-columns: 280px 1fr;
		gap: var(--space-4);
		align-items: start;
	}

	.table-area {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		min-width: 0;
	}

	h2 {
		font-size: var(--text-md);
		font-weight: 700;
		color: var(--gray-300);
		text-transform: uppercase;
		letter-spacing: 0.08em;
		margin-bottom: var(--space-3);
	}

	.muted {
		color: var(--gray-300);
		font-weight: 400;
	}

	.small {
		font-size: var(--text-sm);
	}

	.players {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.player {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: 0.6rem 0.7rem;
		border-radius: 12px;
		background-color: var(--gray-900);
		border: 1px solid transparent;
	}

	.player.me {
		border-color: var(--accent);
	}

	.player.offline {
		opacity: 0.6;
	}

	.avatar {
		width: 2.25rem;
		height: 2.25rem;
		flex: none;
		border-radius: 50%;
		display: grid;
		place-items: center;
		font-weight: 700;
		color: var(--accent-ink);
	}

	.player-info {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.player-name {
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.player-status {
		font-size: 0.8rem;
		color: var(--gray-300);
	}

	.player-status::before {
		content: '\25CF  '; /* ● and a space */
		color: var(--ok);
	}

	.offline .player-status::before {
		content: '\25CB  '; /* ○ and a space */
		color: var(--bad);
	}

	.backs {
		display: flex;
		flex: none;
	}

	.back {
		width: 1rem;
		height: 1.45rem;
		margin-left: -0.45rem;
		border-radius: 3px;
		background: linear-gradient(135deg, #6b5bd6, #3d3170);
		border: 1px solid #8a7cf0;
	}

	.back:first-child {
		margin-left: 0;
	}

	.back-count {
		font-size: 0.8rem;
		color: var(--gray-300);
		margin-left: 0.4rem;
		align-self: center;
	}

	.hint {
		color: var(--gray-300);
		font-size: 0.9rem;
		margin: var(--space-3) 0 0;
	}

	.table {
		background: radial-gradient(500px 220px at 50% 40%, #2e2750, var(--gray-800));
	}

	.pile-wrap {
		display: flex;
		align-items: center;
		gap: var(--space-6);
		flex-wrap: wrap;
	}

	.pile-top {
		min-height: 9rem;
		display: flex;
		align-items: center;
	}

	.pile-meta {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		min-width: 0;
		flex: 1;
	}

	.pile-history {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.mini {
		min-width: 2.2rem;
		padding: 0.15rem 0.4rem;
		border-radius: 6px;
		background-color: var(--gray-700);
		text-align: center;
		font-weight: 700;
		font-size: 0.9rem;
	}

	.empty-slot {
		width: 6.25rem;
		height: 8.75rem;
		padding: var(--space-2);
		border-radius: 12px;
		border: 2px dashed var(--gray-600);
		display: grid;
		place-items: center;
		color: var(--gray-300);
		font-size: 0.85rem;
		text-align: center;
	}

	.event {
		margin: var(--space-4) 0 0;
		padding: 0.7rem 0.9rem;
		border-radius: 10px;
		background-color: var(--gray-900);
		min-height: 2.9rem;
	}

	.event.bad {
		background-color: #3a1f2a;
		color: #ffd0d0;
		border-left: 4px solid var(--bad);
	}

	.event.good {
		background-color: #1d3328;
		color: #d4f7e3;
		border-left: 4px solid var(--ok);
	}

	/* playing cards */
	.pcard {
		position: relative;
		width: 6.25rem;
		height: 8.75rem;
		flex: none;
		display: grid;
		place-items: center;
		border-radius: 12px;
		background-color: var(--paper);
		color: var(--gray-950);
		box-shadow: 0 6px 18px rgb(0 0 0 / 0.35);
		font-weight: 700;
		font-size: 2.2rem;
	}

	.pcard::before,
	.pcard::after {
		content: attr(data-value);
		position: absolute;
		font-size: 0.8rem;
		font-weight: 700;
		color: #6a6388;
	}

	.pcard::before {
		top: 0.4rem;
		left: 0.5rem;
	}

	.pcard::after {
		bottom: 0.4rem;
		right: 0.5rem;
		transform: rotate(180deg);
	}

	.pcard.top {
		outline: 4px solid var(--accent);
		animation: land 0.35s ease-out;
	}

	.hand {
		display: flex;
		flex-wrap: wrap;
		gap: 1.75rem 0.75rem;
		min-height: 8.75rem;
		align-items: center;
		padding-top: 1.75rem;
	}

	.hand .pcard.next {
		transform: translateY(-8px);
		outline: 3px solid var(--accent);
	}

	.tag {
		position: absolute;
		top: -1.6rem;
		left: 50%;
		transform: translateX(-50%);
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--accent);
		white-space: nowrap;
	}

	.hand-empty {
		color: var(--gray-300);
	}

	.actions {
		display: flex;
		gap: var(--space-3);
		flex-wrap: wrap;
		align-items: center;
		margin-top: var(--space-6);
	}

	.button.big {
		padding: 0 var(--space-8);
		min-height: 3.25rem;
		font-size: var(--text-lg);
	}

	.form-error {
		color: var(--bad);
		font-weight: 600;
	}

	.toast {
		position: fixed;
		left: 50%;
		bottom: 1.25rem;
		transform: translateX(-50%);
		max-width: calc(100% - 2rem);
		padding: 0.75rem 1.1rem;
		border-radius: 12px;
		background-color: #3a1f2a;
		color: #ffd6d6;
		border: 1px solid var(--bad);
		box-shadow: 0 10px 30px rgb(0 0 0 / 0.4);
		z-index: 10;
	}

	@keyframes land {
		from {
			transform: translateY(-24px) scale(1.08);
			opacity: 0;
		}
	}

	@media (max-width: 820px) {
		.layout {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 420px) {
		.pcard,
		.empty-slot {
			width: 4.5rem;
			height: 6.3rem;
		}

		.pcard {
			font-size: 1.6rem;
		}

		.empty-slot {
			font-size: 0.75rem;
		}

		.hand {
			gap: var(--space-2);
			min-height: 6.3rem;
		}

		.pile-top {
			min-height: 6.5rem;
		}

		.stat {
			min-width: 0;
			flex: 1;
			padding: var(--space-2) 0.7rem;
		}

		.actions .button {
			width: 100%;
		}
	}
</style>
