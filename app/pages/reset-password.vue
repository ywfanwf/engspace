<script setup lang="ts">
useHead({
  title: 'Reset password — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Choose a new password for your GoGoSpace account.',
    },
  ],
})

const route = useRoute()
const { resetPassword, pending } = useAuth()

const tokenHash = computed(() => {
  const value = route.query.token_hash
  return typeof value === 'string' ? value : ''
})

const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')

async function onSubmit() {
  errorMessage.value = ''

  if (!tokenHash.value) {
    errorMessage.value = 'This reset link is missing or invalid'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  try {
    await resetPassword(tokenHash.value, password.value)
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
      'Could not update password'
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-14 sm:pb-20">
      <div class="mx-auto w-full max-w-md text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Account</p>
        <h1 class="mt-3 font-display text-[clamp(2.1rem,5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
          Reset password
        </h1>
        <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Choose a new password for your GoGoSpace account.
        </p>

        <form
          v-if="tokenHash"
          class="mt-8 space-y-5 text-left"
          @submit.prevent="onSubmit"
        >
          <label class="block">
            <span class="text-sm font-semibold text-[var(--ink)]">New password</span>
            <input
              v-model="password"
              type="password"
              name="password"
              autocomplete="new-password"
              required
              minlength="8"
              placeholder="••••••••"
              class="auth-field mt-2"
            >
          </label>

          <label class="block">
            <span class="text-sm font-semibold text-[var(--ink)]">Confirm password</span>
            <input
              v-model="confirmPassword"
              type="password"
              name="confirmPassword"
              autocomplete="new-password"
              required
              minlength="8"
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
            {{ pending ? 'Saving…' : 'Update password' }}
          </button>
        </form>

        <div v-else class="mt-8 space-y-5">
          <p class="text-sm font-medium text-red-600" role="alert">
            This reset link is missing or invalid.
          </p>
          <NuxtLink to="/forgot-password" class="btn btn-primary w-full !py-3.5 text-base">
            Request a new link
          </NuxtLink>
        </div>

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
