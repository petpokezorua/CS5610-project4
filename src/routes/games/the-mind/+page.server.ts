import { error, fail, redirect } from '@sveltejs/kit';
import { MIND_SLUG, type CreateRoomResponse, type MindGameRecord } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.token) return { history: null, mine: false };
	const mine = url.searchParams.get('mine') === 'true';
	const result = await api<MindGameRecord[]>(`/api/mind/games${mine ? '?mine=true' : ''}`, { token: locals.token });
	if (!result.ok) error(result.status, result.error);
	return { history: result.data, mine };
};

export const actions: Actions = {
	create: async ({ locals }) => {
		if (!locals.token) redirect(303, `/login?next=/games/${MIND_SLUG}`);
		const result = await api<CreateRoomResponse>('/api/mind/rooms', { method: 'POST', token: locals.token });
		if (!result.ok) return fail(result.status, { error: result.error, code: '' });
		redirect(303, result.data.url);
	},

	join: async ({ request, locals }) => {
		const code = String((await request.formData()).get('code') ?? '').trim().toLowerCase();
		if (!/^[a-z0-9]{1,32}$/.test(code)) return fail(400, { error: 'Enter the room code you were given', code });
		if (!locals.token) redirect(303, `/login?next=/games/${MIND_SLUG}/${code}`);
		redirect(303, `/games/${MIND_SLUG}/${code}`);
	}
};
