export type ProjectStatus = 'uploaded' | 'generating' | 'completed' | 'failed'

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

export type CreatedProject = {
  id: string
  aspectRatio: string
  sourceWidth: number
  sourceHeight: number
  sourceUrl: string | null
}

export function cssAspectRatio(ratio: string | null | undefined) {
  if (!ratio) return '4 / 3'
  const [width, height] = ratio.split(':')
  if (!width || !height) return '4 / 3'
  return `${width} / ${height}`
}

export function formatRelativeTime(iso: string) {
  const delta = Date.now() - new Date(iso).getTime()
  const minutes = Math.round(delta / 60_000)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`

  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`

  const days = Math.round(hours / 24)
  if (days < 14) return `${days} day${days === 1 ? '' : 's'} ago`

  return new Date(iso).toLocaleDateString()
}
