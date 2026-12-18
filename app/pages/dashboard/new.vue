<script setup lang="ts">
definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'New Project — GoGoSpace',
})

async function startNewProject() {
  await navigateTo('/#top')
}
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <p class="dashboard-eyebrow">Dashboard</p>
      <h1 class="dashboard-page-title">New Project</h1>
      <p class="dashboard-page-desc">
        Upload a space photo to start a new redesign.
      </p>
    </header>

    <div class="dashboard-empty">
      <p>Layout placeholder for creating a new project.</p>
      <button type="button" class="btn btn-primary mt-5" @click="startNewProject">
        Upload photo
      </button>
    </div>
  </main>
</template>
