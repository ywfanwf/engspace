import type { H3Event } from 'h3'
import type { Session, User } from '@supabase/supabase-js'

export const ACCESS_COOKIE = 'sb-access-token'
export const REFRESH_COOKIE = 'sb-refresh-token'

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30 // 30 days

function cookieOptions(event: H3Event) {
  const secure = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  }
}

export function setAuthCookies(event: H3Event, session: Session) {
  const opts = cookieOptions(event)
  setCookie(event, ACCESS_COOKIE, session.access_token, opts)
  setCookie(event, REFRESH_COOKIE, session.refresh_token, opts)
}

export function clearAuthCookies(event: H3Event) {
  deleteCookie(event, ACCESS_COOKIE, { path: '/' })
  deleteCookie(event, REFRESH_COOKIE, { path: '/' })
}

export async function getUserFromEvent(event: H3Event): Promise<{
  user: User
  accessToken: string
} | null> {
  const accessToken = getCookie(event, ACCESS_COOKIE)
  const refreshToken = getCookie(event, REFRESH_COOKIE)

  if (!accessToken && !refreshToken) {
    return null
  }

  const supabase = useAnonClient()

  if (accessToken) {
    const { data, error } = await supabase.auth.getUser(accessToken)
    if (!error && data.user) {
      return { user: data.user, accessToken }
    }
  }

  if (!refreshToken) {
    clearAuthCookies(event)
    return null
  }

  const { data, error } = await supabase.auth.refreshSession({
    refresh_token: refreshToken,
  })

  if (error || !data.session || !data.user) {
    clearAuthCookies(event)
    return null
  }

  setAuthCookies(event, data.session)
  return {
    user: data.user,
    accessToken: data.session.access_token,
  }
}

export async function requireUser(event: H3Event) {
  const session = await getUserFromEvent(event)
  if (!session) {
    throw unauthorized()
  }
  return session
}
