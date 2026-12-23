<script setup lang="ts">
import type { DesignStyleName } from '#shared/design-styles'
import { DESIGN_STYLE_NAMES } from '#shared/design-styles'

useHead({
  title: 'Choose a style — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Pick a design style for your uploaded space and start generating.',
    },
  ],
})

const selectedStyle = ref<DesignStyleName>(DESIGN_STYLE_NAMES[0])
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

    <section class="px-4 sm:px-8 lg:px-12 section-pad pt-2 sm:pt-4 pb-16">
      <DesignStylePicker
        v-model="selectedStyle"
        :preview-image="previewImage"
        @start="startDesign"
      />
    </section>
  </main>
</template>
