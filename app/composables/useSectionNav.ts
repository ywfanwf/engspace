export function useSectionNav() {
  const route = useRoute()
  const mobileNavOpen = useState('mobile-nav-open', () => false)

  async function scrollToSection(id: string) {
    mobileNavOpen.value = false

    if (route.path !== '/') {
      await navigateTo({ path: '/', hash: `#${id}` })
      return
    }

    await nextTick()
    const el = document.getElementById(id)
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return {
    mobileNavOpen,
    scrollToSection,
  }
}
