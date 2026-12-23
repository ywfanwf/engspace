<script setup lang="ts">
import type { DesignStyleName } from '#shared/design-styles'
import { DESIGN_STYLE_NAMES, isDesignStyle } from '#shared/design-styles'
import type { PublicProject, PublicResultVersion } from '~/utils/project'
import { downloadImage } from '~/utils/download'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const { profile, fetchMe } = useAuth()

const projectId = computed(() => String(route.params.id))
const credits = computed(() => profile.value?.credits ?? 0)
const selectedStyle = ref<DesignStyleName>(DESIGN_STYLE_NAMES[0])
const instruction = ref('')
const selectedResultId = ref<string | null>(null)
const starting = ref(false)
const jobComplete = ref(false)
const errorMessage = ref('')
const maxInstruction = 600
const instructionText = computed(() => instruction.value.replace(/\s+/g, ' ').trim())

const { data: project, refresh, error, pending } = await useFetch<PublicProject>(
  () => `/api/projects/${projectId.value}`,
)

const history = computed(() => project.value?.results?.filter((item) => item.url) ?? [])
const selectedResult = computed<PublicResultVersion | null>(() => {
  return history.value.find((item) => item.id === selectedResultId.value) || history.value.at(-1) || null
})
const heroUrl = computed(() => selectedResult.value?.url || project.value?.resultUrl || '')
const canRefine = computed(
  () => credits.value >= 1 && instructionText.value.length > 0 && !starting.value && !!selectedResult.value,
)

function selectLatestResult() {
  const latest = history.value.at(-1)
  selectedResultId.value = latest?.id ?? null
}

watch(
  history,
  () => {
    if (!selectedResultId.value || !history.value.some((item) => item.id === selectedResultId.value)) {
      selectLatestResult()
    }
  },
  { immediate: true },
)

useHead({
  title: computed(() =>
    project.value?.style ? `${project.value.style} — GoGoSpace` : 'Project — GoGoSpace',
  ),
})

watch(
  () => project.value?.style,
  (style) => {
    if (style && isDesignStyle(style)) selectedStyle.value = style
  },
  { immediate: true },
)

const immersive = computed(() => project.value?.status === 'generating')

let pollTimer: ReturnType<typeof setTimeout> | null = null

async function pollIfGenerating() {
  if (project.value?.status !== 'generating') return
  pollTimer = setTimeout(async () => {
    await refresh()
    if (project.value?.status === 'generating') {
      void pollIfGenerating()
    } else if (project.value?.status === 'failed') {
      errorMessage.value = project.value.errorMessage || 'Generation failed. Your credit was returned.'
      jobComplete.value = false
      await fetchMe()
    } else if (project.value?.status === 'completed') {
      jobComplete.value = true
      selectLatestResult()
      if (project.value.errorMessage) {
        errorMessage.value = `${project.value.errorMessage}. Your credit was returned.`
      }
    }
  }, 2000)
}

watch(
  () => project.value?.status,
  (status) => {
    if (status === 'generating') {
      jobComplete.value = false
      void pollIfGenerating()
    }
    if (status === 'completed') jobComplete.value = true
  },
  { immediate: true },
)

function fetchErrorMessage(caught: unknown, fallback: string) {
  const err = caught as {
    statusMessage?: string
    statusCode?: number
    data?: { statusMessage?: string; message?: string }
  }
  if (err?.statusCode === 402) return 'Not enough credits'
  return err?.data?.statusMessage || err?.data?.message || err?.statusMessage || fallback
}

async function startRefine() {
  if (!project.value || !canRefine.value) return
  errorMessage.value = ''
  starting.value = true
  jobComplete.value = false

  try {
    await $fetch(`/api/projects/${project.value.id}/refine`, {
      method: 'POST',
      body: {
        instruction: instructionText.value,
        fromResultId: selectedResultId.value,
      },
    })
    instruction.value = ''
    await fetchMe()
    await refresh()
    void pollIfGenerating()
  } catch (caught: unknown) {
    errorMessage.value = fetchErrorMessage(caught, 'Could not start refinement')
    await fetchMe()
  } finally {
    starting.value = false
  }
}

async function startGenerate() {
  if (!project.value || credits.value < 1 || starting.value) return
  errorMessage.value = ''
  starting.value = true
  jobComplete.value = false

  try {
    await $fetch(`/api/projects/${project.value.id}/generate`, {
      method: 'POST',
      body: { style: selectedStyle.value },
    })
    await fetchMe()
    await refresh()
    void pollIfGenerating()
  } catch (caught: unknown) {
    errorMessage.value = fetchErrorMessage(caught, 'Could not start generation')
    await fetchMe()
  } finally {
    starting.value = false
  }
}

async function onGenerateComplete() {
  await refresh()
}

function fileExt(url: string, fallback: string) {
  const clean = url.split('?')[0] || ''
  const match = clean.match(/\.(jpg|jpeg|png|webp)$/i)
  return match?.[1]?.toLowerCase() || fallback
}

