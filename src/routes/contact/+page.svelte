<script lang="ts">
	import ContactCard from '$lib/components/ContactCard.svelte';

	const CONTACTS = [
		{ label: 'Email', icon: 'email', href: 'mailto:pet.ho010102@gmail.com', text: 'pet.ho010102@gmail.com' },
		{ label: 'GitHub', icon: 'github', href: 'https://github.com/petpokezorua', text: 'github.com/petpokezorua' },
		{ label: 'LinkedIn', icon: 'linkedin', href: 'https://www.linkedin.com/in/huuhoang-ho', text: 'linkedin.com/in/huuhoang-ho' }
	] as const;
</script>

<svelte:head>
	<title>Contact · Hoang Ho</title>
	<meta name="description" content="How to reach Hoang Ho: email, GitHub and LinkedIn." />
</svelte:head>

<section aria-labelledby="contact-title">
	<p class="eyebrow">Contact</p>
	<h1 id="contact-title">Let's connect!</h1>
	<p class="lede">
		I'm very much hoping to improve myself further as a web developer. I'm happy to hear about internships and
		opportunities.
	</p>
	<ul class="contacts">
		{#each CONTACTS as c (c.label)}
			<ContactCard label={c.label} icon={c.icon} href={c.href} text={c.text} />
		{/each}
	</ul>
</section>

<section class="card where" aria-labelledby="where-title">
	<h2 id="where-title">Location</h2>
	<p class="place">
		<svg class="pin" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
			<path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" />
			<circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="2" />
		</svg>
		<span>Seattle, Washington</span>
	</p>
	<p class="note">Open to remote and in-person opportunities, internship preferred.</p>
</section>

<style>
	.contacts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: var(--space-4);
		margin: var(--space-8) 0;
		padding: 0;
		list-style: none;
	}

	.where {
		max-width: var(--measure);
	}

	.where h2 {
		margin-bottom: var(--space-3);
		font-size: var(--text-lg);
		color: var(--gray-300);
	}

	/* Pin icon + city, styled like the contact icons above */
	.place {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		margin: 0 0 var(--space-3);
		font-size: var(--text-xl);
		font-weight: 700;
		color: var(--gray-50);
	}

	.pin {
		flex: none;
		width: 40px;
		height: 40px;
		padding: var(--space-2);
		border-radius: 10px;
		background-color: var(--gray-700);
		color: var(--accent);
	}

	.note {
		margin: 0;
		color: var(--gray-300);
	}
</style>
