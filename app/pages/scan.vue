<script setup lang="ts">
useHead({
  title: 'Space Scan — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Scanning your space and assessing design potential.',
    },
  ],
})

async function onComplete() {
  await navigateTo('/unlock')
}
</script>

<template>
  <main class="scan-page">
    <SpaceScan
      image-src="/images/original.jpg"
      aspect-ratio="4:3"
      :looping="false"
      @complete="onComplete"
    />
  </main>
</template>
