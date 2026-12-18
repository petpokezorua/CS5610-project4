<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} · Hoang Ho</title></svelte:head>

<section class="error-page" aria-labelledby="error-title">
	<p class="code">{page.status}</p>
	<h1 id="error-title">{page.error?.message ?? 'Something went wrong'}</h1>
	<p class="lede">{page.status === 404 ? 'That page isn’t in the arcade.' : 'Please try again in a moment.'}</p>
	<a class="button" href="/">Back to the arcade</a>
</section>

<style>
	.error-page {
		text-align: center;
		padding-top: var(--space-12);
	}

	.lede {
		margin-inline: auto;
	}

	.code {
		margin: 0;
		font-size: 4rem;
		font-weight: 700;
		color: var(--accent);
	}
</style>
