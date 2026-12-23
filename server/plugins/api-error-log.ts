export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('error', (error, context) => {
    if (!isTestEnv()) return

    const path = context.event ? getRequestURL(context.event).pathname : undefined
    if (path && !path.startsWith('/api/')) return

    const statusCode =
      error && typeof error === 'object' && 'statusCode' in error
        ? Number((error as { statusCode?: number }).statusCode)
        : undefined

    logApiError('error', error, {
      method: context.event?.method,
      path,
      statusCode,
    })
  })
})
