<script setup lang="ts">
const { mobileNavOpen, scrollToSection } = useSectionNav()
const { triggerUpload } = useUploadAction()
const { loggedIn, user, logout, pending } = useAuth()

const navLinks = [
  { id: 'features', label: 'Features' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'how', label: 'How it works' },
  { id: 'compare', label: 'Compare' },
  { id: 'latest', label: 'Latest designs' },
  { id: 'faq', label: 'FAQ' },
]

async function onUploadClick() {
  mobileNavOpen.value = false
  await triggerUpload()
}

async function onLogout() {
  mobileNavOpen.value = false
  await logout()
  await navigateTo('/login')
}
</script>

<template>
  <nav class="site-nav" :class="{ 'is-open': mobileNavOpen }">
    <div class="flex items-center justify-between gap-3 px-4 sm:px-8 lg:px-12 py-3.5 sm:py-4 anim-fade">
      <NuxtLink to="/#top" class="brand-mark" @click.prevent="scrollToSection('top')">
        <img src="/images/logo.avif" alt="GoGoSpace logo" />
        <span class="brand-word"><span class="gogo">GoGo</span><span class="space">Space</span></span>
      </NuxtLink>

      <div class="hidden lg:flex items-center gap-6 xl:gap-7">
        <a
          v-for="link in navLinks"
          :key="link.id"
          class="nav-link"
          :href="`/#${link.id}`"
          @click.prevent="scrollToSection(link.id)"
        >
          {{ link.label }}
        </a>
      </div>

      <div class="nav-actions">
        <template v-if="loggedIn">
          <NuxtLink
            to="/dashboard"
            class="btn btn-outline nav-btn-login !py-2 !px-3.5 sm:!px-5 text-sm sm:text-base"
            @click="mobileNavOpen = false"
          >
            Dashboard
          </NuxtLink>
          <button
            type="button"
            class="btn btn-outline !py-2 !px-3.5 sm:!px-5 text-sm sm:text-base hidden sm:inline-flex"
            :disabled="pending"
            @click="onLogout"
          >
            Log out
          </button>
        </template>
        <NuxtLink
          v-else
          to="/login"
          class="btn btn-outline nav-btn-login !py-2 !px-3.5 sm:!px-5 text-sm sm:text-base"
          @click="mobileNavOpen = false"
        >
          Login
        </NuxtLink>
        <button
          v-if="!loggedIn"
          type="button"
          class="btn btn-primary !py-2 !px-3 sm:!px-5 text-sm sm:text-base hidden min-[380px]:inline-flex"
          @click="onUploadClick"
        >
          <span class="sm:hidden">Upload</span>
          <span class="hidden sm:inline">Upload photo</span>
        </button>
        <button
          type="button"
          class="nav-toggle"
          :aria-expanded="mobileNavOpen"
          aria-label="Toggle menu"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          <svg v-if="!mobileNavOpen" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
    </div>

    <div class="mobile-menu" :class="{ 'is-open': mobileNavOpen }">
      <a
        v-for="link in navLinks"
        :key="link.id"
        :href="`/#${link.id}`"
        @click.prevent="scrollToSection(link.id)"
      >
        {{ link.label }}
      </a>
      <template v-if="loggedIn">
        <NuxtLink to="/dashboard" @click="mobileNavOpen = false">Dashboard</NuxtLink>
        <button type="button" class="text-left" :disabled="pending" @click="onLogout">
          Log out{{ user?.email ? ` (${user.email})` : '' }}
        </button>
      </template>
      <NuxtLink v-else to="/login" @click="mobileNavOpen = false">Login</NuxtLink>
      <a v-if="!loggedIn" href="/#top" @click.prevent="onUploadClick">Upload photo</a>
    </div>
  </nav>
</template>
