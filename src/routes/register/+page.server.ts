import { fail, redirect } from '@sveltejs/kit';
import type { AuthResponse } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import { safeNext, setSession } from '$lib/server/session';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) redirect(303, safeNext(url.searchParams.get('next')));
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const name = String(form.get('name') ?? '').trim();
		if (password.length < 8) return fail(400, { email, error: 'Password must be at least 8 characters' });

		// The API validates again: it is the authority, this is just a faster message
		const result = await api<AuthResponse>('/api/auth/signup', { method: 'POST', body: { email, password, name } });
		if (!result.ok) return fail(result.status, { email, error: result.error });

		setSession(cookies, result.data.token);
		redirect(303, safeNext(url.searchParams.get('next')));
	}
};
