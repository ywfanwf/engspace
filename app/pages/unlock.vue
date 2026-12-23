<script setup lang="ts">
import { CREDIT_PACKS } from '#shared/credit-packs'

useHead({
  title: 'Unlock your designs — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Choose a credit pack to unlock your GoGoSpace designs.',
    },
  ],
})

const route = useRoute()
const { loggedIn, ready, fetchMe } = useAuth()

const selectedId = ref<(typeof CREDIT_PACKS)[number]['id']>('20')
const pending = ref(false)
const errorMessage = ref('')

const selectedPlan = computed(() => CREDIT_PACKS.find((plan) => plan.id === selectedId.value) ?? CREDIT_PACKS[1])
const cancelled = computed(() => route.query.checkout === 'cancelled')

onMounted(async () => {
  if (!ready.value) {
    await fetchMe()
  }
  if (loggedIn.value) {
    await navigateTo('/dashboard/payments')
  }
})

async function onUnlock() {
  errorMessage.value = ''
  pending.value = true
  try {
    await startCreditCheckout(selectedPlan.value.id)
  } catch (error: unknown) {
    errorMessage.value = checkoutErrorMessage(error, 'Could not start Stripe checkout')
    pending.value = false
  }
}
</script>

<template>
  <main class="unlock-page">
    <div class="unlock-page-inner anim-rise">
      <div class="unlock-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.15" />
          <path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Generation complete
      </div>

      <header class="unlock-header">
        <h1 class="unlock-title">UNLOCK YOUR DESIGNS</h1>
        <p class="unlock-subtitle">We generated 1 style for your space</p>
        <p class="unlock-proof">
          <span class="unlock-stars" aria-hidden="true">★★★★★</span>
          4.8 · 231 spaces transformed
        </p>
      </header>

      <p v-if="cancelled" class="unlock-status" role="status">
        Checkout was cancelled. Choose a pack when you are ready.
      </p>

      <div class="unlock-plans" role="radiogroup" aria-label="Credit packs">
        <button
          v-for="plan in CREDIT_PACKS"
          :key="plan.id"
          type="button"
          class="unlock-plan"
          :class="{ 'is-selected': selectedId === plan.id, 'is-popular': 'popular' in plan && plan.popular }"
          role="radio"
          :aria-checked="selectedId === plan.id"
          @click="selectedId = plan.id"
        >
          <span v-if="'popular' in plan && plan.popular" class="unlock-popular">MOST POPULAR</span>
          <span class="unlock-radio" aria-hidden="true" />
          <span class="unlock-plan-copy">
            <span class="unlock-plan-title">{{ plan.title }}</span>
            <span class="unlock-plan-desc">{{ plan.description }}</span>
          </span>
          <span class="unlock-plan-price">{{ plan.priceLabel }}</span>
        </button>
      </div>

      <p v-if="errorMessage" class="unlock-error" role="alert">
        {{ errorMessage }}
      </p>

      <button
        type="button"
        class="btn btn-primary unlock-cta"
        :disabled="pending"
        @click="onUnlock"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" stroke-width="1.8" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
        </svg>
        {{ pending ? 'Redirecting to Stripe…' : `Unlock designs · ${selectedPlan.priceLabel}` }}
      </button>

      <div class="unlock-secure">
        <p>*You will be redirected to secure Stripe checkout</p>
        <img
          src="/images/credit-cards-stripe.png"
          alt="Payments securely processed by Stripe. Visa, Mastercard, American Express, and UnionPay accepted."
          class="unlock-pay-image"
        >
      </div>
    </div>
  </main>
</template>
