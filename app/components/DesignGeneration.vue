<script setup lang="ts">
import { DESIGN_STYLES, type DesignStyleName } from '#shared/design-styles'
import { cssAspectRatio } from '~/utils/project'

const props = withDefaults(
  defineProps<{
    imageSrc: string
    selectedStyle: DesignStyleName
    aspectRatio?: string
    done?: boolean
  }>(),
  {
    aspectRatio: '4:3',
    done: false,
  },
)

const emit = defineEmits<{
  complete: []
}>()

const percent = ref(0)
const beamAngle = ref(0)
const cap = 95 + Math.floor(Math.random() * 4)
const duration = 40_000
const beamPeriod = 2_400

let raf: number | null = null
let startTs = 0
let finishTimer: ReturnType<typeof setTimeout> | null = null
let finishing = false

const orbitStyles = DESIGN_STYLES.map((style, index) => {
  const angle = ((index / DESIGN_STYLES.length) * 360 - 90) * (Math.PI / 180)
  return {
    ...style,
    shortName: style.name === 'Japanese Muji' ? 'Muji' : style.name,
    x: 50 + Math.cos(angle) * 38,
    y: 50 + Math.sin(angle) * 38,
  }
})

function finish() {
  if (finishing) return
  finishing = true
  percent.value = 100
  finishTimer = setTimeout(() => {
    emit('complete')
  }, 450)
}

function tick(ts: number) {
  beamAngle.value = ((ts / beamPeriod) * 360) % 360

  if (!startTs) startTs = ts

  if (props.done) {
    finish()
    return
  }

  const t = Math.min(1, (ts - startTs) / duration)
  const eased = 1 - Math.pow(1 - t, 1.35)
  percent.value = Math.round(eased * cap)

  raf = requestAnimationFrame(tick)
}

watch(
  () => props.done,
  (done) => {
    if (done) finish()
  },
)

onMounted(() => {
  raf = requestAnimationFrame(tick)
})

onBeforeUnmount(() => {
  if (raf) cancelAnimationFrame(raf)
  if (finishTimer) clearTimeout(finishTimer)
})
</script>

<template>
  <div class="gen-page">
    <div class="gen-page-inner">
      <header class="gen-header anim-rise">
        <h1 class="gen-title">DESIGN GENERATION</h1>
        <p class="gen-subtitle">
          Generating AI image...
          <span class="gen-percent">{{ percent }}%</span>
        </p>
      </header>

      <div class="gen-stage anim-rise d1">
        <div class="gen-orbit" aria-hidden="true" />
        <div class="gen-orbit-beam" aria-hidden="true">
          <div
            class="gen-orbit-beam-spin"
            :style="{ transform: `rotate(${beamAngle}deg)` }"
          >
            <span class="gen-orbit-beam-fan" />
            <span class="gen-orbit-beam-arm" />
          </div>
        </div>

        <div
          v-for="style in orbitStyles"
          :key="style.name"
          class="gen-chip"
          :class="{ 'is-active': selectedStyle === style.name }"
          :style="{ left: style.x + '%', top: style.y + '%' }"
        >
          <span class="gen-chip-icon">
            <StyleGlyph :icon="style.icon" />
          </span>
          <span class="gen-chip-label">{{ style.shortName }}</span>
        </div>

        <div class="gen-photo-wrap" :style="{ '--scan-aspect': cssAspectRatio(props.aspectRatio) }">
          <img
            :src="imageSrc"
            alt="Uploaded space"
            class="gen-photo"
          >
        </div>
      </div>
    </div>
  </div>
</template>
