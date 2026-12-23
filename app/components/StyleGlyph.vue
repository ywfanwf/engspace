<script setup lang="ts">
defineProps<{
  icon: string
}>()
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
    <path
      v-if="icon === 'declutter'"
      d="M4 7h16M7 7l1 12h8l1-12M10 7V5h4v2"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <template v-else-if="icon === 'minimal'">
      <rect x="5" y="7" width="14" height="10" rx="1.5" />
      <path d="M5 14h14" stroke-linecap="round" />
    </template>
    <template v-else-if="icon === 'modern'">
      <path d="M4 18V9l8-4 8 4v9" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M10 18v-5h4v5" stroke-linecap="round" stroke-linejoin="round" />
    </template>
    <path
      v-else-if="icon === 'luxury'"
      d="M6 9l2.5 8h7L18 9M6 9l3 3 3-5 3 5 3-3M6 9h12"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <template v-else-if="icon === 'cozy'">
      <path d="M12 19c-4 0-7-2.8-7-6.2C5 8.5 8.2 5 12 5s7 3.5 7 7.8C19 16.2 16 19 12 19z" stroke-linecap="round" />
      <path d="M12 10v4M10 12h4" stroke-linecap="round" />
    </template>
    <template v-else-if="icon === 'muji'">
      <circle cx="12" cy="12" r="7.25" />
      <path d="M12 8.5v7M9.5 12h5" stroke-linecap="round" />
    </template>
    <template v-else-if="icon === 'industrial'">
      <path d="M4 18V8l5 3V8l5 3V6l6 4v8" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M4 18h16" stroke-linecap="round" />
    </template>
    <path
      v-else
      d="M5 16h14M7 16V10l5-4 5 4v6M10 16v-3h4v3"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </svg>
</template>
