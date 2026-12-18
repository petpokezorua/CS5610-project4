<script lang="ts">
	interface Props {
		label: string;
		href: string;
		text: string;
		icon: 'email' | 'github' | 'linkedin';
	}

	let { label, href, text, icon }: Props = $props();
</script>

<li class="card contact">
	<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
		{#if icon === 'email'}
			<path d="M3 5h18v14H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
			<path d="m3 6 9 7 9-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
		{:else if icon === 'github'}
			<path
				d="M9 19c-4 1.3-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		{:else}
			<rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2" />
			<path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
		{/if}
	</svg>
	<div>
		<h2>{label}</h2>
		<p><a {href}>{text}</a></p>
	</div>
</li>

<style>
	.contact {
		display: flex;
		align-items: flex-start;
		gap: var(--space-4);
		max-width: none;
		transition: border-color 0.2s ease, transform 0.2s ease;
	}

	.contact:hover,
	.contact:focus-within {
		border-color: var(--accent);
		transform: translateY(-2px);
	}

	.icon {
		flex: none;
		width: 40px;
		height: 40px;
		padding: var(--space-2);
		border-radius: 10px;
		background-color: var(--gray-700);
		color: var(--accent);
	}

	h2 {
		margin: 0 0 var(--space-1);
		font-size: var(--text-lg);
	}

	p {
		margin: 0;
		overflow-wrap: anywhere;
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
	}
</style>
