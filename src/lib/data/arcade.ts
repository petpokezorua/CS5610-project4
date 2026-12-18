// The arcade "frame": every game and page in one place. The navbar and the home page are
// built from this list, so adding a game in a later project is one entry here.

export type GameStatus = 'live' | 'soon';

export interface ArcadeGame {
	slug: string;
	title: string;
	href: string;
	blurb: string;
	status: GameStatus;
	project: number; // which course project adds it
}

export const GAMES: ArcadeGame[] = [
	{
		slug: 'crossword',
		title: 'Mini Crossword',
		href: '/crossword',
		blurb: 'A 5×5 puzzle you can type straight into. Check your letters or reveal the answers.',
		status: 'live',
		project: 1
	},
	{
		slug: '2048',
		title: '2048',
		href: '/2048',
		blurb: 'Slide the tiles, merge equal numbers, and try to reach 2048.',
		status: 'live',
		project: 2
	},
	{
		slug: 'battleship',
		title: 'Battleship',
		href: '/games/battleship',
		blurb: 'Two players, two hidden fleets. Take turns firing until one fleet is sunk.',
		status: 'live',
		project: 3
	},
	{
		slug: 'the-mind',
		title: 'The Mind',
		href: '/games/the-mind',
		blurb: 'A real-time co-op card game: play 1 to 100 in order with no turns and no talking.',
		status: 'live',
		project: 4
	}
];

export interface NavLink {
	href: string;
	label: string;
}

export const NAV_LINKS: NavLink[] = [
	{ href: '/', label: 'Home' },
	...GAMES.filter((g) => g.status === 'live').map((g) => ({ href: g.href, label: g.slug === 'crossword' ? 'Crossword' : g.title })),
	{ href: '/about', label: 'About' },
	{ href: '/contact', label: 'Contact' }
];
