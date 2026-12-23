import { isDesignStyle, type DesignStyleName } from '#shared/design-styles'
import { generateRestyleImage } from '../../../utils/openrouter'
import {
  deductCredit,
  downloadStorageDataUrl,
  fetchProject,
  fetchProjectResult,
  refundCredit,
  storeGeneratedResult,
  updateProject,
} from '../../../utils/projects'

export const MAX_REFINE_INSTRUCTION = 600

type RefineBody = {
  instruction?: string
  fromResultId?: string
}

function sanitizeInstruction(value: unknown) {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim()
}

async function runRefineJob(input: {
  projectId: string
  userId: string
  style: DesignStyleName
  aspectRatio: string
  resultPath: string
  instruction: string
}) {
  try {
    const resultDataUrl = await downloadStorageDataUrl(input.resultPath)
    const generated = await generateRestyleImage({
      style: input.style,
      aspectRatio: input.aspectRatio,
      sourceDataUrl: resultDataUrl,
      instruction: input.instruction,
    })

    await storeGeneratedResult({
      userId: input.userId,
      projectId: input.projectId,
      bytes: generated.bytes,
      mediaType: generated.mediaType,
      instruction: input.instruction,
    })
  } catch (error) {
    logApiError('refine', error, { projectId: input.projectId })
    const message =
      error && typeof error === 'object' && 'statusMessage' in error
        ? String((error as { statusMessage?: string }).statusMessage)
        : 'Refinement failed'

    try {
      await updateProject(input.projectId, {
        status: 'completed',
        error_message: message,
      })
    } catch (updateError) {
      console.error('Failed to restore project after refine error', updateError)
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

  const body = await readBody<RefineBody>(event)
  const instruction = sanitizeInstruction(body.instruction)
  if (!instruction) {
    throw badRequest('Describe how you want to refine this design')
  }
  if (instruction.length > MAX_REFINE_INSTRUCTION) {
    throw badRequest('Keep the instruction under 600 characters')
  }

  const project = await fetchProject(id, session.user.id)
  if (!project) {
    throw notFound('Project not found')
  }

  if (project.status === 'generating') {
    throw conflict('This project is already generating')
  }

  if (project.status !== 'completed' || !project.result_path) {
    throw badRequest('Generate a design before refining it')
  }

  const fromResultId = typeof body.fromResultId === 'string' ? body.fromResultId.trim() : ''
  let sourcePath = project.result_path
  if (fromResultId) {
    const version = await fetchProjectResult(fromResultId, id)
    if (!version) {
      throw badRequest('That version was not found')
    }
    sourcePath = version.path
  }

  const style = project.style?.trim()
  if (!style || !isDesignStyle(style)) {
    throw badRequest('This project is missing a design style')
  }

  if (!useRuntimeConfig().openrouterApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'OpenRouter is not configured. Set NUXT_OPENROUTER_API_KEY.',
    })
  }

  const credits = await deductCredit(session.user.id)

  await updateProject(id, {
    status: 'generating',
    error_message: null,
  })

  setResponseStatus(event, 202)
  void runRefineJob({
    projectId: id,
    userId: session.user.id,
    style,
    aspectRatio: project.aspect_ratio,
    resultPath: sourcePath,
    instruction,
  })

  return { credits }
})
