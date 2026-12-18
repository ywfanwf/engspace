import { createClient } from '@supabase/supabase-js'

const email = 'test@gogospace.com'
const password = 'jackson123'
const credits = 100

const url = process.env.NUXT_SUPABASE_URL
const serviceRoleKey = process.env.NUXT_SUPABASE_SERVICE_ROLE_KEY

if (!url || !serviceRoleKey) {
  console.error('Missing NUXT_SUPABASE_URL or NUXT_SUPABASE_SERVICE_ROLE_KEY in .env')
  process.exit(1)
}

const supabase = createClient(url, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function findUserByEmail(targetEmail) {
  let page = 1
  const perPage = 200

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
    if (error) throw error

    const match = data.users.find((user) => user.email?.toLowerCase() === targetEmail.toLowerCase())
    if (match) return match

    if (data.users.length < perPage) return null
    page += 1
  }
}

async function main() {
  let user = await findUserByEmail(email)

  if (!user) {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })
    if (error) throw error
    user = data.user
    console.log(`Created auth user ${email}`)
  } else {
    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
    })
    if (error) throw error
    console.log(`Updated existing auth user ${email}`)
  }

  const { error: profileError } = await supabase.from('profiles').upsert(
    {
      id: user.id,
      email,
      credits,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' },
  )

  if (profileError) throw profileError

  console.log(`Profile ready: ${email} → ${credits} credits`)
}

main().catch((error) => {
  console.error(error.message || error)
  process.exit(1)
})
