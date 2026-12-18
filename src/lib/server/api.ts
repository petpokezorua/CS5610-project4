// The SvelteKit server's client for hoangho-arcade-api. Browsers never call the API directly:
// every request goes through load functions, form actions or +server endpoints that use this.
import { env } from '$env/dynamic/private';
import type { ApiError } from '@peterho0101/arcade-core';

export const SESSION_COOKIE = 'session';

const apiUrl = () => (env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '');

export type ApiResult<T> = { ok: true; status: number; data: T } | { ok: false; status: number; error: string };

export async function api<T>(
	path: string,
	init: { method?: 'GET' | 'POST'; token?: string | null; body?: unknown } = {}
): Promise<ApiResult<T>> {
	let res: Response;
	try {
		res = await fetch(apiUrl() + path, {
			method: init.method ?? 'GET',
			headers: {
				'Content-Type': 'application/json',
				...(init.token ? { Authorization: `Bearer ${init.token}` } : {})
			},
			body: init.body === undefined ? undefined : JSON.stringify(init.body)
		});
	} catch {
		return { ok: false, status: 503, error: 'The game server is waking up. Try again in a few seconds.' };
	}
	const text = await res.text();
	let body: unknown = null;
	try {
		body = text ? JSON.parse(text) : null;
	} catch {
		/* not JSON */
	}
	if (!res.ok) {
		const error = (body as Partial<ApiError> | null)?.error;
		return { ok: false, status: res.status, error: typeof error === 'string' ? error : `API error ${res.status}` };
	}
	return { ok: true, status: res.status, data: body as T };
}
