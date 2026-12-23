<script setup lang="ts">
import type { DesignStyleName } from '#shared/design-styles'
import { DESIGN_STYLE_NAMES } from '#shared/design-styles'
import type { CreatedProject, PublicProject } from '~/utils/project'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

useHead({
  title: 'New Project — GoGoSpace',
})

const { profile, fetchMe } = useAuth()
const { takePendingFile } = usePendingUpload()

const step = ref<'upload' | 'style' | 'scan' | 'generate'>('upload')
const fileInput = ref<HTMLInputElement | null>(null)
const localPreview = ref('')
const uploading = ref(false)
const starting = ref(false)
const errorMessage = ref('')
const jobComplete = ref(false)
const selectedStyle = ref<DesignStyleName>(DESIGN_STYLE_NAMES[0])
const project = ref<CreatedProject | null>(null)

const credits = computed(() => profile.value?.credits ?? 0)
const previewImage = computed(() => localPreview.value || project.value?.sourceUrl || '')
const immersive = computed(() => step.value === 'scan' || step.value === 'generate')

let pollTimer: ReturnType<typeof setTimeout> | null = null
let objectUrl = ''

function clearObjectUrl() {
  if (objectUrl) {
    URL.revokeObjectURL(objectUrl)
    objectUrl = ''
  }
}

function openPicker() {
  fileInput.value?.click()
}

function setLocalFile(file: File) {
  clearObjectUrl()
  objectUrl = URL.createObjectURL(file)
  localPreview.value = objectUrl
}

async function uploadFile(file: File) {
  errorMessage.value = ''
  uploading.value = true
  setLocalFile(file)

  try {
    const form = new FormData()
    form.append('file', file)
    const created = await $fetch<CreatedProject>('/api/projects', {
      method: 'POST',
      body: form,
    })
    project.value = created
    step.value = 'style'
  } catch (error: unknown) {
    errorMessage.value = fetchErrorMessage(error, 'Could not upload that image')
  } finally {
    uploading.value = false
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void uploadFile(file)
}

function onDrop(event: DragEvent) {
  const file = event.dataTransfer?.files?.[0]
  if (file) void uploadFile(file)
}

function fetchErrorMessage(error: unknown, fallback: string) {
  const err = error as {
    statusMessage?: string
    statusCode?: number
    data?: { statusMessage?: string; message?: string }
  }
  if (err?.statusCode === 402) return 'Not enough credits'
  return err?.data?.statusMessage || err?.data?.message || err?.statusMessage || fallback
}

async function pollProject(id: string) {
  try {
    const data = await $fetch<PublicProject>(`/api/projects/${id}`)
    if (data.status === 'completed') {
      jobComplete.value = true
      return
    }
    if (data.status === 'failed') {
      errorMessage.value = data.errorMessage || 'Generation failed. Your credit was returned.'
      step.value = 'style'
      jobComplete.value = false
      await fetchMe()
      return
    }
  } catch {
    errorMessage.value = 'Could not check generation status'
    step.value = 'style'
    return
  }

  pollTimer = setTimeout(() => {
    void pollProject(id)
  }, 2000)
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
    step.value = 'scan'
    void pollProject(project.value.id)
  } catch (error: unknown) {
    errorMessage.value = fetchErrorMessage(error, 'Could not start generation')
    await fetchMe()
  } finally {
    starting.value = false
  }
}

function onScanComplete() {
  if (step.value !== 'scan') return
  step.value = 'generate'
}

async function onGenerateComplete() {
  if (!project.value) return
  await navigateTo(`/dashboard/projects/${project.value.id}`)
}

onMounted(() => {
  const pending = takePendingFile()
  if (pending) void uploadFile(pending)
})

onBeforeUnmount(() => {
  if (pollTimer) clearTimeout(pollTimer)
  clearObjectUrl()
})
</script>

<template>
  <main class="dashboard-page" :class="{ 'is-immersive': immersive }">
    <header v-if="!immersive" class="dashboard-page-header">
      <p class="dashboard-eyebrow">Dashboard</p>
      <h1 class="dashboard-page-title">New Project</h1>
      <p class="dashboard-page-desc">
        Upload a space photo, pick a style, and start a redesign for 1 credit.
      </p>
    </header>

    <p v-if="errorMessage && !immersive" class="dashboard-alert" role="alert">
      {{ errorMessage }}
    </p>

    <div
      v-if="step === 'upload'"
      class="dashboard-empty dashboard-dropzone"
      @dragover.prevent
      @drop.prevent="onDrop"
    >
      <input
        ref="fileInput"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        class="hidden"
        @change="onFileChange"
      >
      <p v-if="uploading">Uploading your space…</p>
      <p v-else>Drop a room photo here, or choose a JPEG, PNG, or WebP file.</p>
      <button
        type="button"
        class="btn btn-primary mt-5"
        :disabled="uploading"
        @click="openPicker"
      >
        {{ uploading ? 'Uploading…' : 'Upload photo' }}
      </button>
    </div>

    <DesignStylePicker
      v-else-if="step === 'style'"
      v-model="selectedStyle"
      :preview-image="previewImage"
      :credits="credits"
      :pending="starting"
      class="mt-8"
      @start="startGenerate"
    />

    <div v-else-if="step === 'scan'" class="dashboard-scan">
      <SpaceScan
        :image-src="previewImage"
        :aspect-ratio="project?.aspectRatio"
        :looping="false"
        @complete="onScanComplete"
      />
    </div>

    <DesignGeneration
      v-else
      :image-src="previewImage"
      :selected-style="selectedStyle"
      :aspect-ratio="project?.aspectRatio"
      :done="jobComplete"
      @complete="onGenerateComplete"
    />
  </main>
</template>
