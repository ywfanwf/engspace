type ResetPasswordBody = {
  tokenHash?: string
  password?: string
}

const MIN_PASSWORD_LENGTH = 8

export default defineEventHandler(async (event) => {
  const body = await readBody<ResetPasswordBody>(event)
  const tokenHash = body.tokenHash?.trim()
  const password = body.password ?? ''

  if (!tokenHash) {
    throw badRequest('This reset link is missing or invalid')
  }

  if (password.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  }

  const supabase = useAnonClient()
  const { data, error } = await supabase.auth.verifyOtp({
    type: 'recovery',
    token_hash: tokenHash,
  })

  if (error || !data.session || !data.user) {
    throw createError({
      statusCode: 400,
      statusMessage: 'This reset link is invalid or has expired',
    })
  }

  const { error: updateError } = await useServiceClient().auth.admin.updateUserById(data.user.id, {
    password,
  })

  if (updateError) {
    throw createError({
      statusCode: 400,
      statusMessage: updateError.message || 'Could not update password',
    })
  }

  const email = data.user.email
  if (!email) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Account email is missing',
    })
  }

  // Password changes invalidate the recovery session, so sign in again.
  const { data: signedIn, error: signInError } = await useAnonClient().auth.signInWithPassword({
    email,
    password,
  })

  if (signInError || !signedIn.session || !signedIn.user) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Password updated, but sign-in failed. Please log in.',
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
