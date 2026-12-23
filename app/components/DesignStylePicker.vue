<script setup lang="ts">
import { DESIGN_STYLES, type DesignStyleName } from '#shared/design-styles'

const props = withDefaults(
  defineProps<{
    modelValue: DesignStyleName
    previewImage?: string
    credits?: number
    pending?: boolean
    showPreview?: boolean
  }>(),
  {
    previewImage: '',
    credits: 1,
    pending: false,
    showPreview: true,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: DesignStyleName]
  start: []
}>()

const insufficientCredits = computed(() => (props.credits ?? 0) < 1)
</script>

<template>
  <div>
    <section v-if="showPreview && previewImage" class="pb-4 sm:pb-6">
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

    <section>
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
              v-for="style in DESIGN_STYLES"
              :key="style.name"
              type="button"
              class="style-pick"
              :class="{ 'is-active': modelValue === style.name }"
              :aria-pressed="modelValue === style.name"
              :disabled="pending"
              @click="emit('update:modelValue', style.name)"
            >
              <span class="style-pick-icon" aria-hidden="true">
                <svg v-if="style.icon === 'declutter'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 7h16M7 7l1 12h8l1-12M10 7V5h4v2" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-else-if="style.icon === 'minimal'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <rect x="5" y="7" width="14" height="10" rx="1.5" />
                  <path d="M5 14h14" stroke-linecap="round" />
                </svg>
                <svg v-else-if="style.icon === 'modern'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 18V9l8-4 8 4v9" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M10 18v-5h4v5" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-else-if="style.icon === 'luxury'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M6 9l2.5 8h7L18 9M6 9l3 3 3-5 3 5 3-3M6 9h12" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <svg v-else-if="style.icon === 'cozy'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M12 19c-4 0-7-2.8-7-6.2C5 8.5 8.2 5 12 5s7 3.5 7 7.8C19 16.2 16 19 12 19z" stroke-linecap="round" />
                  <path d="M12 10v4M10 12h4" stroke-linecap="round" />
                </svg>
                <svg v-else-if="style.icon === 'muji'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <circle cx="12" cy="12" r="7.25" />
                  <path d="M12 8.5v7M9.5 12h5" stroke-linecap="round" />
                </svg>
                <svg v-else-if="style.icon === 'industrial'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
                  <path d="M4 18V8l5 3V8l5 3V6l6 4v8" stroke-linecap="round" stroke-linejoin="round" />
                  <path d="M4 18h16" stroke-linecap="round" />
                </svg>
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
            :disabled="pending || insufficientCredits"
            @click="emit('start')"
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
            {{ pending ? 'Starting…' : 'Start · 1 coin' }}
          </button>

          <p
            v-if="insufficientCredits"
            class="mt-4 max-w-xl text-sm sm:text-base text-[hsl(var(--muted-foreground))] leading-relaxed text-center"
          >
            You need 1 credit to generate.
            <NuxtLink to="/dashboard/payments" class="font-semibold text-[var(--brand)]">
              Get credits
            </NuxtLink>
          </p>
          <p
            v-else
            class="mt-4 max-w-xl text-sm sm:text-base text-[hsl(var(--muted-foreground))] leading-relaxed text-center"
          >
            AI results are illustrative only and may not match your real room exactly. Verify dimensions, materials, and safety before buying or renovating. One coin is used when generation starts.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
