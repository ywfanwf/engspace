<script setup lang="ts">
import { cssAspectRatio } from '~/utils/project'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    aspectRatio?: string
    looping?: boolean
  }>(),
  {
    aspectRatio: '4:3',
    looping: false,
  },
)

const emit = defineEmits<{
  complete: []
}>()

const progress = ref(0)
const potential = ref(0)
const scanPos = ref(0)
const done = ref(false)
const outlineReady = ref(false)
const potentialTarget = 90 + Math.floor(Math.random() * 11)

const outlineCanvas = ref<HTMLCanvasElement | null>(null)
const stopAfterPass = ref(!props.looping)

let raf: number | null = null
let startTs = 0
let completeTimer: ReturnType<typeof setTimeout> | null = null
const duration = 5200
const potentialDuration = 380

const outlineClip = computed(() => `inset(0 0 ${Math.max(0, 100 - scanPos.value)}% 0)`)
const aspectCss = computed(() => cssAspectRatio(props.aspectRatio))

watch(
  () => props.looping,
  (looping) => {
    if (!looping) stopAfterPass.value = true
  },
)

function tick(ts: number) {
  if (!startTs) startTs = ts
  const t = Math.min(1, (ts - startTs) / duration)
  const eased = 1 - Math.pow(1 - t, 2.2)

  progress.value = Math.round(eased * 100)
  scanPos.value = eased * 100
  const potentialT = Math.min(1, (ts - startTs) / potentialDuration)
  potential.value = Math.round((1 - Math.pow(1 - potentialT, 3)) * potentialTarget)

  if (t < 1) {
    raf = requestAnimationFrame(tick)
    return
  }

  potential.value = potentialTarget
  progress.value = 100
  scanPos.value = 100

  if (!stopAfterPass.value) {
    startTs = 0
    raf = requestAnimationFrame(tick)
    return
  }

  done.value = true
  completeTimer = setTimeout(() => {
    emit('complete')
  }, 500)
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load scan image'))
    img.src = src
  })
}

function extractEdges(source: HTMLImageElement, maxWidth = 480) {
  const scale = Math.min(1, maxWidth / source.naturalWidth)
  const width = Math.max(1, Math.round(source.naturalWidth * scale))
  const height = Math.max(1, Math.round(source.naturalHeight * scale))

  const input = document.createElement('canvas')
  input.width = width
  input.height = height
  const ictx = input.getContext('2d', { willReadFrequently: true })
  if (!ictx) return null

  ictx.drawImage(source, 0, 0, width, height)
  const { data } = ictx.getImageData(0, 0, width, height)

  const gray = new Float32Array(width * height)
  for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
    gray[p] = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
  }

  const edges = new Uint8ClampedArray(width * height * 4)
  const threshold = 118

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x

      const gx =
        -gray[i - width - 1] +
        gray[i - width + 1] +
        -2 * gray[i - 1] +
        2 * gray[i + 1] +
        -gray[i + width - 1] +
        gray[i + width + 1]

      const gy =
        -gray[i - width - 1] +
        -2 * gray[i - width] +
        -gray[i + width + 1] +
        gray[i + width - 1] +
        2 * gray[i + width] +
        gray[i + width + 1]

      const mag = Math.sqrt(gx * gx + gy * gy)
      const o = i * 4

      if (mag > threshold) {
        const strength = Math.min(1, (mag - threshold) / 160)
        edges[o] = 126
        edges[o + 1] = 196
        edges[o + 2] = 255
        edges[o + 3] = Math.round(110 + strength * 120)
      } else {
        edges[o + 3] = 0
      }
    }
  }

  return { width, height, edges }
}

async function buildOutline() {
  const canvas = outlineCanvas.value
  if (!canvas || !props.imageSrc) return

  try {
    const img = await loadImage(props.imageSrc)
    const result = extractEdges(img)
    if (!result) return

    canvas.width = result.width
    canvas.height = result.height
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, result.width, result.height)
    ctx.putImageData(new ImageData(result.edges, result.width, result.height), 0, 0)
    outlineReady.value = true
  } catch {
    outlineReady.value = false
  }
}

onMounted(async () => {
  await buildOutline()
  raf = requestAnimationFrame(tick)
})

watch(
  () => props.imageSrc,
  async () => {
    outlineReady.value = false
    await buildOutline()
  },
)

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
  if (completeTimer) clearTimeout(completeTimer)
})
</script>

<template>
  <div class="scan-page-inner">
    <header class="scan-header anim-rise">
      <h1 class="scan-title">SPACE SCAN</h1>
      <p class="scan-subtitle">
        {{ done ? 'Design potential assessed' : 'Assessing design potential...' }}
      </p>
    </header>

    <div class="scan-stage anim-rise d1">
      <div class="scan-frame">
        <div class="scan-viewport" :style="{ '--scan-aspect': aspectCss }">
          <img
            :src="imageSrc"
            alt="Uploaded space"
            class="scan-photo"
            crossorigin="anonymous"
          >

          <canvas
            ref="outlineCanvas"
            class="scan-outline-canvas"
            :class="{ 'is-ready': outlineReady }"
            :style="{ clipPath: outlineClip }"
            aria-hidden="true"
          />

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
</template>
