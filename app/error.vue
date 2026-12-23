<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const isNotFound = computed(() => props.error?.statusCode === 404)

useHead({
  title: computed(() => (isNotFound.value ? 'Page not found - Gogospace' : 'Error - Gogospace')),
})

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout>
    <main>
      <section class="legal-hero px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14 pb-14 sm:pb-20">
        <div class="mx-auto w-full max-w-xl text-center anim-rise">
          <p class="text-base font-semibold tracking-[0.14em] uppercase text-[var(--brand)]">
            {{ error.statusCode }}
          </p>
          <h1 class="mt-3 font-display text-[clamp(2.1rem,5vw,3rem)] leading-tight tracking-tight text-[var(--ink)]">
            {{ isNotFound ? 'Page not found' : 'Something went wrong' }}
          </h1>
          <p class="mt-3 text-[1.1rem] text-[hsl(var(--muted-foreground))] leading-relaxed">
            {{
              isNotFound
                ? 'The page you requested does not exist.'
                : error.statusMessage || 'Please try again.'
            }}
          </p>
          <button type="button" class="btn btn-primary mt-8 !py-3.5 !px-7 text-base" @click="goHome">
            Go back home
          </button>
        </div>
      </section>
    </main>
  </NuxtLayout>
</template>
