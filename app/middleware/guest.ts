export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, ready, fetchMe } = useAuth()

  if (!ready.value) {
    await fetchMe()
  }

  if (loggedIn.value) {
    return navigateTo('/dashboard')
  }
})
