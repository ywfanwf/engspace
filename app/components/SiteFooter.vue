<script setup lang="ts">
const { scrollToSection } = useSectionNav()
const { loggedIn, logout, pending } = useAuth()

const footerLinks = [
  { id: 'features', label: 'Features' },
  { id: 'how', label: 'How it works' },
  { id: 'compare', label: 'Compare' },
  { id: 'latest', label: 'Latest designs' },
  { id: 'faq', label: 'FAQ' },
]

const legalLinks = [
  { to: '/terms', label: 'Terms' },
  { to: '/policy', label: 'Policy' },
  { to: '/contact', label: 'Contact' },
]

async function onLogout() {
  await logout()
  await navigateTo('/login')
}
</script>

<template>
  <footer class="border-t border-[hsl(var(--border))] px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
    <div class="mx-auto max-w-6xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
      <div>
        <p class="brand-word text-xl">
          <span class="gogo">GoGo</span><span class="space">Space</span>
        </p>
        <p class="mt-1 text-base text-[hsl(var(--muted-foreground))]">
          AI interior design for real rooms.
        </p>
      </div>
      <div class="flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] sm:text-[1.05rem]">
        <a
          v-for="link in footerLinks"
          :key="link.id"
          :href="`/#${link.id}`"
          @click.prevent="scrollToSection(link.id)"
        >
          {{ link.label }}
        </a>
        <template v-if="loggedIn">
          <NuxtLink to="/dashboard">Dashboard</NuxtLink>
          <button type="button" class="hover:underline" :disabled="pending" @click="onLogout">
            Log out
          </button>
        </template>
        <NuxtLink v-else to="/login">Login</NuxtLink>
      </div>
    </div>
    <div class="mx-auto max-w-6xl mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <p class="text-sm text-[hsl(var(--muted-foreground))]">
        © 2026 GoGoSpace
      </p>
      <div class="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <NuxtLink
          v-for="link in legalLinks"
          :key="link.to"
          :to="link.to"
        >
          {{ link.label }}
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>
