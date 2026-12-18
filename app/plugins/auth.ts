export default defineNuxtPlugin(async () => {
  const { ready, fetchMe } = useAuth()
  if (!ready.value) {
    await fetchMe()
  }
})
