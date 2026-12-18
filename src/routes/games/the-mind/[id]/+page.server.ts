import { error, redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/public';
import type { RoomInfo } from '@peterho0101/arcade-core';
import { api } from '$lib/server/api';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	if (!locals.token || !locals.user) redirect(303, `/login?next=${encodeURIComponent(url.pathname)}`);

	// 404 for an unknown room, 409 when the game started without you
	const room = await api<RoomInfo>(`/api/mind/rooms/${encodeURIComponent(params.id)}`, { token: locals.token });
	if (!room.ok) error(room.status, room.error);

	return {
		room: room.data,
		me: locals.user,
		wsUrl: env.PUBLIC_WS_URL || 'ws://localhost:4000/ws'
	};
};
