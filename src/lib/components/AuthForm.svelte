<script lang="ts">
	import { enhance } from '$app/forms';

	interface Props {
		mode: 'login' | 'register';
		email: string;
		error: string | null;
		next: string | null;
	}

	let { mode, email, error, next }: Props = $props();
	let submitting = $state(false);

	const isRegister = $derived(mode === 'register');
	const otherHref = $derived(`${isRegister ? '/login' : '/register'}${next ? `?next=${encodeURIComponent(next)}` : ''}`);
</script>

<section class="auth card" aria-labelledby="auth-title">
	<h1 id="auth-title">{isRegister ? 'Create an account' : 'Log in'}</h1>
	<form
		method="POST"
		use:enhance={() => {
			submitting = true;
			return async ({ update }) => {
				await update();
				submitting = false;
			};
		}}
	>
		<label for="email">Email</label>
		<input id="email" name="email" type="email" autocomplete="email" required value={email} />

		{#if isRegister}
			<label for="name">Display name <span class="optional">(optional)</span></label>
			<input id="name" name="name" autocomplete="nickname" maxlength="30" aria-describedby="name-hint" />
			<p id="name-hint" class="hint">Shown to other players. Defaults to the start of your email.</p>
		{/if}

		<label for="password">Password</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete={isRegister ? 'new-password' : 'current-password'}
			required
			minlength={isRegister ? 8 : undefined}
			aria-describedby={isRegister ? 'password-hint' : undefined}
		/>
		{#if isRegister}<p id="password-hint" class="hint">At least 8 characters.</p>{/if}

		{#if error}<p class="error" role="alert">{error}</p>{/if}
		<button class="button" type="submit" disabled={submitting}>
			{submitting ? (isRegister ? 'Creating account…' : 'Logging in…') : isRegister ? 'Create account' : 'Log in'}
		</button>
	</form>
	<p class="switch">
		{isRegister ? 'Already have an account?' : 'New here?'}
		<a href={otherHref}>{isRegister ? 'Log in' : 'Create an account'}</a>
	</p>
</section>

<style>
	.auth {
		max-width: 420px;
		margin: var(--space-8) auto 0;
	}

	h1 {
		font-size: var(--text-2xl);
	}

	form {
		display: flex;
		flex-direction: column;
	}

	label {
		font-weight: 600;
		margin: var(--space-3) 0 var(--space-2);
	}

	.optional {
		color: var(--gray-300);
		font-weight: 400;
	}

	input {
		min-height: var(--tap);
		padding: 0 var(--space-3);
		border: 1px solid var(--gray-600);
		border-radius: 10px;
		background-color: var(--gray-900);
		color: var(--gray-50);
		font: inherit;
	}

	input:focus-visible {
		border-color: var(--accent);
	}

	.hint {
		margin: var(--space-1) 0 0;
		color: var(--gray-300);
		font-size: var(--text-sm);
	}

	.error {
		margin: var(--space-4) 0 0;
		color: var(--bad);
		font-weight: 600;
	}

	.button {
		margin-top: var(--space-6);
	}

	.switch {
		margin: var(--space-4) 0 0;
		color: var(--gray-300);
	}
</style>
