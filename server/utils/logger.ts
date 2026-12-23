const SENSITIVE_QUERY_KEYS = new Set([
  'apikey',
  'api_key',
  'access_token',
  'refresh_token',
  'token',
  'token_hash',
  'authorization',
])

export function isTestEnv() {
  const appEnv = String(
    useRuntimeConfig().appEnv || process.env.NUXT_APP_ENV || process.env.APP_ENV || '',
  )
    .trim()
    .toLowerCase()

  return appEnv === 'test'
}

export function redactUrl(value: string) {
  try {
    const url = new URL(value)
    for (const key of [...url.searchParams.keys()]) {
      if (SENSITIVE_QUERY_KEYS.has(key.toLowerCase())) {
        url.searchParams.set(key, '[redacted]')
      }
    }
    return `${url.origin}${url.pathname}${url.search}`
  } catch {
    return value
  }
}

export function logApiCall(scope: string, details?: Record<string, unknown>) {
  if (!isTestEnv()) return
  if (details) {
    console.log(`[api:${scope}]`, details)
    return
  }
  console.log(`[api:${scope}]`)
}

export function logApiError(scope: string, error: unknown, details?: Record<string, unknown>) {
  if (!isTestEnv()) return
  if (details) {
    console.error(`[api:${scope}]`, details, serializeError(error))
    return
  }
  console.error(`[api:${scope}]`, serializeError(error))
}

export async function loggedFetch(
  scope: string,
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  const method = (
    init?.method ||
    (typeof Request !== 'undefined' && input instanceof Request ? input.method : 'GET')
  ).toUpperCase()
  const url = redactUrl(requestUrl(input))
  const started = Date.now()

  logApiCall(scope, { method, url })

  try {
    const response = await fetch(input, init)
    const durationMs = Date.now() - started
    const details = { method, url, status: response.status, durationMs }

    if (!response.ok) {
      let body: unknown
      try {
        body = await response.clone().text()
      } catch {
        body = undefined
      }
      logApiError(scope, 'request failed', { ...details, body: truncate(body) })
    } else {
      logApiCall(scope, details)
    }

    return response
  } catch (error) {
    logApiError(scope, error, { method, url, durationMs: Date.now() - started })
    throw error
  }
}

function requestUrl(input: RequestInfo | URL) {
  if (typeof input === 'string') return input
  if (input instanceof URL) return input.href
  return input.url
}

function serializeError(error: unknown) {
  if (error instanceof Error) {
    const record = error as Error & { statusCode?: number; statusMessage?: string; data?: unknown }
    const statusCode = record.statusCode
    return {
      name: error.name,
      message: error.message,
      statusCode,
      statusMessage: record.statusMessage,
      data: record.data,
      ...(statusCode && statusCode < 500 ? {} : { stack: error.stack }),
    }
  }

  if (error && typeof error === 'object') {
    const record = error as Record<string, unknown>
    return {
      statusCode: record.statusCode,
      statusMessage: record.statusMessage,
      message: record.message,
      data: record.data,
    }
  }

  return error
}

function truncate(value: unknown, max = 2000) {
  if (typeof value !== 'string') return value
  if (value.length <= max) return value
  return `${value.slice(0, max)}…`
}
