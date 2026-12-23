import { imageSize } from 'image-size'
import { randomUUID } from 'node:crypto'
import { closestAspectRatio } from '../../utils/aspect-ratio'
import {
  MAX_UPLOAD_BYTES,
  PROJECT_IMAGES_BUCKET,
  extensionForMime,
  signStoragePath,
} from '../../utils/projects'

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function mimeFromFilename(filename: string | undefined) {
  const lower = filename?.toLowerCase() ?? ''
  if (lower.endsWith('.png')) return 'image/png'
  if (lower.endsWith('.webp')) return 'image/webp'
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg'
  return ''
}

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const form = await readMultipartFormData(event)
  const filePart = form?.find((part) => part.name === 'file')

  if (!filePart?.data?.length) {
    throw badRequest('An image file is required')
  }

  if (filePart.data.length > MAX_UPLOAD_BYTES) {
    throw badRequest('Image must be 8MB or smaller')
  }

  const mime = (filePart.type || mimeFromFilename(filePart.filename)).toLowerCase()
  if (!ALLOWED_TYPES.has(mime)) {
    throw badRequest('Upload a JPEG, PNG, or WebP image')
  }

  let width = 0
  let height = 0
  try {
    const bytes = filePart.data instanceof Uint8Array
      ? filePart.data
      : new Uint8Array(filePart.data)
    const size = imageSize(bytes)
    width = size.width ?? 0
    height = size.height ?? 0
  } catch {
    throw badRequest('Could not read image dimensions')
  }

  if (!width || !height) {
    throw badRequest('Could not read image dimensions')
  }

  const projectId = randomUUID()
  const ext = extensionForMime(mime)
  const sourcePath = `${session.user.id}/${projectId}/source.${ext}`
  const aspectRatio = closestAspectRatio(width, height)
  const supabase = useServiceClient()

  const { error: uploadError } = await supabase.storage
    .from(PROJECT_IMAGES_BUCKET)
    .upload(sourcePath, filePart.data, {
      contentType: mime,
      upsert: false,
    })

  if (uploadError) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to store uploaded image',
    })
  }

  const { data, error } = await supabase
    .from('projects')
    .insert({
      id: projectId,
      user_id: session.user.id,
      status: 'uploaded',
      aspect_ratio: aspectRatio,
      source_width: width,
      source_height: height,
      source_path: sourcePath,
    })
    .select('id, aspect_ratio, source_width, source_height')
    .single()

  if (error || !data) {
    await supabase.storage.from(PROJECT_IMAGES_BUCKET).remove([sourcePath])
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create project',
    })
  }

  return {
    id: data.id,
    aspectRatio: data.aspect_ratio,
    sourceWidth: data.source_width,
    sourceHeight: data.source_height,
    sourceUrl: await signStoragePath(sourcePath),
  }
})
