import { isDesignStyle, type DesignStyleName } from '#shared/design-styles'
import { generateRestyleImage } from '../../../utils/openrouter'
import {
  PROJECT_IMAGES_BUCKET,
  deductCredit,
  fetchProject,
  mimeFromPath,
  refundCredit,
  resultExtension,
  toPublicProject,
  updateProject,
} from '../../../utils/projects'

type GenerateBody = {
  style?: string
}

async function downloadSourceDataUrl(sourcePath: string) {
  const supabase = useServiceClient()
  const { data, error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .download(sourcePath)

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load source image',
    })
  }

  const buffer = Buffer.from(await data.arrayBuffer())
  const mime = mimeFromPath(sourcePath)
  return `data:${mime};base64,${buffer.toString('base64')}`
}

async function runGenerationJob(input: {
  projectId: string
  userId: string
  style: DesignStyleName
  aspectRatio: string
  sourcePath: string
}) {
  try {
    const sourceDataUrl = await downloadSourceDataUrl(input.sourcePath)
    const generated = await generateRestyleImage({
      style: input.style,
      aspectRatio: input.aspectRatio,
      sourceDataUrl,
    })

    const ext = resultExtension(generated.mediaType)
    const resultPath = `${input.userId}/${input.projectId}/result.${ext}`
    const supabase = useServiceClient()
    const { error: uploadError } = await supabase.storage
      .from(PROJECT_IMAGES_BUCKET)
      .upload(resultPath, generated.bytes, {
        contentType: generated.mediaType || 'image/png',
        upsert: true,
      })

    if (uploadError) {
      throw new Error('Failed to store generated image')
    }

    await updateProject(input.projectId, {
      status: 'completed',
      result_path: resultPath,
      error_message: null,
    })
  } catch (error) {
    const message =
      error && typeof error === 'object' && 'statusMessage' in error
        ? String((error as { statusMessage?: string }).statusMessage)
        : 'Generation failed'

    try {
      await updateProject(input.projectId, {
        status: 'failed',
        error_message: message,
      })
    } catch (updateError) {
      console.error('Failed to mark project as failed', updateError)
    }

    await refundCredit(input.userId)
  }
}

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw notFound('Project not found')
  }

  const body = await readBody<GenerateBody>(event)
  const style = body.style?.trim()
  if (!style || !isDesignStyle(style)) {
    throw badRequest('Choose a valid design style')
  }

  const project = await fetchProject(id, session.user.id)
  if (!project) {
    throw notFound('Project not found')
  }

  if (project.status === 'generating') {
    throw conflict('This project is already generating')
  }

  if (project.status === 'completed') {
    setResponseStatus(event, 200)
    return {
      credits: (await fetchProfile(session.user.id))?.credits ?? 0,
      project: await toPublicProject(project),
    }
  }

  if (project.status !== 'uploaded' && project.status !== 'failed') {
    throw badRequest('This project cannot be generated')
  }

  if (!useRuntimeConfig().openrouterApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'OpenRouter is not configured. Set NUXT_OPENROUTER_API_KEY.',
    })
  }

  const credits = await deductCredit(session.user.id)

  await updateProject(id, {
    style,
    status: 'generating',
    error_message: null,
  })

  setResponseStatus(event, 202)
  void runGenerationJob({
    projectId: id,
    userId: session.user.id,
    style,
    aspectRatio: project.aspect_ratio,
    sourcePath: project.source_path,
  })

  return { credits }
})
