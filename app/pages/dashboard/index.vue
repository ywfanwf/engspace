<script setup lang="ts">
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

const projects = [
  {
    id: 1,
    title: 'Living room · Japandi',
    updated: '2 days ago',
    image: '/images/minimalist.avif',
  },
  {
    id: 2,
    title: 'Home office · Modern',
    updated: '5 days ago',
    image: '/images/original.jpg',
  },
  {
    id: 3,
    title: 'Bedroom · Scandinavian',
    updated: '1 week ago',
    image: '/images/howtouse2.avif',
  },
  {
    id: 4,
    title: 'Kitchen sketch · Cozy',
    updated: '2 weeks ago',
    image: '/images/howtouse1.avif',
  },
  {
    id: 5,
    title: 'Entryway · Declutter',
    updated: '3 weeks ago',
    image: '/images/howtouse3.avif',
  },
  {
    id: 6,
    title: 'Studio · Industrial',
    updated: '1 month ago',
    image: '/images/minimalist.avif',
  },
]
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

    <div class="dashboard-projects">
      <article
        v-for="project in projects"
        :key="project.id"
        class="dashboard-project"
      >
        <div class="dashboard-project-media">
          <img :src="project.image" :alt="project.title" loading="lazy">
        </div>
        <div class="dashboard-project-body">
          <h2 class="dashboard-project-title">{{ project.title }}</h2>
          <p class="dashboard-project-meta">Updated {{ project.updated }}</p>
        </div>
      </article>
    </div>
  </main>
</template>
