<script lang="ts">
	import type { User } from '@peterho0101/arcade-core';
	import type { NavLink } from '$lib/data/arcade';

	interface Props {
		links: NavLink[];
		currentPath: string;
		user: User | null;
	}

	let { links, currentPath, user }: Props = $props();

	// "/games/battleship/abc" still highlights "Battleship"; "/" only matches exactly
	const isCurrent = (href: string) => (href === '/' ? currentPath === '/' : currentPath === href || currentPath.startsWith(`${href}/`));
</script>

<a class="skip-link" href="#main">Skip to content</a>

<header class="site-header">
	<div class="top">
		<a class="brand" href="/" aria-label="Hoang Ho · Arcade, home">
			<img src="/images/logo.svg" alt="" width="32" height="32" />
			<span>Hoang Ho · Arcade</span>
		</a>
		<div class="account">
			{#if user}
				<span class="who"><span class="visually-hidden">Signed in as </span><strong>{user.name}</strong></span>
				<form method="POST" action="/logout">
					<button class="link" type="submit">Log out</button>
				</form>
			{:else}
				<a href="/login" class:current={isCurrent('/login')} aria-current={isCurrent('/login') ? 'page' : undefined}>Log in</a>
				<a class="register" href="/register" aria-current={isCurrent('/register') ? 'page' : undefined}>Register</a>
			{/if}
		</div>
	</div>
	<nav aria-label="Main">
		<ul>
			{#each links as link (link.href)}
				<li>
					<a href={link.href} class:current={isCurrent(link.href)} aria-current={isCurrent(link.href) ? 'page' : undefined}>
						{link.label}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</header>

<style>
	/* sticky (not fixed): it stays in the flow, so it never covers content until you scroll */
	.site-header {
		position: sticky;
		top: 0;
		z-index: 10;
		background-color: rgb(20 18 31 / 0.92);
		backdrop-filter: blur(8px);
		border-bottom: 1px solid var(--gray-600);
	}

	.top,
	nav {
		max-width: var(--page-width);
		margin: 0 auto;
		padding: 0 var(--space-4);
	}

	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		padding-top: var(--space-1);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: var(--tap);
		color: var(--gray-50);
		font-size: var(--text-lg);
		font-weight: 700;
		text-decoration: none;
		white-space: nowrap;
	}

	.account {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--text-sm);
	}

	.account form {
		margin: 0;
	}

	.who {
		color: var(--gray-50);
		max-width: 12rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.account a,
	.link {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-3);
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--gray-300);
		font: inherit;
		font-weight: 600;
		text-decoration: none;
		cursor: pointer;
	}

	.account a:hover,
	.link:hover {
		color: var(--gray-50);
		background-color: var(--gray-700);
	}

	.account .register {
		background-color: var(--accent);
		color: var(--accent-ink);
	}

	.account .register:hover {
		background-color: var(--accent-hover);
		color: var(--accent-ink);
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	nav a {
		position: relative;
		display: flex;
		align-items: center;
		min-height: var(--tap);
		padding: 0 var(--space-3);
		color: var(--gray-300);
		font-weight: 600;
		text-decoration: none;
		border-radius: 8px;
		transition: color 0.2s ease, background-color 0.2s ease;
	}

	nav a:hover {
		color: var(--gray-50);
		background-color: var(--gray-700);
	}

	nav a.current,
	.account a.current {
		color: var(--gray-50);
	}

	nav a.current::after {
		content: '';
		position: absolute;
		left: var(--space-3);
		right: var(--space-3);
		bottom: 6px;
		height: 3px;
		border-radius: 2px;
		background-color: var(--accent);
	}

	.skip-link {
		position: absolute;
		left: var(--space-4);
		top: -100px;
		padding: var(--space-2) var(--space-4);
		background-color: var(--accent);
		color: var(--accent-ink);
		font-weight: 700;
		border-radius: 8px;
		z-index: 20;
	}

	.skip-link:focus-visible {
		top: var(--space-2);
	}

	@media (max-width: 640px) {
		.top,
		nav {
			padding: 0 var(--space-2);
		}

		.brand {
			font-size: var(--text-md);
		}

		.brand span {
			display: none; /* the logo alone links home on small screens; the full name is in the footer */
		}

		.brand img {
			width: 36px;
			height: 36px;
		}

		ul {
			justify-content: center;
		}

		nav a {
			padding: 0 var(--space-2);
			font-size: var(--text-sm);
		}

		.who {
			max-width: 7rem;
		}
	}
</style>
