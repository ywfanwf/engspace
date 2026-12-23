# Supabase setup (GoGoSpace)

## 1. Project + API keys

1. Create or open a project at [supabase.com](https://supabase.com).
2. Go to **Project Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` key (server only — never expose in the browser)
3. Copy `.env.example` to `.env` and fill in:

```bash
NUXT_APP_ENV=test
NUXT_PUBLIC_SITE_URL=http://localhost:3000
NUXT_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NUXT_SUPABASE_ANON_KEY=your-anon-key
NUXT_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NUXT_OPENROUTER_API_KEY=your-openrouter-api-key
NUXT_RESEND_API_KEY=your-resend-api-key
NUXT_RESEND_FROM=GoGoSpace <beth.t@example.com>
NUXT_STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key
NUXT_STRIPE_WEBHOOK_SECRET=whsec_your-stripe-webhook-secret
NUXT_PAYMENT_NOTIFY_EMAIL=info@gogospace.ai
```

## 2. Auth settings

1. **Authentication → Providers → Email** — enable Email.
2. For local/dev seeding, turn **off** “Confirm email” (or leave it on and confirm the user manually after seeding).
3. **Authentication → URL Configuration** — set Site URL to `http://localhost:3000` (add production URL later).
4. Password reset emails are sent by the Nuxt server through [Resend](https://resend.com). Create an API key and set `NUXT_RESEND_API_KEY`. For local testing you can send from `GoGoSpace <beth.t@example.com>`; production should use a verified domain in `NUXT_RESEND_FROM`.
5. Stripe Checkout uses a secret key from [Stripe API keys](https://dashboard.stripe.com/test/apikeys). Set `NUXT_STRIPE_SECRET_KEY`. Payment success mail goes to the buyer and to `NUXT_PAYMENT_NOTIFY_EMAIL`.

## 3. Run the migration

1. Open **SQL Editor** in the Supabase dashboard.
2. Paste the contents of [`migrations/001_profiles.sql`](migrations/001_profiles.sql).
3. Click **Run**.

This creates `public.profiles`, RLS (users can read their own row), and a trigger that inserts a profile when a new auth user is created.

Then paste and run [`migrations/002_projects.sql`](migrations/002_projects.sql).

This creates `public.projects` (owner-only select), `deduct_credit` / `refund_credit` (service role only), and the private `project-images` storage bucket. Image reads/writes go through the Nuxt server; the browser receives time-limited signed URLs.

Then paste and run [`migrations/003_project_results.sql`](migrations/003_project_results.sql).

This creates `public.project_results` so each generate and refine keeps a versioned image instead of overwriting the previous one.

Then paste and run [`migrations/004_payments.sql`](migrations/004_payments.sql).

This creates `public.payments` (owner-only select), `add_credits` (service role only), and stores Stripe Checkout session ids so credit grants stay idempotent.

Get an OpenRouter key from [openrouter.ai/settings/keys](https://openrouter.ai/settings/keys) and set `NUXT_OPENROUTER_API_KEY` in `.env`.

## 3b. Stripe webhook

1. In the Stripe Dashboard, add a webhook endpoint for `checkout.session.completed` pointing at `https://YOUR_DOMAIN/api/stripe/webhook`.
2. Copy the signing secret into `NUXT_STRIPE_WEBHOOK_SECRET`.
3. For local testing, run:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Use the CLI webhook secret as `NUXT_STRIPE_WEBHOOK_SECRET` while `stripe listen` is running. The success page also fulfills a paid session if the webhook is delayed.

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

For generation, also set `NUXT_OPENROUTER_API_KEY`. After login, open **New Project**, upload a room photo, pick a style, and click **Start · 1 coin**. The scan animation stays up until the image is ready, then the result is stored privately under that account. On the project page, type a follow-up instruction and click **Refine · 1 coin** to fine-tune the result (blocked if you have no credits).

For payments, set the Stripe keys, then open `/unlock`, choose a pack, and pay with Stripe test card `ACCT-000015`. After checkout:
- If the Stripe email already has an account, credits are added and the success page asks you to log in.
- If not, the success page asks for a password and creates the account with that email.
- Dashboard **Payments & Settings** can buy more credits and shows payment history.
