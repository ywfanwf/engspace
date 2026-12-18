<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'Payments & Settings — GoGoSpace',
})
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <p class="dashboard-eyebrow">Dashboard</p>
      <h1 class="dashboard-page-title">Payments & Settings</h1>
      <p class="dashboard-page-desc">
        Manage credits, billing, and account preferences.
      </p>
    </header>

    <div class="dashboard-empty">
      <p>Layout placeholder for payments and account settings.</p>
    </div>
  </main>
</template>
