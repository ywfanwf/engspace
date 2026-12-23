<script setup lang="ts">
import { CREDIT_PACKS, getCreditPack } from '#shared/credit-packs'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'Payments & Settings - Gogospace',
  meta: [
    {
      name: 'description',
      content: 'Buy credits, view payment history, and manage your account.',
    },
  ],
})

type PaymentHistoryItem = {
  id: string
  packId: string
  credits: number
  amountCents: number
  amountLabel: string
  currency: string
  status: 'paid' | 'fulfilled'
  receiptUrl: string | null
  paidAt: string
  createdAt: string
}

const route = useRoute()
const { fetchMe } = useAuth()

const selectedId = ref<(typeof CREDIT_PACKS)[number]['id']>('20')
const checkoutPending = ref(false)
const checkoutError = ref('')
const historyPending = ref(true)
const historyError = ref('')
const payments = ref<PaymentHistoryItem[]>([])
const confirming = ref(false)

const selectedPlan = computed(() => CREDIT_PACKS.find((plan) => plan.id === selectedId.value) ?? CREDIT_PACKS[1])
const checkoutSuccess = computed(() => route.query.checkout === 'success')
const checkoutCancelled = computed(() => route.query.checkout === 'cancelled')
const sessionId = computed(() => String(route.query.session_id || '').trim())

function packTitle(packId: string) {
  return getCreditPack(packId)?.title ?? packId
}

function formatPaidAt(value: string) {
  return new Date(value).toLocaleString()
}

async function loadHistory() {
  historyPending.value = true
  historyError.value = ''
  try {
    const data = await $fetch<{ payments: PaymentHistoryItem[] }>('/api/payments')
    payments.value = data.payments
  } catch (error: unknown) {
    historyError.value = checkoutErrorMessage(error, 'Could not load payment history')
  } finally {
    historyPending.value = false
  }
}

async function confirmCheckoutIfNeeded() {
  if (!checkoutSuccess.value || !sessionId.value) return
  confirming.value = true
  try {
    await $fetch('/api/checkout/session', {
      query: { session_id: sessionId.value },
    })
    await fetchMe()
  } catch (error: unknown) {
    checkoutError.value = checkoutErrorMessage(error, 'Payment succeeded, but credits are still being applied.')
  } finally {
    confirming.value = false
  }
}

async function onBuy() {
  checkoutError.value = ''
  checkoutPending.value = true
  try {
    await startCreditCheckout(selectedPlan.value.id)
  } catch (error: unknown) {
    checkoutError.value = checkoutErrorMessage(error, 'Could not start Stripe checkout')
    checkoutPending.value = false
  }
}

onMounted(async () => {
  await confirmCheckoutIfNeeded()
  await loadHistory()
})
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <h1 class="dashboard-page-title dashboard-settings-title">Payments & Settings</h1>
      <p class="dashboard-page-desc">
        Buy more credits, review past purchases, and manage your account.
      </p>
    </header>

    <p v-if="checkoutSuccess" class="dashboard-account-success dashboard-payments-banner" role="status">
      {{ confirming ? 'Confirming your payment…' : 'Payment successful. Your credits have been added.' }}
    </p>
    <p v-else-if="checkoutCancelled" class="dashboard-payments-banner" role="status">
      Checkout was cancelled. You can buy credits whenever you are ready.
    </p>

    <div class="dashboard-settings">
      <section class="dashboard-settings-card dashboard-settings-card-stack">
        <div class="dashboard-settings-copy">
          <h2>Buy credits</h2>
          <p>Top up your account to generate more designs. You will be redirected to secure Stripe checkout.</p>
        </div>

        <div class="unlock-plans dashboard-credit-plans" role="radiogroup" aria-label="Credit packs">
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

        <p v-if="checkoutError" class="dashboard-account-error" role="alert">
          {{ checkoutError }}
        </p>

        <button
          type="button"
          class="btn btn-primary dashboard-buy-btn"
          :disabled="checkoutPending"
          @click="onBuy"
        >
          {{ checkoutPending ? 'Redirecting to Stripe…' : `Buy credits · ${selectedPlan.priceLabel}` }}
        </button>
      </section>

      <section class="dashboard-settings-card dashboard-settings-card-stack">
        <div class="dashboard-settings-copy">
          <h2>Payment history</h2>
          <p>Past purchases and Stripe receipts for this account.</p>
        </div>

        <p v-if="historyPending" class="dashboard-history-empty">
          Loading payment history…
        </p>
        <p v-else-if="historyError" class="dashboard-account-error" role="alert">
          {{ historyError }}
        </p>
        <p v-else-if="payments.length === 0" class="dashboard-history-empty">
          No purchases yet. Receipts will appear here after you buy credits.
        </p>
        <ul v-else class="dashboard-history-list">
          <li v-for="payment in payments" :key="payment.id" class="dashboard-history-row">
            <div>
              <p class="dashboard-history-title">{{ packTitle(payment.packId) }}</p>
              <p class="dashboard-history-meta">
                {{ formatPaidAt(payment.paidAt) }} · {{ payment.credits }} credits · {{ payment.status }}
              </p>
            </div>
            <div class="dashboard-history-side">
              <p class="dashboard-history-amount">{{ payment.amountLabel }}</p>
              <a
                v-if="payment.receiptUrl"
                :href="payment.receiptUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                Receipt
              </a>
            </div>
          </li>
        </ul>
      </section>

      <section class="dashboard-settings-card">
        <div class="dashboard-settings-copy">
          <h2>Account</h2>
          <p>Update your email, password, and notification preferences.</p>
        </div>
        <NuxtLink to="/dashboard/account" class="dashboard-settings-btn is-muted">
          Edit account
        </NuxtLink>
      </section>
    </div>
  </main>
</template>
