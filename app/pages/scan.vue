<script setup lang="ts">
definePageMeta({
  layout: 'blank',
})

useHead({
  title: 'Space Scan — GoGoSpace',
  meta: [
    {
      name: 'description',
      content: 'Scanning your space and assessing design potential.',
    },
  ],
})

const previewImage = '/images/original.jpg'
const progress = ref(0)
const potential = ref(0)
const scanPos = ref(0)
const done = ref(false)

let raf: number | null = null
let startTs = 0
const duration = 5200

function tick(ts: number) {
  if (!startTs) startTs = ts
  const t = Math.min(1, (ts - startTs) / duration)
  const eased = 1 - Math.pow(1 - t, 2.2)

  progress.value = Math.round(eased * 100)
  scanPos.value = eased * 100
  potential.value = Math.round(eased * 74)

  if (t < 1) {
    raf = requestAnimationFrame(tick)
  } else {
    done.value = true
  }
}

onMounted(() => {
  raf = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
})

const progressLabel = computed(() => String(progress.value).padStart(3, '0') + '%')
const outlineClip = computed(() => `inset(0 0 ${Math.max(0, 100 - scanPos.value)}% 0)`)
</script>

<template>
  <main class="scan-page">
    <div class="scan-page-inner">
      <header class="scan-header anim-rise">
        <h1 class="scan-title">SPACE SCAN</h1>
        <p class="scan-subtitle">
          {{ done ? 'Design potential assessed' : 'Assessing design potential...' }}
        </p>
      </header>

      <div class="scan-stage anim-rise d1">
        <div class="scan-frame">
          <div class="scan-viewport">
            <img
              :src="previewImage"
              alt="Uploaded space"
              class="scan-photo"
            >

            <div
              class="scan-outline"
              :style="{ clipPath: outlineClip }"
              aria-hidden="true"
            >
              <img :src="previewImage" alt="" class="scan-photo">
              <svg class="scan-outline-shapes" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
                <path d="M48 210 V118 H168 V210 Z" />
                <path d="M176 210 V132 H248 V210 Z" />
                <path d="M258 210 V96 H352 V210 Z" />
                <path d="M72 118 V78 H146 V118" />
                <path d="M188 132 V108 H236 V132" />
                <circle cx="300" cy="78" r="18" />
                <path d="M40 210 H360" />
                <path d="M92 168 H138 M200 156 H230 M278 150 H330" />
              </svg>
            </div>

            <div
              class="scan-beam"
              :style="{ top: scanPos + '%' }"
              aria-hidden="true"
            />

            <span class="scan-corner scan-corner--tl" aria-hidden="true" />
            <span class="scan-corner scan-corner--tr" aria-hidden="true" />
            <span class="scan-corner scan-corner--bl" aria-hidden="true" />
            <span class="scan-corner scan-corner--br" aria-hidden="true" />
          </div>

          <div class="scan-pct">{{ progressLabel }}</div>
        </div>
      </div>

      <div class="scan-stats anim-rise d2">
        <div class="scan-stat">
          <p class="scan-stat-label">SPACE</p>
          <p class="scan-stat-value">1</p>
        </div>
        <div class="scan-stat">
          <p class="scan-stat-label">STYLES</p>
          <p class="scan-stat-value">1</p>
        </div>
        <div class="scan-stat">
          <p class="scan-stat-label">POTENTIAL</p>
          <p class="scan-stat-value">{{ potential }}</p>
        </div>
        <div class="scan-bar" aria-hidden="true">
          <div class="scan-bar-fill" :style="{ width: progress + '%' }" />
        </div>
      </div>
    </div>
  </main>
</template>
