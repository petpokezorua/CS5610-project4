import { redirect } from '@sveltejs/kit';

// Project 1 published the crossword at /game; keep old links working.
export const load = () => redirect(308, '/crossword');
