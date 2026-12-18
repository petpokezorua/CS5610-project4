<script lang="ts">
	interface Entry {
		title: string;
		meta: string;
		body?: string;
		bullets?: string[];
		href?: string;
	}

	const SKILLS = ['HTML & CSS', 'TypeScript', 'Node.js', 'SvelteKit', 'WebSockets', 'SQL', 'Git'];

	const EDUCATION: Entry[] = [
		{
			title: 'Northeastern University',
			meta: 'Khoury College of Computer Sciences',
			body: 'Master of Science in Computer Science.'
		},
		{
			title: 'Oregon State University',
			meta: 'Bachelor of Science in Computer Science',
			body: 'Undergraduate degree in computer science.'
		}
	];

	const EXPERIENCE: Entry[] = [
		{
			title: 'Junior Full-Stack Software Developer',
			meta: 'Antra, Inc. · Sep 2025 – Apr 2026',
			bullets: [
				'Built and maintained full-stack features for an internal enterprise platform supporting 2,000 researchers, working in a 5-engineer team across legacy and modern systems in a client-facing environment',
				'Implemented backend services with ASP.NET Core Web API, C#, Entity Framework Core and SQL Server for workflow handling and data synchronization across integrated systems',
				'Enhanced AngularJS and Angular 15 applications by improving UI components, usability and compatibility with evolving backend services'
			]
		}
	];

	const PROJECTS: Entry[] = [
		{
			title: 'Research Application Project',
			meta: 'Sep 2025 – Apr 2026',
			body: 'ASP.NET Core Web API, Angular 15, EF Core, SQL Server, Azure Service Bus',
			bullets: [
				'Designed an event-driven architecture with Azure Service Bus (Pub/Sub) so legacy and modern applications could communicate asynchronously',
				'Developed backend APIs and message-processing services for workflow handling, system integration and cross-application data synchronization',
				'Generated mock data and validated integrated system behavior with EF Core and SQL Server'
			]
		},
		{
			title: 'Personalized AI Tutor',
			meta: 'Sep 2023 – Jun 2024',
			body: 'Python, Flask, Docker, Qdrant, React, AWS, Qualtrics',
			bullets: [
				'Integrated GPT-4-powered tutoring with a Qdrant retrieval system to make learning responses more personal',
				'Containerized the Flask app with Docker, deployed it on AWS, and connected it to a Qualtrics survey workflow through React',
				'Built a JavaScript validation schema in Qualtrics for word counts, and ran the work with a GitHub Projects Kanban board and Agile process'
			]
		},
		{
			title: 'Mini Crossword',
			meta: 'Started as HTML & CSS only',
			body: 'A playable 5×5 crossword that began with no JavaScript at all (a CSS Grid of labelled inputs and a CSS-only answer checker) and was later ported into Svelte components.',
			href: '/crossword'
		}
	];

	const GROUPS = [
		{ id: 'education', title: 'Education', entries: EDUCATION },
		{ id: 'experience', title: 'Experience', entries: EXPERIENCE },
		{ id: 'projects', title: 'Projects', entries: PROJECTS }
	];
</script>

<svelte:head>
	<title>About · Hoang Ho</title>
	<meta name="description" content="Hoang Ho's education, experience, projects and skills." />
</svelte:head>

<section class="intro" aria-labelledby="about-title">
	<img class="photo" src="/images/hoang-ho.jpg" width="200" height="200" alt="Hoang Ho smiling and giving a thumbs-up while holding a plush toy" />
	<div>
		<p class="eyebrow">About me</p>
		<h1 id="about-title">Hoang Ho</h1>
		<p class="lede">
			Computer Science Student at Northeastern University who has a passion for Web Development with around 1.5 years of
			experience being a Full-stack Developer.
		</p>
		<ul class="tag-list" aria-label="Skills">
			{#each SKILLS as skill (skill)}<li>{skill}</li>{/each}
		</ul>
	</div>
</section>

{#each GROUPS as group (group.id)}
	<section class="timeline" aria-labelledby="{group.id}-title">
		<h2 id="{group.id}-title">{group.title}</h2>
		{#each group.entries as entry (entry.title)}
			<article class="card entry">
				<header>
					<h3>{entry.title}</h3>
					<p class="meta">{entry.meta}</p>
				</header>
				{#if entry.body}<p>{entry.body}</p>{/if}
				{#if entry.bullets}
					<ul>
						{#each entry.bullets as bullet (bullet)}<li>{bullet}</li>{/each}
					</ul>
				{/if}
				{#if entry.href}<p><a href={entry.href}>Try it</a></p>{/if}
			</article>
		{/each}
	</section>
{/each}

<style>
	.intro {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: var(--space-8);
		margin-bottom: var(--space-12);
	}

	.photo {
		width: 180px;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: 40px;
		box-shadow:
			0 0 0 4px var(--gray-800),
			0 0 0 6px var(--accent);
	}

	.tag-list {
		margin-top: var(--space-4);
	}

	.timeline {
		margin-bottom: var(--space-12);
	}

	.entry + .entry {
		margin-top: var(--space-4);
	}

	.entry {
		border-left: 4px solid var(--accent);
		transition: transform 0.2s ease;
	}

	.entry:hover {
		transform: translateX(4px);
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--space-2);
		margin-bottom: var(--space-3);
	}

	h3 {
		margin: 0;
	}

	.meta {
		margin: 0;
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.entry ul {
		margin: 0 0 var(--space-4);
		padding-left: var(--space-6);
		color: var(--gray-300);
	}

	/* "Try it" links: at least a 44×44px tap target */
	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: var(--tap);
		min-width: var(--tap);
	}

	@media (max-width: 640px) {
		.intro {
			grid-template-columns: 1fr;
			gap: var(--space-4);
		}

		.photo {
			width: 120px;
			border-radius: 28px;
		}
	}
</style>
