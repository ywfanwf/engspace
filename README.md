# GoGoSpace

Nuxt app for the GoGoSpace AI interior design marketing site.

## Setup

```bash
npm install
cp .env.example .env
# Fill Supabase keys — see supabase/SETUP.md
# Keep NUXT_APP_ENV=test to log backend API calls and errors
npm run dev
```

Auth, credits, and private project images use a Nuxt BFF over Supabase. Password reset emails go out through Resend. Generation calls OpenRouter (`x-ai/grok-imagine-image-2.0`). Full dashboard steps, migrations, and test-user seed: [`supabase/SETUP.md`](supabase/SETUP.md).

## Structure

- `app/components/SiteHeader.vue` — reusable site header / nav
- `app/components/SiteFooter.vue` — reusable site footer
- `app/layouts/default.vue` — wraps pages with header + footer
- `app/pages/index.vue` — homepage
- `server/api/` — Nuxt Nitro auth and profile APIs
- `supabase/` — SQL migrations and setup docs
- `public/images/` — static images
