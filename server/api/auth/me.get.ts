export default defineEventHandler(async (event) => {
  const session = await getUserFromEvent(event)
  if (!session) {
    throw unauthorized()
  }

  const profile = await fetchProfile(session.user.id)
  if (!profile) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Profile not found for this account',
    })
  }

  return {
    user: toPublicUser(session.user),
    profile,
  }
})
