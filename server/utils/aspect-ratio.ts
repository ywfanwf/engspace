export const GROK_ASPECT_RATIOS = [
  '1:1',
  '3:4',
  '4:3',
  '9:16',
  '16:9',
  '2:3',
  '3:2',
  '9:19.5',
  '19.5:9',
  '9:20',
  '20:9',
  '1:2',
  '2:1',
  '21:9',
  '5:2',
] as const

export type GrokAspectRatio = (typeof GROK_ASPECT_RATIOS)[number]

function ratioValue(ratio: string) {
  const [width, height] = ratio.split(':').map(Number)
  if (!width || !height) return 1
  return width / height
}

export function closestAspectRatio(width: number, height: number): GrokAspectRatio {
  const source = width / Math.max(height, 1)
  let best: GrokAspectRatio = '1:1'
  let bestDiff = Number.POSITIVE_INFINITY

  for (const ratio of GROK_ASPECT_RATIOS) {
    const diff = Math.abs(source - ratioValue(ratio))
    if (diff < bestDiff) {
      bestDiff = diff
      best = ratio
    }
  }

  return best
}

export function cssAspectRatio(ratio: string) {
  const [width, height] = ratio.split(':')
  if (!width || !height) return '4 / 3'
  return `${width} / ${height}`
}
