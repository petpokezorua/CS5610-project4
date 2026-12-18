import { redirect } from '@sveltejs/kit';
import { api } from '$lib/server/api';
import { clearSession } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = () => redirect(303, '/');

export const actions: Actions = {
	default: async ({ locals, cookies }) => {
		if (locals.token) await api('/api/auth/logout', { method: 'POST', token: locals.token }); // invalidates the session in the API
		clearSession(cookies);
		redirect(303, '/');
	}
};
