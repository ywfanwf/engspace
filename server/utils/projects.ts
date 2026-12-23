export const PROJECT_IMAGES_BUCKET = 'project-images'
export const SIGNED_URL_TTL = 60 * 60
export const MAX_UPLOAD_BYTES = 8 * 1024 * 1024

export const PROJECT_STATUSES = ['uploaded', 'generating', 'completed', 'failed'] as const
export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

export type ProjectRow = {
  id: string
  user_id: string
  style: string | null
  status: ProjectStatus
  aspect_ratio: string
  source_width: number
  source_height: number
  source_path: string
  result_path: string | null
  error_message: string | null
  created_at: string
  updated_at: string
}

export type ProjectResultRow = {
  id: string
  project_id: string
  path: string
  instruction: string | null
  created_at: string
}

export type PublicResultVersion = {
  id: string
  url: string | null
  instruction: string | null
  createdAt: string
}

export type PublicProject = {
  id: string
  style: string | null
  status: ProjectStatus
  aspectRatio: string
  sourceWidth: number
  sourceHeight: number
  sourceUrl: string | null
  resultUrl: string | null
  results?: PublicResultVersion[]
  errorMessage: string | null
  createdAt: string
  updatedAt: string
}

const PROJECT_SELECT =
  'id, user_id, style, status, aspect_ratio, source_width, source_height, source_path, result_path, error_message, created_at, updated_at'

export async function fetchProject(id: string, userId: string): Promise<ProjectRow | null> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load project',
    })
  }

  return data as ProjectRow | null
}

export async function listProjects(userId: string): Promise<ProjectRow[]> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('projects')
    .select(PROJECT_SELECT)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load projects',
    })
  }

  return (data ?? []) as ProjectRow[]
}

export async function signStoragePath(path: string | null): Promise<string | null> {
  if (!path) return null
  const supabase = useServiceClient()
  const { data, error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL)

  if (error || !data?.signedUrl) {
    return null
  }

  return data.signedUrl
}

export async function listProjectResults(projectId: string): Promise<ProjectResultRow[]> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('project_results')
    .select('id, project_id, path, instruction, created_at')
    .eq('project_id', projectId)
    .order('created_at', { ascending: true })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load project history',
    })
  }

  return (data ?? []) as ProjectResultRow[]
}

export async function fetchProjectResult(
  resultId: string,
  projectId: string,
): Promise<ProjectResultRow | null> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('project_results')
    .select('id, project_id, path, instruction, created_at')
    .eq('id', resultId)
    .eq('project_id', projectId)
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load project version',
    })
  }

  return data as ProjectResultRow | null
}

export async function insertProjectResult(input: {
  projectId: string
  path: string
  instruction: string | null
}): Promise<ProjectResultRow> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('project_results')
    .insert({
      project_id: input.projectId,
      path: input.path,
      instruction: input.instruction,
    })
    .select('id, project_id, path, instruction, created_at')
    .single()

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to save project version',
    })
  }

  return data as ProjectResultRow
}

export async function storeGeneratedResult(input: {
  userId: string
  projectId: string
  bytes: Buffer
  mediaType: string
  instruction: string | null
}): Promise<string> {
  const ext = resultExtension(input.mediaType)
  const resultPath = `${input.userId}/${input.projectId}/result-${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`
  const supabase = useServiceClient()
  const { error: uploadError } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(resultPath, input.bytes, {
      contentType: input.mediaType || 'image/png',
      upsert: false,
    })

  if (uploadError) {
    throw new Error('Failed to store generated image')
  }

  await insertProjectResult({
    projectId: input.projectId,
    path: resultPath,
    instruction: input.instruction,
  })

  await updateProject(input.projectId, {
    status: 'completed',
    result_path: resultPath,
    error_message: null,
  })

  return resultPath
}

export async function toPublicProject(
  row: ProjectRow,
  options?: { includeHistory?: boolean },
): Promise<PublicProject> {
  const history = options?.includeHistory ? await listProjectResults(row.id) : []
  const [sourceUrl, resultUrl, ...historyUrls] = await Promise.all([
    signStoragePath(row.source_path),
    signStoragePath(row.result_path),
    ...history.map((item) => signStoragePath(item.path)),
  ])

  return {
    id: row.id,
    style: row.style,
    status: row.status,
    aspectRatio: row.aspect_ratio,
    sourceWidth: row.source_width,
    sourceHeight: row.source_height,
    sourceUrl,
    resultUrl,
    results: options?.includeHistory
      ? history.map((item, index) => ({
          id: item.id,
          url: historyUrls[index] || null,
          instruction: item.instruction,
          createdAt: item.created_at,
        }))
      : undefined,
    errorMessage: row.error_message,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export async function updateProject(
  id: string,
  patch: Partial<{
    style: string | null
    status: ProjectStatus
    result_path: string | null
    error_message: string | null
  }>,
) {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('projects')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select(PROJECT_SELECT)
    .single()

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to update project',
    })
  }

  return data as ProjectRow
}

export async function deductCredit(userId: string): Promise<number> {
  const supabase = useServiceClient()
  const { data, error } = await supabase.rpc('deduct_credit', { p_user_id: userId })

  if (error) {
    if (error.message?.includes('INSUFFICIENT_CREDITS')) {
      throw createError({
        statusCode: 402,
        statusMessage: 'Not enough credits',
      })
    }
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to deduct credit',
    })
  }

  return data as number
}

export async function refundCredit(userId: string): Promise<number | null> {
  const supabase = useServiceClient()
  const { data, error } = await supabase.rpc('refund_credit', { p_user_id: userId })

  if (error) {
    console.error('Failed to refund credit', error.message)
    return null
  }

  return data as number
}

export function extensionForMime(mime: string) {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

export async function downloadStorageDataUrl(path: string) {
  const supabase = useServiceClient()
  const { data, error } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .download(path)

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load project image',
    })
  }

  const buffer = Buffer.from(await data.arrayBuffer())
  return `data:${mimeFromPath(path)};base64,${buffer.toString('base64')}`
}

export function mimeFromPath(path: string) {
  if (path.endsWith('.png')) return 'image/png'
  if (path.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg'
}

export function resultExtension(mediaType: string) {
  if (mediaType.includes('webp')) return 'webp'
  if (mediaType.includes('jpeg') || mediaType.includes('jpg')) return 'jpg'
  return 'png'
}
