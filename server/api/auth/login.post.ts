type LoginBody = {
  email?: string
  password?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<LoginBody>(event)
  const email = body.email?.trim().toLowerCase()
  const password = body.password

  if (!email || !password) {
    throw badRequest('Email and password are required')
  }

  const supabase = useAnonClient()
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error || !data.session || !data.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password',
    })
  }

  setAuthCookies(event, data.session)

  const profile = await fetchProfile(data.user.id)
  if (!profile) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Profile not found for this account',
    })
  }

  return {
    user: toPublicUser(data.user),
    profile,
  }
})
