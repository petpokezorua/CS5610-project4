import { error, fail, redirect } from '@sveltejs/kit';
import type { GameView } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const result = await api<GameView>(`/api/games/${encodeURIComponent(params.id)}`, { token: locals.token });
	if (!result.ok) {
		// Logged-out visitors can only see finished games: send them to log in for the rest
		if (result.status === 401 && !locals.user) redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);
		error(result.status, result.error);
	}
	return { game: result.data };
};

export const actions: Actions = {
	shoot: async ({ params, locals, request }) => {
		if (!locals.token) redirect(303, '/login');
		const form = await request.formData();
		const x = Number(form.get('x'));
		const y = Number(form.get('y'));
		const result = await api<GameView>(`/api/games/${encodeURIComponent(params.id)}/shots`, {
			method: 'POST',
			token: locals.token,
			body: { x, y }
		});
		if (!result.ok) return fail(result.status, { error: result.error });
		return { fired: true };
	},

	join: async ({ params, locals }) => {
		if (!locals.token) redirect(303, `/login?next=/games/battleship/${params.id}`);
		const result = await api<GameView>(`/api/games/${encodeURIComponent(params.id)}/players`, { method: 'POST', token: locals.token });
		if (!result.ok) return fail(result.status, { error: result.error });
		return { joined: true };
	}
};
