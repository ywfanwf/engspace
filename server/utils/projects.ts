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

export type PublicProject = {
  id: string
  style: string | null
  status: ProjectStatus
  aspectRatio: string
  sourceWidth: number
  sourceHeight: number
  sourceUrl: string | null
  resultUrl: string | null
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

export async function toPublicProject(row: ProjectRow): Promise<PublicProject> {
  const [sourceUrl, resultUrl] = await Promise.all([
    signStoragePath(row.source_path),
    signStoragePath(row.result_path),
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
