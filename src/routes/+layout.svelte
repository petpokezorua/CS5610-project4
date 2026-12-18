<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { navigating, page } from '$app/state';
	import SiteHeader from '$lib/components/layout/SiteHeader.svelte';
	import SiteFooter from '$lib/components/layout/SiteFooter.svelte';
	import { NAV_LINKS } from '$lib/data/arcade';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	// Render puts free services to sleep: nudge the API awake once when someone opens the site
	onMount(() => {
		void fetch('/api/wake').catch(() => {});
	});
</script>

<SiteHeader links={NAV_LINKS} currentPath={page.url.pathname} user={data.user} />

{#if navigating.to}
	<div class="loading-bar" role="progressbar" aria-label="Loading page"></div>
{/if}

<main id="main" aria-busy={navigating.to ? 'true' : undefined}>
	{@render children()}
</main>

<SiteFooter />

<style>
	/* Loading state for every page request (visible when the network is slow) */
	.loading-bar {
		position: fixed;
		top: 0;
		left: 0;
		height: 4px;
		width: 100%;
		z-index: 30;
		background: linear-gradient(90deg, transparent, var(--accent), transparent);
		background-size: 50% 100%;
		background-repeat: no-repeat;
		animation: slide 1s linear infinite;
	}

	@keyframes slide {
		from {
			background-position: -50% 0;
		}
		to {
			background-position: 150% 0;
		}
	}
</style>
