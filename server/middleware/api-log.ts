export default defineEventHandler((event) => {
  if (!isTestEnv()) return

  const path = getRequestURL(event).pathname
  if (!path.startsWith('/api/')) return

  const started = Date.now()
  const method = event.method
  logApiCall('request', { method, path })

  event.node.res.once('finish', () => {
    const status = event.node.res.statusCode
    const details = {
      method,
      path,
      status,
      durationMs: Date.now() - started,
    }

    if (status >= 400) {
      logApiError('response', `${method} ${path} failed`, details)
      return
    }

    logApiCall('response', details)
  })
})
