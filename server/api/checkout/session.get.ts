export default defineEventHandler(async (event) => {
  const sessionId = String(getQuery(event).session_id || '').trim()
  if (!sessionId) {
    throw badRequest('Missing checkout session')
  }

  return checkoutAccountState(sessionId)
})
