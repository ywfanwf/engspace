type CheckoutBody = {
  packId?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<CheckoutBody>(event)
  const pack = requireCreditPack(body.packId)
  const session = await getUserFromEvent(event)
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'

  if (tooManyRequests(`checkout:${ip}:${session?.user.id || 'guest'}`, 10, 15 * 60 * 1000)) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many checkout attempts. Try again in a few minutes.',
    })
  }

  const stripe = useStripe()
  const origin = siteUrl()
  const loggedInEmail = session?.user.email?.trim().toLowerCase() || null

  const checkout = await stripe.checkout.sessions.create({
    mode: 'payment',
    // Managed Payments is on by default for this Stripe account and requires a tax code.
    managed_payments: { enabled: false },
    customer_creation: loggedInEmail ? undefined : 'always',
    customer_email: loggedInEmail || undefined,
    billing_address_collection: 'auto',
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'usd',
          unit_amount: pack.amountCents,
          product_data: {
            name: pack.title,
            description: pack.description,
          },
        },
      },
    ],
    metadata: {
      packId: pack.id,
      credits: String(pack.credits),
      ...(session?.user.id ? { userId: session.user.id } : {}),
    },
    success_url: loggedInEmail
      ? `${origin}/dashboard/payments?checkout=success&session_id={CHECKOUT_SESSION_ID}`
      : `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: loggedInEmail
      ? `${origin}/dashboard/payments?checkout=cancelled`
      : `${origin}/unlock?checkout=cancelled`,
  })

  if (!checkout.url) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Stripe did not return a checkout URL',
    })
  }

  logApiCall('stripe', { action: 'checkout.sessions.create', packId: pack.id, sessionId: checkout.id })

  return { url: checkout.url }
})
