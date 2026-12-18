<script setup lang="ts">
useHead({
  title: 'Forgot password — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Reset your GoGoSpace account password.',
    },
  ],
})
</script>

<template>
  <main class="auth-page">
    <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-14 sm:pb-20">
      <div class="mx-auto w-full max-w-md text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Account</p>
        <h1 class="mt-3 font-display text-[clamp(2.1rem,5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
          Forgot password
        </h1>
        <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Enter the email for your account and we’ll send a reset link. Layout only for now.
        </p>

        <form class="mt-8 space-y-5 text-left" @submit.prevent>
          <label class="block">
            <span class="text-sm font-semibold text-[var(--ink)]">Email</span>
            <input
              type="email"
              name="email"
              autocomplete="email"
              placeholder="you@example.com"
              class="auth-field mt-2"
              disabled
            >
          </label>

          <button type="submit" class="btn btn-primary w-full !py-3.5 text-base" disabled>
            Send reset link
          </button>
        </form>

        <p class="mt-6 text-center text-[1.05rem] text-[hsl(var(--muted-foreground))]">
          Remembered it?
          <NuxtLink
            to="/login"
            class="font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors"
          >
            Back to login
          </NuxtLink>
        </p>
      </div>
    </section>
  </main>
</template>
