import type { Handle } from '@sveltejs/kit';
import type { User } from '@peterho0101/arcade-core';
import { api, SESSION_COOKIE } from '$lib/server/api';
import { clearSession } from '$lib/server/session';

// Who is logged in? Ask the API with the session cookie, once per request.
export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE) ?? null;
	event.locals.user = null;
	event.locals.token = null;

	if (token) {
		const me = await api<User>('/api/auth/me', { token });
		if (me.ok) {
			event.locals.user = me.data;
			event.locals.token = token;
		} else if (me.status === 401) {
			clearSession(event.cookies); // expired, or logged out elsewhere
		}
	}
	return resolve(event);
};
