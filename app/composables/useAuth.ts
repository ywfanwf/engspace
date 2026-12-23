export type AuthUser = {
  id: string
  email: string | null
}

export type AuthProfile = {
  id: string
  email: string
  credits: number
}

type AuthPayload = {
  user: AuthUser
  profile: AuthProfile
}

export function useAuth() {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const profile = useState<AuthProfile | null>('auth-profile', () => null)
  const ready = useState<boolean>('auth-ready', () => false)
  const pending = useState<boolean>('auth-pending', () => false)

  const loggedIn = computed(() => !!user.value)

  function applySession(payload: AuthPayload | null) {
    user.value = payload?.user ?? null
    profile.value = payload?.profile ?? null
  }

  async function fetchMe() {
    pending.value = true
    try {
      // useRequestFetch forwards cookies during SSR so refresh keeps the session
      const requestFetch = useRequestFetch()
      const data = await requestFetch<AuthPayload>('/api/auth/me')
      applySession(data)
      return data
    } catch {
      applySession(null)
      return null
    } finally {
      pending.value = false
      ready.value = true
    }
  }

  async function login(email: string, password: string) {
    pending.value = true
    try {
      const data = await $fetch<AuthPayload>('/api/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      applySession(data)
      ready.value = true
      return data
    } finally {
      pending.value = false
    }
  }

  async function registerFromCheckout(sessionId: string, password: string) {
    pending.value = true
    try {
      const data = await $fetch<AuthPayload>('/api/auth/register-from-checkout', {
        method: 'POST',
        body: { sessionId, password },
      })
      applySession(data)
      ready.value = true
      return data
    } finally {
      pending.value = false
    }
  }

  async function logout() {
    pending.value = true
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
    } finally {
      applySession(null)
      pending.value = false
      ready.value = true
    }
  }

  async function requestPasswordReset(email: string) {
    pending.value = true
    try {
      return await $fetch<{ ok: boolean; message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: { email },
      })
    } finally {
      pending.value = false
    }
  }

  async function resetPassword(tokenHash: string, password: string) {
    pending.value = true
    try {
      const data = await $fetch<AuthPayload>('/api/auth/reset-password', {
        method: 'POST',
        body: { tokenHash, password },
      })
      applySession(data)
      ready.value = true
      return data
    } finally {
      pending.value = false
    }
  }

  async function changePassword(currentPassword: string, newPassword: string) {
    pending.value = true
    try {
      const data = await $fetch<AuthPayload>('/api/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      })
      applySession(data)
      ready.value = true
      return data
    } finally {
      pending.value = false
    }
  }

  return {
    user,
    profile,
    ready,
    pending,
    loggedIn,
    fetchMe,
    login,
    registerFromCheckout,
    logout,
    requestPasswordReset,
    resetPassword,
    changePassword,
  }
}
