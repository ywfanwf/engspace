import type Stripe from 'stripe'
import { getCreditPack } from '#shared/credit-packs'

export type PaymentRow = {
  id: string
  user_id: string | null
  email: string
  pack_id: string
  credits: number
  amount_cents: number
  currency: string
  status: 'paid' | 'fulfilled'
  stripe_checkout_session_id: string
  stripe_payment_intent_id: string | null
  receipt_url: string | null
  notified_at: string | null
  paid_at: string
  fulfilled_at: string | null
  created_at: string
}

export type CheckoutAccountState = {
  sessionId: string
  email: string
  packId: string
  packTitle: string
  credits: number
  amountCents: number
  amountLabel: string
  status: 'paid' | 'fulfilled'
  needsLogin: boolean
  needsPassword: boolean
}

const PAYMENT_COLUMNS =
  'id, user_id, email, pack_id, credits, amount_cents, currency, status, stripe_checkout_session_id, stripe_payment_intent_id, receipt_url, notified_at, paid_at, fulfilled_at, created_at'

export async function findProfileByEmail(email: string) {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, credits')
    .ilike('email', escapeIlikeExact(email))
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to look up account',
    })
  }

  return data
}

export async function fetchPaymentBySessionId(sessionId: string) {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('payments')
    .select(PAYMENT_COLUMNS)
    .eq('stripe_checkout_session_id', sessionId)
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load payment',
    })
  }

  return data as PaymentRow | null
}

export async function listPaymentsForUser(userId: string) {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('payments')
    .select(PAYMENT_COLUMNS)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load payment history',
    })
  }

  return (data ?? []) as PaymentRow[]
}

export async function retrievePaidCheckoutSession(sessionId: string) {
  const stripe = useStripe()
  let session: Stripe.Checkout.Session

  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent.latest_charge'],
    })
  } catch (error) {
    logApiError('stripe', error, { sessionId })
    throw notFound('Checkout session not found')
  }

  if (session.payment_status !== 'paid' || session.status !== 'complete') {
    throw badRequest('This checkout session is not paid yet')
  }

  return session
}

export async function fulfillCheckoutSession(session: Stripe.Checkout.Session) {
  const packId = session.metadata?.packId
  const pack = packId ? getCreditPack(packId) : undefined
  if (!pack) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Checkout session is missing a valid credit pack',
    })
  }

  const email = checkoutEmail(session)
  if (!email) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Checkout session is missing a customer email',
    })
  }

  if (session.amount_total != null && session.amount_total !== pack.amountCents) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Checkout amount does not match the selected pack',
    })
  }

  const paymentIntentId = paymentIntentIdFromSession(session)
  const receiptUrl = receiptUrlFromSession(session)
  const metadataUserId = session.metadata?.userId || null

  let payment = await fetchPaymentBySessionId(session.id)
  if (!payment) {
    payment = await insertPaidPayment({
      sessionId: session.id,
      email,
      packId: pack.id,
      credits: pack.credits,
      amountCents: pack.amountCents,
      currency: (session.currency || 'usd').toLowerCase(),
      paymentIntentId,
      receiptUrl,
    })
  }

  const profile =
    (metadataUserId ? await fetchProfile(metadataUserId) : null) ||
    (await findProfileByEmail(email))

  if (profile && payment.status !== 'fulfilled') {
    payment = await grantCreditsForPayment(payment, profile.id)
  }

  await notifyPaymentSuccess(payment, {
    existingAccount: !!profile,
    dashboardTopUp: !!metadataUserId,
  })

  return {
    payment: (await fetchPaymentBySessionId(session.id)) ?? payment,
    profile,
    pack,
    email,
  }
}

export async function checkoutAccountState(sessionId: string): Promise<CheckoutAccountState> {
  const session = await retrievePaidCheckoutSession(sessionId)
  const { payment, profile, pack, email } = await fulfillCheckoutSession(session)

  return {
    sessionId: session.id,
    email,
    packId: pack.id,
    packTitle: pack.title,
    credits: pack.credits,
    amountCents: pack.amountCents,
    amountLabel: formatUsdFromCents(pack.amountCents),
    status: payment.status,
    needsLogin: !!profile,
    needsPassword: !profile,
  }
}

export async function claimPaidCheckoutForNewAccount(sessionId: string, userId: string, email: string) {
  const payment = await fetchPaymentBySessionId(sessionId)
  if (!payment) {
    throw badRequest('Payment record was not found for this checkout')
  }

  if (payment.email.toLowerCase() !== email.toLowerCase()) {
    throw badRequest('This checkout does not match the account email')
  }

  if (payment.status === 'fulfilled' && payment.user_id && payment.user_id !== userId) {
    throw conflict('These credits have already been added to an account')
  }

  if (payment.status === 'fulfilled' && payment.user_id === userId) {
    return payment
  }

  return grantCreditsForPayment(payment, userId)
}

