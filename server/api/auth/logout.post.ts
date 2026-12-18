export default defineEventHandler(async (event) => {
  const accessToken = getCookie(event, ACCESS_COOKIE)

  if (accessToken) {
    try {
      const supabase = useUserClient(accessToken)
      await supabase.auth.signOut()
    } catch {
      // Best-effort sign-out; always clear cookies below.
    }
  }

  clearAuthCookies(event)
  return { ok: true }
})
