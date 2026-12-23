<script setup lang="ts">
definePageMeta({
  middleware: 'guest',
})

useHead({
  title: 'Login - Gogospace',
  meta: [
    {
      name: 'description',
      content: 'Sign in to your GoGoSpace account.',
    },
  ],
})

const { login, pending } = useAuth()

const email = ref('')
const password = ref('')
const errorMessage = ref('')

async function onSubmit() {
  errorMessage.value = ''
  try {
    await login(email.value.trim(), password.value)
    await navigateTo('/dashboard')
  } catch (error: unknown) {
    const err = error as {
      statusMessage?: string
      data?: { statusMessage?: string; message?: string }
    }
    errorMessage.value =
      err?.data?.statusMessage ||
      err?.data?.message ||
      err?.statusMessage ||
      'Invalid email or password'
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-14 sm:pb-20">
      <div class="mx-auto w-full max-w-md text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Account</p>
        <h1 class="mt-3 font-display text-[clamp(2.1rem,5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
          Log in
        </h1>
        <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Sign in to open your projects and use your design credits.
        </p>

        <form class="mt-8 space-y-5 text-left" @submit.prevent="onSubmit">
          <label class="block">
            <span class="text-sm font-semibold text-[var(--ink)]">Email</span>
            <input
              v-model="email"
              type="email"
              name="email"
              autocomplete="email"
              required
              placeholder="you@example.com"
              class="auth-field mt-2"
            >
          </label>

          <label class="block">
            <div class="flex items-center justify-between gap-3">
              <span class="text-sm font-semibold text-[var(--ink)]">Password</span>
              <NuxtLink
                to="/forgot-password"
                class="text-sm font-medium text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors"
              >
                Forgot password?
              </NuxtLink>
            </div>
            <input
              v-model="password"
              type="password"
              name="password"
              autocomplete="current-password"
              required
              placeholder="••••••••"
              class="auth-field mt-2"
            >
          </label>

          <p
            v-if="errorMessage"
            class="text-sm font-medium text-red-600"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            class="btn btn-primary w-full !py-3.5 text-base"
            :disabled="pending"
          >
            {{ pending ? 'Signing in…' : 'Log in' }}
          </button>
        </form>
      </div>
    </section>
  </main>
</template>
