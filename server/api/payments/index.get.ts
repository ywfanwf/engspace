export default defineEventHandler(async (event) => {
  const session = await requireUser(event)
  const payments = await listPaymentsForUser(session.user.id)

  return {
    payments: payments.map((payment) => ({
      id: payment.id,
      packId: payment.pack_id,
      credits: payment.credits,
      amountCents: payment.amount_cents,
      amountLabel: formatUsdFromCents(payment.amount_cents),
      currency: payment.currency,
      status: payment.status,
      receiptUrl: payment.receipt_url,
      paidAt: payment.paid_at,
      createdAt: payment.created_at,
    })),
  }
})
