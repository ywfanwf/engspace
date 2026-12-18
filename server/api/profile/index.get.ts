export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const profile = await fetchProfile(session.user.id)

  if (!profile) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Profile not found for this account',
    })
  }

  return {
    email: profile.email,
    credits: profile.credits,
  }
})
