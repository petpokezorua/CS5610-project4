<script lang="ts">
	import { page } from '$app/state';
	import AuthForm from '$lib/components/AuthForm.svelte';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head><title>Register · Hoang Ho</title></svelte:head>

<AuthForm mode="register" email={form?.email ?? ''} error={form?.error ?? null} next={page.url.searchParams.get('next')} />
