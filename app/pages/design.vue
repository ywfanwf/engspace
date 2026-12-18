<script setup lang="ts">
useHead({
  title: 'Choose a style — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Pick a design style for your uploaded space and start generating.',
    },
  ],
})

const styles = [
  { name: 'Declutter', icon: 'declutter' },
  { name: 'Minimalist', icon: 'minimal' },
  { name: 'Modern', icon: 'modern' },
  { name: 'Luxury', icon: 'luxury' },
  { name: 'Cozy', icon: 'cozy' },
  { name: 'Japanese Muji', icon: 'muji' },
  { name: 'Industrial', icon: 'industrial' },
  { name: 'Scandinavian', icon: 'scandi' },
] as const

const selectedStyle = ref<(typeof styles)[number]['name']>(styles[0].name)
const previewImage = '/images/original.jpg'

async function startDesign() {
  await navigateTo('/scan')
}
</script>

<template>
  <main>
    <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10 pb-4">
      <div class="mx-auto max-w-3xl text-center anim-rise">
        <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">Design</p>
        <h1 class="mt-3 font-display text-[clamp(2rem,4.5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
          Your uploaded space
        </h1>
        <p class="mt-3 mx-auto max-w-2xl text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
          Review your photo, pick a style, then start a redesign for 1 coin.
        </p>
      </div>
    </section>

    <section class="px-4 sm:px-8 lg:px-12 pb-4 sm:pb-6">
      <div class="mx-auto max-w-3xl flex justify-center anim-rise d1">
        <div class="w-44 sm:w-56 overflow-hidden rounded-[var(--radius)] border border-[hsl(var(--border))] bg-[var(--mist)] aspect-[4/3]">
          <img
            :src="previewImage"
            alt="Uploaded room photo"
            class="h-full w-full object-cover"
          >
        </div>
      </div>
    </section>

    <section class="px-4 sm:px-8 lg:px-12 section-pad pt-6 sm:pt-8">
      <div class="mx-auto max-w-3xl text-center">
        <div class="anim-rise d2">
          <h2 class="font-display text-[1.55rem] sm:text-[1.75rem] tracking-tight text-[var(--ink)]">
            Choose a design style
          </h2>
          <p class="mt-2 mx-auto max-w-xl text-[1.05rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
            Keep your layout. Swap materials, furniture, and mood.
          </p>

          <div class="mt-6 grid grid-cols-4 gap-2.5 sm:gap-3">
            <button
              v-for="style in styles"
              :key="style.name"
              type="button"
              class="style-pick"
              :class="{ 'is-active': selectedStyle === style.name }"
              :aria-pressed="selectedStyle === style.name"
              @click="selectedStyle = style.name"
            >
              <span class="style-pick-icon" aria-hidden="true">
                <!-- Declutter -->
                <svg v-if="style.icon === 'declutter'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 7h16M7 7l1 12h8l1-12M10 7V5h4v2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <!-- Minimalist -->
                <svg v-else-if="style.icon === 'minimal'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <rect x="5" y="7" width="14" height="10" rx="1.5" />
                  <path d="M5 14h14" stroke-linecap="round" />
                </svg>
                <!-- Modern -->
                <svg v-else-if="style.icon === 'modern'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 18V9l8-4 8 4v9" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M10 18v-5h4v5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <!-- Luxury -->
                <svg v-else-if="style.icon === 'luxury'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M6 9l2.5 8h7L18 9M6 9l3 3 3-5 3 5 3-3M6 9h12" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <!-- Cozy -->
                <svg v-else-if="style.icon === 'cozy'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M12 19c-4 0-7-2.8-7-6.2C5 8.5 8.2 5 12 5s7 3.5 7 7.8C19 16.2 16 19 12 19z" stroke-linecap="round" />
                  <path d="M12 10v4M10 12h4" stroke-linecap="round" />
                </svg>
                <!-- Japanese Muji -->
                <svg v-else-if="style.icon === 'muji'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <circle cx="12" cy="12" r="7.25" />
                  <path d="M12 8.5v7M9.5 12h5" stroke-linecap="round" />
                </svg>
                <!-- Industrial -->
                <svg v-else-if="style.icon === 'industrial'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 18V8l5 3V8l5 3V6l6 4v8" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M4 18h16" stroke-linecap="round" />
                </svg>
                <!-- Scandinavian -->
                <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M5 16h14M7 16V10l5-4 5 4v6M10 16v-3h4v3" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
              </span>
              <span class="style-pick-label">{{ style.name }}</span>
            </button>
          </div>
        </div>

        <div class="mt-10 sm:mt-12 flex flex-col items-center anim-rise d3">
          <button
            type="button"
            class="btn btn-primary !py-3.5 !px-7 text-base sm:text-lg"
            @click="startDesign"
          >
            <svg
              class="coin-icon"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="coinGold" x1="4" y1="3" x2="20" y2="21" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#FFE08A" />
                  <stop offset="0.45" stop-color="#F0B429" />
                  <stop offset="1" stop-color="#C8880A" />
                </linearGradient>
              </defs>
              <circle cx="12" cy="12" r="9.25" fill="url(#coinGold)" stroke="#A56B08" stroke-width="1.2" />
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
            Start · 1 coin
          </button>

          <p class="mt-4 max-w-xl text-sm sm:text-base text-[hsl(var(--muted-foreground))] leading-relaxed text-center">
            AI results are illustrative only and may not match your real room exactly. Verify dimensions, materials, and safety before buying or renovating. One coin is used when generation starts.
          </p>
        </div>
      </div>
    </section>
  </main>
</template>
