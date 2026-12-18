import type { Cookies } from '@sveltejs/kit';
import { SESSION_COOKIE } from './api';

/** httpOnly: page scripts can't read it. `secure` is automatic except on http://localhost. */
export function setSession(cookies: Cookies, token: string): void {
	cookies.set(SESSION_COOKIE, token, { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
}

export function clearSession(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

/** Only allow redirects back into this site after login. */
export function safeNext(next: string | null): string {
	return next && next.startsWith('/') && !next.startsWith('//') ? next : '/games/battleship';
}
