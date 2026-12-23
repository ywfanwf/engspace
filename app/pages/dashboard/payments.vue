<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'Payments & Settings — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Manage your billing and account preferences.',
    },
  ],
})

const panel = ref<'history' | null>(null)

function toggleHistory() {
  panel.value = panel.value === 'history' ? null : 'history'
}
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <h1 class="dashboard-page-title dashboard-settings-title">Payments & Settings</h1>
      <p class="dashboard-page-desc">
        Manage your billing and account preferences.
      </p>
    </header>

    <div class="dashboard-settings">
      <section class="dashboard-settings-card">
        <div class="dashboard-settings-copy">
          <h2>Payment history</h2>
          <p>View past purchases and download receipts.</p>
        </div>
        <button
          type="button"
          class="dashboard-settings-btn"
          :aria-expanded="panel === 'history'"
          @click="toggleHistory"
        >
          View history
        </button>
      </section>

      <section class="dashboard-settings-card">
        <div class="dashboard-settings-copy">
          <h2>Buy credits</h2>
          <p>Top up your account to generate more designs.</p>
        </div>
        <NuxtLink to="/unlock" class="dashboard-settings-btn">
          Buy credits
        </NuxtLink>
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

    <section v-if="panel === 'history'" class="dashboard-settings-panel">
      <h2>Payment history</h2>
      <p>No purchases yet. Receipts will appear here after you buy credits.</p>
    </section>
  </main>
</template>
