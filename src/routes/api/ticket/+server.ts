import { error, json } from '@sveltejs/kit';
import type { TicketResponse } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import type { RequestHandler } from './$types';

// The browser asks here for a socket ticket. This server gets one from the API with the user's
// session and passes it back; the browser sends it as its first WebSocket message.
export const POST: RequestHandler = async ({ locals }) => {
	if (!locals.token) error(401, 'Log in first');
	const result = await api<TicketResponse>('/api/tickets', { method: 'POST', token: locals.token });
	if (!result.ok) error(result.status, result.error);
	return json(result.data satisfies TicketResponse, { headers: { 'Cache-Control': 'no-store' } });
};
