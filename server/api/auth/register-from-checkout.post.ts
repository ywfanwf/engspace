type RegisterBody = {
  sessionId?: string
  password?: string
}

const MIN_PASSWORD_LENGTH = 8

export default defineEventHandler(async (event) => {
  const body = await readBody<RegisterBody>(event)
  const sessionId = body.sessionId?.trim()
  const password = body.password ?? ''

  if (!sessionId) {
    throw badRequest('Missing checkout session')
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (tooManyRequests(`register-checkout:${ip}:${sessionId}`, 8, 15 * 60 * 1000)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many account attempts. Try again in a few minutes.',
    })
  }

  const checkout = await retrievePaidCheckoutSession(sessionId)
  const fulfilled = await fulfillCheckoutSession(checkout)

  if (fulfilled.profile) {
    throw conflict('An account already exists for this email. Please log in.')
  }

  const supabase = useServiceClient()
  const { data: created, error: createErrorResult } = await supabase.auth.admin.createUser({
    email: fulfilled.email,
    password,
    email_confirm: true,
  })

  if (createErrorResult || !created.user) {
    const existing = await findProfileByEmail(fulfilled.email)
    if (existing) {
      throw conflict('An account already exists for this email. Please log in.')
    }

    throw createError({
      statusCode: 500,
      statusMessage: createErrorResult?.message || 'Could not create account',
    })
  }

  await claimPaidCheckoutForNewAccount(sessionId, created.user.id, fulfilled.email)

  const anon = useAnonClient()
  const { data: signedIn, error: signInError } = await anon.auth.signInWithPassword({
    email: fulfilled.email,
    password,
  })

  if (signInError || !signedIn.session || !signedIn.user) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Account created. Please log in to continue.',
    })
  }

  setAuthCookies(event, signedIn.session)

  const profile = await fetchProfile(signedIn.user.id)
  if (!profile) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Profile not found for this account',
    })
  }

  return {
    user: toPublicUser(signedIn.user),
    profile,
  }
})
