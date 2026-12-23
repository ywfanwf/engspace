import { promptForRefine, promptForStyle, type DesignStyleName } from '#shared/design-styles'

const OPENROUTER_IMAGES_URL = 'https://openrouter.ai/api/v1/images'
const MODEL = 'x-ai/grok-imagine-image-2.0'

type OpenRouterImage = {
  url?: string
  b64_json?: string
  media_type?: string
}

type OpenRouterImageResponse = {
  data?: OpenRouterImage[]
  error?: { message?: string; code?: number }
}

function requireOpenRouterKey() {
  const key = useRuntimeConfig().openrouterApiKey
  if (!key) {
    throw createError({
      statusCode: 500,
      statusMessage: 'OpenRouter is not configured. Set NUXT_OPENROUTER_API_KEY.',
    })
  }
  return key
}

export async function generateRestyleImage(input: {
  style: DesignStyleName
  aspectRatio: string
  sourceDataUrl: string
  instruction?: string
}): Promise<{ bytes: Buffer; mediaType: string }> {
  const apiKey = requireOpenRouterKey()
  const siteUrl = useRuntimeConfig().public.siteUrl || 'http://localhost:3000'
  const instruction = input.instruction?.trim()
  const prompt = instruction
    ? promptForRefine(input.style, instruction)
    : promptForStyle(input.style)

  logApiCall('openrouter', {
    model: MODEL,
    aspectRatio: input.aspectRatio,
    refine: Boolean(instruction),
  })

  const response = await loggedFetch('openrouter', OPENROUTER_IMAGES_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': siteUrl,
      'X-Title': 'GoGoSpace',
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      n: 1,
      resolution: '1K',
      aspect_ratio: input.aspectRatio,
      response_format: 'b64_json',
      input_references: [
        {
          type: 'image_url',
          image_url: { url: input.sourceDataUrl },
        },
      ],
    }),
    signal: AbortSignal.timeout(180_000),
  })

  const payload = (await response.json()) as OpenRouterImageResponse

  if (!response.ok) {
    logApiError('openrouter', payload.error?.message || 'Image generation failed', {
      status: response.status,
      code: payload.error?.code,
    })
    throw createError({
      statusCode: 502,
      statusMessage: payload.error?.message || 'Image generation failed',
    })
  }

  const image = payload.data?.[0]
  if (!image) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Image generation returned no data',
    })
  }

  if (image.b64_json) {
    return {
      bytes: Buffer.from(image.b64_json, 'base64'),
      mediaType: image.media_type || 'image/png',
    }
  }

  if (image.url) {
    const download = await loggedFetch('openrouter-download', image.url, {
      signal: AbortSignal.timeout(60_000),
    })
    if (!download.ok) {
      throw createError({
        statusCode: 502,
        statusMessage: 'Failed to download generated image',
      })
    }
    return {
      bytes: Buffer.from(await download.arrayBuffer()),
      mediaType: image.media_type || download.headers.get('content-type') || 'image/png',
    }
  }

  throw createError({
    statusCode: 502,
    statusMessage: 'Image generation returned an empty result',
  })
}
