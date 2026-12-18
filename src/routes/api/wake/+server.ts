import { json } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { RequestHandler } from './$types';

// Called once per page load by the layout: wakes a sleeping API on Render without pinging on a timer.
export const GET: RequestHandler = async () => {
	try {
		const res = await fetch(`${(env.API_URL ?? 'http://localhost:4000').replace(/\/$/, '')}/health`);
		return json({ apiAwake: res.ok });
	} catch {
		return json({ apiAwake: false });
	}
};
