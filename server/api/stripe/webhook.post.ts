export default defineEventHandler(async (event) => {
  const signature = getHeader(event, 'stripe-signature')
  if (!signature) {
    throw badRequest('Missing Stripe signature')
  }

  const rawBody = await readRawBody(event)
  if (!rawBody) {
    throw badRequest('Missing Stripe webhook body')
  }

  const stripe = useStripe()
  let stripeEvent

  try {
    stripeEvent = stripe.webhooks.constructEvent(rawBody, signature, requireStripeWebhookSecret())
  } catch (error) {
    logApiError('stripe', error, { action: 'webhook.verify' })
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid Stripe webhook signature',
    })
  }

  if (stripeEvent.type === 'checkout.session.completed') {
    const session = stripeEvent.data.object
    if (session.payment_status === 'paid') {
      const paidSession = await retrievePaidCheckoutSession(session.id)
      await fulfillCheckoutSession(paidSession)
    }
  }

  return { received: true }
})
