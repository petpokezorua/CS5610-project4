// Tile colours for 2048: one hue (the arcade's amber accent), varied by lightness.
// Light tiles use dark ink and dark tiles use light ink; every pair is checked for at least 4.5:1.

export interface TileColour {
	bg: string;
	fg: string;
}

const DARK_INK = '#1a1300';
const LIGHT_INK = '#fff8ec';

export const TILE_COLOURS: Record<number, TileColour> = {
	2: { bg: '#fbf1e1', fg: DARK_INK },
	4: { bg: '#f8e2bd', fg: DARK_INK },
	8: { bg: '#f6cd8c', fg: DARK_INK },
	16: { bg: '#f5b85f', fg: DARK_INK },
	32: { bg: '#f2a23a', fg: DARK_INK },
	64: { bg: '#e98a18', fg: DARK_INK },
	128: { bg: '#8a4a07', fg: LIGHT_INK },
	256: { bg: '#743d05', fg: LIGHT_INK },
	512: { bg: '#5e3104', fg: LIGHT_INK },
	1024: { bg: '#4a2603', fg: LIGHT_INK },
	2048: { bg: '#371c02', fg: '#ffcf7a' }
};

/** 4096 and beyond share one "beyond 2048" style */
export const SUPER_TILE: TileColour = { bg: '#14121f', fg: '#ffb547' };

export function tileColour(value: number): TileColour {
	return TILE_COLOURS[value] ?? SUPER_TILE;
}
