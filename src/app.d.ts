import type { User } from '@peterho0101/arcade-core';

declare global {
	namespace App {
		interface Locals {
			user: User | null;
			token: string | null; // the API session token, kept in an httpOnly cookie
		}
		interface Error {
			message: string;
		}
	}
}

export {};
