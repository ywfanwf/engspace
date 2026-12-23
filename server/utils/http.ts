export function badRequest(message: string) {
  return createError({
    statusCode: 400,
    statusMessage: message,
  })
}

export function unauthorized(message = 'Unauthorized') {
  return createError({
    statusCode: 401,
    statusMessage: message,
  })
}

export function paymentRequired(message = 'Not enough credits') {
  return createError({
    statusCode: 402,
    statusMessage: message,
  })
}

export function notFound(message = 'Not found') {
  return createError({
    statusCode: 404,
    statusMessage: message,
  })
}

export function conflict(message: string) {
  return createError({
    statusCode: 409,
    statusMessage: message,
  })
}

export function toPublicUser(user: { id: string; email?: string | null }) {
  return {
    id: user.id,
    email: user.email ?? null,
  }
}

export type PublicProfile = {
  id: string
  email: string
  credits: number
}

export async function fetchProfile(userId: string): Promise<PublicProfile | null> {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, credits')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load profile',
    })
  }

  return data
}
