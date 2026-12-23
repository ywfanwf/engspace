export async function startCreditCheckout(packId: string) {
  const result = await $fetch<{ url: string }>('/api/checkout/session', {
    method: 'POST',
    body: { packId },
  })

  if (!result.url) {
    throw new Error('Stripe did not return a checkout URL')
  }

  await navigateTo(result.url, { external: true })
}

export function checkoutErrorMessage(error: unknown, fallback: string) {
  const err = error as {
    statusMessage?: string
    data?: { statusMessage?: string; message?: string }
    message?: string
  }

  return err?.data?.statusMessage || err?.data?.message || err?.statusMessage || err?.message || fallback
}
