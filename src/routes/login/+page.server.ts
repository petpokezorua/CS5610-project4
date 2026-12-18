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
		if (!email || !password) return fail(400, { email, error: 'Enter your email and password' });

		const result = await api<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } });
		if (!result.ok) return fail(result.status, { email, error: result.error });

		setSession(cookies, result.data.token);
		redirect(303, safeNext(url.searchParams.get('next')));
	}
};
