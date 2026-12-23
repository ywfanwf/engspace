type ForgotPasswordBody = {
  email?: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const GENERIC_OK = {
  ok: true,
  message: 'If an account exists for that email, we sent a reset link.',
}

export default defineEventHandler(async (event) => {
  const body = await readBody<ForgotPasswordBody>(event)
  const email = body.email?.trim().toLowerCase()

  if (!email || !EMAIL_PATTERN.test(email)) {
    throw badRequest('Enter a valid email address')
  }

  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (tooManyRequests(`forgot:${ip}:${email}`)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many reset requests. Try again in a few minutes.',
    })
  }

  requireResendConfig()

  const supabase = useServiceClient()
  const { data, error } = await supabase.auth.admin.generateLink({
    type: 'recovery',
    email,
  })

  const tokenHash = data?.properties?.hashed_token
  if (error || !tokenHash) {
    // Do not reveal whether the account exists.
    return GENERIC_OK
  }

  const siteUrl = (useRuntimeConfig().public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
  const resetUrl = `${siteUrl}/reset-password?token_hash=${encodeURIComponent(tokenHash)}&type=recovery`
  const emailContent = passwordResetEmail(resetUrl)

  await sendResendEmail({
    to: email,
    ...emailContent,
  })

  return GENERIC_OK
})
