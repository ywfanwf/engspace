import { createClient, type SupabaseClient } from '@supabase/supabase-js'

function requireConfig() {
  const config = useRuntimeConfig()
  const url = config.supabaseUrl
  const anonKey = config.supabaseAnonKey
  const serviceRoleKey = config.supabaseServiceRoleKey

  if (!url || !anonKey || !serviceRoleKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Supabase is not configured. Set NUXT_SUPABASE_* env vars.',
    })
  }

  return { url, anonKey, serviceRoleKey }
}

function supabaseFetch(input: RequestInfo | URL, init?: RequestInit) {
  return loggedFetch('supabase', input, init)
}

export function useAnonClient(): SupabaseClient {
  const { url, anonKey } = requireConfig()
  return createClient(url, anonKey, {
    global: { fetch: supabaseFetch },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

export function useServiceClient(): SupabaseClient {
  const { url, serviceRoleKey } = requireConfig()
  return createClient(url, serviceRoleKey, {
    global: { fetch: supabaseFetch },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

export function useUserClient(accessToken: string): SupabaseClient {
  const { url, anonKey } = requireConfig()
  return createClient(url, anonKey, {
    global: {
      fetch: supabaseFetch,
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
