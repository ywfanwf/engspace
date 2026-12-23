<script setup lang="ts">
import type { PublicProject } from '~/utils/project'
import { formatRelativeTime } from '~/utils/project'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'Past Projects — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Browse your past GoGoSpace design projects.',
    },
  ],
})

const { data: projects, pending, error } = await useFetch<PublicProject[]>('/api/projects', {
  default: () => [],
})

function projectTitle(project: PublicProject) {
  return project.style || 'New space'
}

function projectImage(project: PublicProject) {
  return project.resultUrl || project.sourceUrl || '/images/original.jpg'
}

function statusLabel(project: PublicProject) {
  if (project.status === 'generating') return 'Generating'
  if (project.status === 'failed') return 'Failed'
  if (project.status === 'uploaded') return 'Ready to generate'
  return `Updated ${formatRelativeTime(project.updatedAt)}`
}
</script>

<template>
  <main class="dashboard-page">
    <header class="dashboard-page-header">
      <p class="dashboard-eyebrow">Dashboard</p>
      <h1 class="dashboard-page-title">Past Projects</h1>
      <p class="dashboard-page-desc">
        All of your saved spaces and redesigns in one place.
      </p>
    </header>

    <p v-if="error" class="dashboard-alert" role="alert">
      Could not load your projects.
    </p>

    <div v-else-if="pending && !projects?.length" class="dashboard-empty">
      <p>Loading your projects…</p>
    </div>

    <div v-else-if="!projects?.length" class="dashboard-empty">
      <p>No redesigns yet. Upload a space photo to start.</p>
      <NuxtLink to="/dashboard/new" class="btn btn-primary mt-5">
        New project
      </NuxtLink>
    </div>

    <div v-else class="dashboard-projects">
      <NuxtLink
        v-for="project in projects"
        :key="project.id"
        :to="`/dashboard/projects/${project.id}`"
        class="dashboard-project"
      >
        <div class="dashboard-project-media">
          <img :src="projectImage(project)" :alt="projectTitle(project)" loading="lazy">
        </div>
        <div class="dashboard-project-body">
          <h2 class="dashboard-project-title">{{ projectTitle(project) }}</h2>
          <p class="dashboard-project-meta">{{ statusLabel(project) }}</p>
        </div>
      </NuxtLink>
    </div>
  </main>
</template>
