// Shared 2048 state (a .svelte.ts module, so the board, score panel and page can all read it).
// The rules come from @peterho0101/arcade-core; this file only tracks tiles for display and the score.
import { emptyBoard, hasMoves, hasWon, moveDetailed, newBoard, spawn, type Board, type Direction } from '@peterho0101/arcade-core';

export interface Tile {
	id: number; // stable identity, so the keyed each block keeps each tile's element instead of redrawing them all
	value: number;
	row: number;
	col: number;
}

class Game2048 {
	board = $state<Board>(emptyBoard());
	tiles = $state<Tile[]>([]);
	score = $state(0);
	best = $state(0); // highest score across games played since the page was opened
	lastGain = $state(0);
	keepPlaying = $state(false);
	ready = $state(false);

	// Everything below is calculated from the state above, never synced by hand
	won = $derived(hasWon(this.board));
	over = $derived(this.ready && !hasMoves(this.board));
	showWin = $derived(this.won && !this.keepPlaying && !this.over);
	announcement = $derived(
		this.over
			? `Game over. Final score ${this.score}.`
			: this.showWin
				? `You reached 2048 with ${this.score} points! Keep playing or start a new game.`
				: this.lastGain > 0
					? `Plus ${this.lastGain}. Score ${this.score}.`
					: `Score ${this.score}.`
	);

	#nextId = 1;

	#tilesFrom(board: Board): Tile[] {
		return board.flatMap((row, r) => row.flatMap((value, c) => (value ? [{ id: this.#nextId++, value, row: r, col: c }] : [])));
	}

	/** Start the first game. Call once from onMount, so the random board is made in the browser. */
	init(): void {
		if (!this.ready) this.newGame();
	}

	newGame(): void {
		this.board = newBoard();
		this.tiles = this.#tilesFrom(this.board);
		this.score = 0;
		this.lastGain = 0;
		this.keepPlaying = false;
		this.ready = true;
	}

	continueAfterWin(): void {
		this.keepPlaying = true;
	}

	/** Returns false when the move changes nothing (and then no tile spawns). */
	move(direction: Direction): boolean {
		if (!this.ready || this.over || this.showWin) return false;
		const result = moveDetailed(this.board, direction);
		if (!result.changed) return false;

		// Follow every tile to where the package says it went. A tile absorbed by a merge is dropped;
		// the tile it merged into keeps its id and takes the doubled value.
		const byPosition = new Map(this.tiles.map((t) => [`${t.row},${t.col}`, t]));
		const moved: Tile[] = [];
		for (const m of result.moves) {
			const tile = byPosition.get(`${m.from.row},${m.from.col}`);
			if (!tile || m.merged) continue;
			moved.push({ ...tile, row: m.to.row, col: m.to.col, value: result.board[m.to.row]![m.to.col]! });
		}

		const afterSpawn = spawn(result.board);
		afterSpawn.forEach((row, r) =>
			row.forEach((value, c) => {
				if (value && !result.board[r]![c]) moved.push({ id: this.#nextId++, value, row: r, col: c });
			})
		);

		this.tiles = moved;
		this.board = afterSpawn;
		this.lastGain = result.points;
		this.score += result.points;
		if (this.score > this.best) this.best = this.score;
		return true;
	}
}

/** One game for the whole app. It is only changed in the browser (init/move run after mount). */
export const game2048 = new Game2048();