async function insertPaidPayment(input: {
  sessionId: string
  email: string
  packId: string
  credits: number
  amountCents: number
  currency: string
  paymentIntentId: string | null
  receiptUrl: string | null
}) {
  const supabase = useServiceClient()
  const { data, error } = await supabase
    .from('payments')
    .insert({
      email: input.email,
      pack_id: input.packId,
      credits: input.credits,
      amount_cents: input.amountCents,
      currency: input.currency,
      status: 'paid',
      stripe_checkout_session_id: input.sessionId,
      stripe_payment_intent_id: input.paymentIntentId,
      receipt_url: input.receiptUrl,
    })
    .select(PAYMENT_COLUMNS)
    .maybeSingle()

  if (error) {
    const existing = await fetchPaymentBySessionId(input.sessionId)
    if (existing) return existing

    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to record payment',
    })
  }

  if (!data) {
    const existing = await fetchPaymentBySessionId(input.sessionId)
    if (existing) return existing
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to record payment',
    })
  }

  return data as PaymentRow
}

async function grantCreditsForPayment(payment: PaymentRow, userId: string) {
  const supabase = useServiceClient()
  const now = new Date().toISOString()

  const { data: claimed, error: claimError } = await supabase
    .from('payments')
    .update({
      user_id: userId,
      status: 'fulfilled',
      fulfilled_at: now,
      updated_at: now,
    })
    .eq('id', payment.id)
    .eq('status', 'paid')
    .select(PAYMENT_COLUMNS)
    .maybeSingle()

  if (claimError) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fulfill payment',
    })
  }

  if (!claimed) {
    const current = await fetchPaymentBySessionId(payment.stripe_checkout_session_id)
    if (current?.status === 'fulfilled') return current
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to fulfill payment',
    })
  }

  const { error: creditError } = await supabase.rpc('add_credits', {
    p_user_id: userId,
    p_amount: payment.credits,
  })

  if (creditError) {
    await supabase
      .from('payments')
      .update({
        user_id: null,
        status: 'paid',
        fulfilled_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', payment.id)
      .eq('status', 'fulfilled')

    logApiError('payments', creditError, { paymentId: payment.id, userId })
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to add credits',
    })
  }

  return claimed as PaymentRow
}

async function notifyPaymentSuccess(
  payment: PaymentRow,
  context: { existingAccount: boolean; dashboardTopUp: boolean },
) {
  const supabase = useServiceClient()
  const claimedAt = new Date().toISOString()
  const { data: claimed } = await supabase
    .from('payments')
    .update({
      notified_at: claimedAt,
      updated_at: claimedAt,
    })
    .eq('id', payment.id)
    .is('notified_at', null)
    .select('id')
    .maybeSingle()

  if (!claimed) return

  const pack = getCreditPack(payment.pack_id)
  const packTitle = pack?.title ?? `${payment.credits} credits`
  const amountLabel = formatUsdFromCents(payment.amount_cents)
  const ownerEmail = String(useRuntimeConfig().paymentNotifyEmail || 'info@gogospace.ai').trim()

  const buyerNextStep = context.dashboardTopUp
    ? 'dashboard'
    : context.existingAccount
      ? 'login'
      : 'create-account'

  const ownerStatus = context.dashboardTopUp
    ? 'dashboard'
    : context.existingAccount
      ? 'existing'
      : 'pending-account'

  try {
    requireResendConfig()

    await sendResendEmail({
      to: payment.email,
      ...paymentSuccessBuyerEmail({
        packTitle,
        credits: payment.credits,
        amountLabel,
        nextStep: buyerNextStep,
      }),
    })

    if (ownerEmail) {
      await sendResendEmail({
        to: ownerEmail,
        ...paymentSuccessOwnerEmail({
          buyerEmail: payment.email,
          packTitle,
          credits: payment.credits,
          amountLabel,
          sessionId: payment.stripe_checkout_session_id,
          accountStatus: ownerStatus,
        }),
      })
    }
  } catch (error) {
    logApiError('payments', error, {
      paymentId: payment.id,
      sessionId: payment.stripe_checkout_session_id,
    })
    await supabase
      .from('payments')
      .update({
        notified_at: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', payment.id)
  }
}

function escapeIlikeExact(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll('_', '\\_')
}

function checkoutEmail(session: Stripe.Checkout.Session) {
  return (session.customer_details?.email || session.customer_email || '').trim().toLowerCase()
}

function paymentIntentIdFromSession(session: Stripe.Checkout.Session) {
  if (!session.payment_intent) return null
  return typeof session.payment_intent === 'string'
    ? session.payment_intent
    : session.payment_intent.id
}

function receiptUrlFromSession(session: Stripe.Checkout.Session) {
  const intent = session.payment_intent
  if (!intent || typeof intent === 'string') return null

  const charge = intent.latest_charge
  if (!charge || typeof charge === 'string') return null
  return charge.receipt_url ?? null
}
