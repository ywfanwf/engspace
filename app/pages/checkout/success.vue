<script setup lang="ts">
type CheckoutState = {
  sessionId: string
  email: string
  packId: string
  packTitle: string
  credits: number
  amountCents: number
  amountLabel: string
  status: 'paid' | 'fulfilled'
  needsLogin: boolean
  needsPassword: boolean
}

useHead({
  title: 'Payment successful - Gogospace',
  meta: [
    {
      name: 'description',
      content: 'Your GoGoSpace payment succeeded. Log in or create an account to use your credits.',
    },
  ],
})

const route = useRoute()
const { login, registerFromCheckout, pending, loggedIn, ready, fetchMe } = useAuth()

const loading = ref(true)
const errorMessage = ref('')
const checkout = ref<CheckoutState | null>(null)
const password = ref('')
const confirmPassword = ref('')

const sessionId = computed(() => String(route.query.session_id || '').trim())
const creditsLabel = computed(() => {
  const credits = checkout.value?.credits ?? 0
  return credits === 1 ? '1 credit' : `${credits} credits`
})

onMounted(async () => {
  if (!ready.value) {
    await fetchMe()
  }

  if (loggedIn.value) {
    await navigateTo('/dashboard')
    return
  }

  if (!sessionId.value) {
    loading.value = false
    errorMessage.value = 'Missing checkout session. Return to checkout and try again.'
    return
  }

  try {
    checkout.value = await $fetch<CheckoutState>('/api/checkout/session', {
      query: { session_id: sessionId.value },
    })
  } catch (error: unknown) {
    errorMessage.value = checkoutErrorMessage(error, 'Could not confirm this payment')
  } finally {
    loading.value = false
  }
})

async function onLogin() {
  if (!checkout.value) return
  errorMessage.value = ''
  try {
    await login(checkout.value.email, password.value)
    await navigateTo('/dashboard')
  } catch (error: unknown) {
    errorMessage.value = checkoutErrorMessage(error, 'Invalid email or password')
  }
}

async function onCreateAccount() {
  if (!checkout.value) return
  errorMessage.value = ''

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match'
    return
  }

  try {
    await registerFromCheckout(checkout.value.sessionId, password.value)
    await navigateTo('/dashboard')
  } catch (error: unknown) {
    errorMessage.value = checkoutErrorMessage(error, 'Could not create your account')
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-14 sm:pb-20">
      <div class="mx-auto w-full max-w-md text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Payment</p>
        <h1 class="mt-3 font-display text-[clamp(2.1rem,5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
          Payment successful
        </h1>

        <p v-if="loading" class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Confirming your payment…
        </p>

        <template v-else-if="checkout">
          <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
            {{ checkout.packTitle }} · {{ creditsLabel }} · {{ checkout.amountLabel }}
          </p>

          <p
            v-if="checkout.needsLogin"
            class="mt-4 text-[1.05rem] text-[hsl(var(--muted-foreground))] leading-relaxed"
          >
            Credits were added to the account for <strong>{{ checkout.email }}</strong>. Log in to use them.
          </p>
          <p
            v-else
            class="mt-4 text-[1.05rem] text-[hsl(var(--muted-foreground))] leading-relaxed"
          >
            Choose a password to create your account with <strong>{{ checkout.email }}</strong>.
          </p>

          <form
            v-if="checkout.needsLogin"
            class="mt-8 space-y-5 text-left"
            @submit.prevent="onLogin"
          >
            <label class="block">
              <span class="text-sm font-semibold text-[var(--ink)]">Email</span>
              <input
                :value="checkout.email"
                type="email"
                name="email"
                autocomplete="email"
                disabled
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

          <form
            v-else
            class="mt-8 space-y-5 text-left"
            @submit.prevent="onCreateAccount"
          >
            <label class="block">
              <span class="text-sm font-semibold text-[var(--ink)]">Email</span>
              <input
                :value="checkout.email"
                type="email"
                name="email"
                autocomplete="email"
                disabled
                class="auth-field mt-2"
              >
            </label>

            <label class="block">
              <span class="text-sm font-semibold text-[var(--ink)]">Password</span>
              <input
                v-model="password"
                type="password"
                name="password"
                autocomplete="new-password"
                required
                minlength="8"
                placeholder="At least 8 characters"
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
              {{ pending ? 'Creating account…' : 'Create account' }}
            </button>
          </form>
        </template>

        <p
          v-else-if="errorMessage"
          class="mt-6 text-sm font-medium text-red-600"
          role="alert"
        >
          {{ errorMessage }}
        </p>

        <p class="mt-6 text-center text-[1.05rem] text-[hsl(var(--muted-foreground))]">
          <NuxtLink
            to="/unlock"
            class="font-semibold text-[var(--brand)] hover:text-[var(--brand-hover)] transition-colors"
          >
            Back to credit packs
          </NuxtLink>
        </p>
      </div>
    </section>
  </main>
</template>
