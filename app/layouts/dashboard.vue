<script setup lang="ts">
const route = useRoute()
const { profile, logout, pending } = useAuth()

const credits = computed(() => profile.value?.credits ?? 0)

const navItems = [
  { to: '/dashboard', label: 'Past Projects', icon: 'projects', exact: true },
  { to: '/dashboard/new', label: 'New Project', icon: 'new', exact: false },
  { to: '/dashboard/payments', label: 'Payments & Settings', icon: 'payments', exact: false },
] as const

function isActive(item: (typeof navItems)[number]) {
  if (item.exact) return route.path === item.to
  return route.path.startsWith(item.to)
}

async function onSignOut() {
  await logout()
  await navigateTo('/login')
}
</script>

<template>
  <div class="dashboard-shell">
    <aside class="dashboard-sidebar">
      <div class="dashboard-sidebar-top">
        <NuxtLink to="/dashboard" class="brand-mark dashboard-brand">
          <img src="/images/logo.avif" alt="GoGoSpace logo" />
          <span class="brand-word"><span class="gogo">GoGo</span><span class="space">Space</span></span>
        </NuxtLink>

        <div class="dashboard-credits">
          <svg class="coin-icon" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
            <defs>
              <linearGradient id="dashCoinGold" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
                <stop stop-color="#FFE08A" />
                <stop offset="0.45" stop-color="#F0B429" />
                <stop offset="1" stop-color="#C8880A" />
              </linearGradient>
            </defs>
            <circle cx="12" cy="12" r="9.25" fill="url(#dashCoinGold)" stroke="#A56B08" stroke-width="1.2" />
            <circle cx="12" cy="12" r="6.4" fill="none" stroke="#FFF3C4" stroke-width="1.2" opacity="0.9" />
            <path
              d="M12 8.1v7.8M9.65 10c.55-.7 1.4-1.05 2.35-1.05 1.5 0 2.4.7 2.4 1.8s-1 1.6-2.5 1.9c-1.35.28-2.25.75-2.25 1.75 0 .95 1 1.6 2.35 1.6.95 0 1.7-.3 2.25-.95"
              fill="none"
              stroke="#7A5206"
              stroke-width="1.6"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <div>
            <p class="dashboard-credits-label">Credits left</p>
            <p class="dashboard-credits-value">{{ credits }}</p>
          </div>
        </div>

        <nav class="dashboard-nav" aria-label="Dashboard">
          <NuxtLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="dashboard-nav-link"
            :class="{ 'is-active': isActive(item) }"
          >
            <span class="dashboard-nav-icon" aria-hidden="true">
              <svg v-if="item.icon === 'projects'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
                <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
                <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
                <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
              </svg>
              <svg v-else-if="item.icon === 'new'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M12 5v14M5 12h14" stroke-linecap="round" />
                <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
              </svg>
              <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="6" width="18" height="12" rx="2" />
                <path d="M3 10h18" stroke-linecap="round" />
                <circle cx="8" cy="14" r="1.2" fill="currentColor" stroke="none" />
              </svg>
            </span>
            {{ item.label }}
          </NuxtLink>
        </nav>
      </div>

      <div class="dashboard-sidebar-bottom">
        <button
          type="button"
          class="dashboard-signout"
          :disabled="pending"
          @click="onSignOut"
        >
          <span class="dashboard-nav-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M10 7V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-2" stroke-linecap="round" />
              <path d="M15 12H4m0 0 3-3m-3 3 3 3" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </span>
          Sign out
        </button>
      </div>
    </aside>

    <div class="dashboard-main">
      <slot />
    </div>
  </div>
</template>
