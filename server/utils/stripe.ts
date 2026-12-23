import Stripe from 'stripe'
import { getCreditPack, isCreditPackId, type CreditPack } from '#shared/credit-packs'

export function requireStripeConfig() {
  const config = useRuntimeConfig()
  const secretKey = config.stripeSecretKey
  const webhookSecret = config.stripeWebhookSecret

  if (!secretKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Stripe is not configured. Set NUXT_STRIPE_SECRET_KEY.',
    })
  }

  return { secretKey, webhookSecret }
}

export function useStripe() {
  const { secretKey } = requireStripeConfig()
  return new Stripe(secretKey)
}

export function requireStripeWebhookSecret() {
  const { webhookSecret } = requireStripeConfig()
  if (!webhookSecret) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Stripe webhook is not configured. Set NUXT_STRIPE_WEBHOOK_SECRET.',
    })
  }
  return webhookSecret
}

export function requireCreditPack(packId: string | undefined): CreditPack {
  if (!packId || !isCreditPackId(packId)) {
    throw badRequest('Choose a valid credit pack')
  }

  const pack = getCreditPack(packId)
  if (!pack) {
    throw badRequest('Choose a valid credit pack')
  }

  return pack
}

export function siteUrl() {
  return (useRuntimeConfig().public.siteUrl || 'http://localhost:3000').replace(/\/$/, '')
}

export function formatUsdFromCents(amountCents: number) {
  return `US$${(amountCents / 100).toFixed(2)}`
}
