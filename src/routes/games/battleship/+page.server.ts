import { error, fail, redirect } from '@sveltejs/kit';
import type { GameList, GameView } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.token) return { games: null }; // logged out: the page shows how to log in
	const result = await api<GameList>('/api/games', { token: locals.token });
	if (!result.ok) error(result.status, result.error);
	return { games: result.data };
};

export const actions: Actions = {
	create: async ({ locals }) => {
		if (!locals.token) redirect(303, '/login?next=/games/battleship');
		const result = await api<GameView>('/api/games', { method: 'POST', token: locals.token });
		if (!result.ok) return fail(result.status, { error: result.error });
		redirect(303, `/games/battleship/${result.data.id}`);
	},

	join: async ({ locals, request }) => {
		if (!locals.token) redirect(303, '/login?next=/games/battleship');
		const id = String((await request.formData()).get('id') ?? '');
		const result = await api<GameView>(`/api/games/${encodeURIComponent(id)}/players`, { method: 'POST', token: locals.token });
		if (!result.ok) return fail(result.status, { error: result.error });
		redirect(303, `/games/battleship/${id}`);
	}
};
