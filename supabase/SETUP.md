# Supabase setup (GoGoSpace)

## 1. Project + API keys

1. Create or open a project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` key (server only — never expose in the browser)
3. Copy `.env.example` to `.env` and fill in:

```bash
NUXT_PUBLIC_SITE_URL=http://localhost:3000
NUXT_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NUXT_SUPABASE_ANON_KEY=your-anon-key
NUXT_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 2. Auth settings

1. **Authentication → Providers → Email** — enable Email.
2. For local/dev seeding, turn **off** “Confirm email” (or leave it on and confirm the user manually after seeding).
3. **Authentication → URL Configuration** — set Site URL to `http://localhost:3000` (add production URL later).

## 3. Run the migration

1. Open **SQL Editor** in the Supabase dashboard.
2. Paste the contents of [`migrations/001_profiles.sql`](migrations/001_profiles.sql).
3. Click **Run**.

This creates `public.profiles`, RLS (users can read their own row), and a trigger that inserts a profile when a new auth user is created.

## 4. Seed the test account

From the project root (with `.env` filled in):

```bash
node --env-file=.env scripts/seed-test-user.mjs
```

Creates `test@gogospace.com` / `jackson123` with **100 credits**.

**Fallback:** Auth → Users → Add user, then in SQL Editor:

```sql
update public.profiles
set credits = 100
where email = 'test@gogospace.com';
```

## 5. Verify

```bash
npm run dev
```

Log in at `/login` with the test account. You should land on `/dashboard` with 100 credits, and stay logged in after refresh.