async function downloadOriginal() {
  if (!project.value?.sourceUrl) return
  const ext = fileExt(project.value.sourceUrl, 'jpg')
  await downloadImage(project.value.sourceUrl, `gogospace-original.${ext}`)
}

async function downloadResult() {
  if (!heroUrl.value) return
  const style = (project.value?.style || 'design').toLowerCase().replace(/\s+/g, '-')
  const ext = fileExt(heroUrl.value, 'png')
  const version = history.value.findIndex((item) => item.id === selectedResult.value?.id) + 1
  const suffix = version > 0 ? `-v${version}` : ''
  await downloadImage(heroUrl.value, `gogospace-${style}${suffix}.${ext}`)
}

onBeforeUnmount(() => {
  if (pollTimer) clearTimeout(pollTimer)
})
</script>

<template>
  <main class="dashboard-page" :class="{ 'is-immersive': immersive }">
    <header v-if="!immersive" class="dashboard-result-head">
      <div class="dashboard-page-header">
        <p class="dashboard-eyebrow">Dashboard</p>
        <h1 class="dashboard-page-title">
          {{ project?.style || 'Your space' }}
        </h1>
        <p class="dashboard-page-desc">
          {{
            project?.status === 'completed'
              ? 'Your redesign is ready. Click an image to download it, browse earlier versions, or refine for 1 credit.'
              : 'Pick a style and start a redesign for 1 credit.'
          }}
        </p>
      </div>

      <button
        v-if="project?.sourceUrl"
        type="button"
        class="dashboard-original-thumb"
        title="Download original photo"
        @click="downloadOriginal"
      >
        <img :src="project.sourceUrl" alt="Original space">
      </button>
    </header>

    <p v-if="errorMessage && !immersive" class="dashboard-alert" role="alert">
      {{ errorMessage }}
    </p>
    <p v-else-if="error" class="dashboard-alert" role="alert">
      This project could not be loaded.
    </p>

    <div v-if="pending && !project" class="dashboard-empty">
      <p>Loading project…</p>
    </div>

    <DesignGeneration
      v-else-if="project?.status === 'generating'"
      :image-src="heroUrl || project.resultUrl || project.sourceUrl || ''"
      :selected-style="selectedStyle"
      :aspect-ratio="project.aspectRatio"
      :done="jobComplete"
      @complete="onGenerateComplete"
    />

    <div v-else-if="project?.status === 'completed' && heroUrl">
      <button
        type="button"
        class="dashboard-result-hero"
        title="Download redesign"
        @click="downloadResult"
      >
        <img :src="heroUrl" :alt="`${project.style || 'Generated'} redesign`">
      </button>

      <div v-if="history.length > 1" class="dashboard-history">
        <p class="dashboard-refine-label">Version history</p>
        <div class="dashboard-history-row">
          <button
            v-for="(item, index) in history"
            :key="item.id"
            type="button"
            class="dashboard-history-thumb"
            :class="{ 'is-active': item.id === selectedResult?.id }"
            :title="item.instruction || `Version ${index + 1}`"
            @click="selectedResultId = item.id"
          >
            <img :src="item.url!" :alt="`Version ${index + 1}`">
            <span class="dashboard-history-index">{{ index + 1 }}</span>
          </button>
        </div>
        <p v-if="selectedResult?.instruction" class="dashboard-history-note">
          {{ selectedResult.instruction }}
        </p>
      </div>

      <form class="dashboard-refine" @submit.prevent="startRefine">
        <label class="dashboard-refine-label" for="refine-instruction">
          Fine-tune this design
        </label>
        <textarea
          id="refine-instruction"
          v-model="instruction"
          class="auth-field dashboard-refine-field"
          rows="4"
          :maxlength="maxInstruction"
          :disabled="starting || credits < 1"
          placeholder="e.g. Make the sofa forest green and add a plant by the window"
        />
        <div class="dashboard-refine-row">
          <button
            type="submit"
            class="btn btn-primary dashboard-refine-submit"
            :disabled="!canRefine"
          >
            {{ starting ? 'Starting…' : 'Refine · 1 coin' }}
          </button>
          <p v-if="credits < 1" class="dashboard-refine-hint">
            You need 1 credit to refine.
            <NuxtLink to="/dashboard/payments">Get credits</NuxtLink>
          </p>
          <p v-else class="dashboard-refine-hint">
            One credit is used when refinement starts.
          </p>
        </div>
      </form>
    </div>

    <div v-else-if="project">
      <p v-if="project.status === 'failed'" class="dashboard-alert" role="alert">
        {{ project.errorMessage || 'Generation failed. Your credit was returned.' }}
      </p>
      <DesignStylePicker
        v-model="selectedStyle"
        :preview-image="project.sourceUrl || ''"
        :credits="credits"
        :pending="starting"
        class="mt-8"
        @start="startGenerate"
      />
    </div>
  </main>
</template>
