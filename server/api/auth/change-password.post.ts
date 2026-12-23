type ChangePasswordBody = {
  currentPassword?: string
  newPassword?: string
}

const MIN_PASSWORD_LENGTH = 8

export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const body = await readBody<ChangePasswordBody>(event)
  const currentPassword = body.currentPassword ?? ''
  const newPassword = body.newPassword ?? ''

  if (!currentPassword || !newPassword) {
    throw badRequest('Current password and new password are required')
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw badRequest(`Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  }

  if (newPassword === currentPassword) {
    throw badRequest('New password must be different from the current password')
  }

  const email = session.user.email
  if (!email) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Account email is missing',
    })
  }

  const { error: verifyError } = await useAnonClient().auth.signInWithPassword({
    email,
    password: currentPassword,
  })

  if (verifyError) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Current password is incorrect',
    })
  }

  const { error: updateError } = await useServiceClient().auth.admin.updateUserById(session.user.id, {
    password: newPassword,
  })

  if (updateError) {
    throw createError({
      statusCode: 400,
      statusMessage: updateError.message || 'Could not update password',
    })
  }

  // Password changes invalidate the current session, so sign in again.
  const { data: signedIn, error: signInError } = await useAnonClient().auth.signInWithPassword({
    email,
    password: newPassword,
  })

  if (signInError || !signedIn.session || !signedIn.user) {
    clearAuthCookies(event)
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
