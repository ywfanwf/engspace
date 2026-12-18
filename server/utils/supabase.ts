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

export function useAnonClient(): SupabaseClient {
  const { url, anonKey } = requireConfig()
  return createClient(url, anonKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}

export function useServiceClient(): SupabaseClient {
  const { url, serviceRoleKey } = requireConfig()
  return createClient(url, serviceRoleKey, {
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
