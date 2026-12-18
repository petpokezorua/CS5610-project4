// The mini crossword from Project 1, as data. "#" is a blocked square.
// Numbers and clue membership are worked out from the grid, not typed by hand.

export type Direction = 'across' | 'down';

export interface Clue {
	number: number;
	direction: Direction;
	text: string;
	answer: string;
	cells: Array<{ row: number; col: number }>;
}

export interface CellInfo {
	row: number;
	col: number;
	blocked: boolean;
	solution: string;
	number: number | null;
	across: number | null; // clue number this cell belongs to
	down: number | null;
}

const SOLUTION = ['CRATE', 'H#L#V', 'ELITE', 'S#K#N', 'SWEPT'];

const CLUE_TEXT: Record<Direction, Record<number, string>> = {
	across: {
		1: 'Wooden box used for shipping fruit',
		4: 'The very best of a group',
		5: 'Cleaned the floor with a broom'
	},
	down: {
		1: 'Game of kings, queens and checkmate',
		2: 'Very similar to one another',
		3: 'A concert or a festival, for example'
	}
};

export interface Puzzle {
	size: number;
	cells: CellInfo[][];
	clues: Clue[];
}

function buildPuzzle(rows: string[]): Puzzle {
	const size = rows.length;
	const open = (r: number, c: number) => r >= 0 && c >= 0 && r < size && c < size && rows[r]![c] !== '#';
	const cells: CellInfo[][] = rows.map((line, r) =>
		[...line].map((ch, c) => ({ row: r, col: c, blocked: ch === '#', solution: ch === '#' ? '' : ch, number: null, across: null, down: null }))
	);
	const clues: Clue[] = [];
	let next = 1;

	for (let r = 0; r < size; r++) {
		for (let c = 0; c < size; c++) {
			if (!open(r, c)) continue;
			const startsAcross = !open(r, c - 1) && open(r, c + 1);
			const startsDown = !open(r - 1, c) && open(r + 1, c);
			if (!startsAcross && !startsDown) continue;
			const number = next++;
			cells[r]![c]!.number = number;
			for (const direction of ['across', 'down'] as const) {
				if (direction === 'across' ? !startsAcross : !startsDown) continue;
				const run: Array<{ row: number; col: number }> = [];
				for (let rr = r, cc = c; open(rr, cc); direction === 'across' ? cc++ : rr++) {
					run.push({ row: rr, col: cc });
					cells[rr]![cc]![direction] = number;
				}
				clues.push({
					number,
					direction,
					text: CLUE_TEXT[direction][number] ?? '',
					answer: run.map((p) => rows[p.row]![p.col]).join(''),
					cells: run
				});
			}
		}
	}
	return { size, cells, clues };
}

export const PUZZLE = buildPuzzle(SOLUTION);

/** Accessible name for one square, e.g. "Row 3, column 1, 4 Across, 1 Down". */
export function cellLabel(cell: CellInfo): string {
	const parts = [`Row ${cell.row + 1}, column ${cell.col + 1}`];
	if (cell.across) parts.push(`${cell.across} Across`);
	if (cell.down) parts.push(`${cell.down} Down`);
	return parts.join(', ');
}
