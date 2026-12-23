const RESEND_EMAILS_URL = 'https://api.resend.com/emails'

export function requireResendConfig() {
  const config = useRuntimeConfig()
  const apiKey = config.resendApiKey
  const from = config.resendFrom

  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Resend is not configured. Set NUXT_RESEND_API_KEY.',
    })
  }

  if (!from) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Resend sender is not configured. Set NUXT_RESEND_FROM.',
    })
  }

  return { apiKey, from }
}

export async function sendResendEmail(input: {
  to: string
  subject: string
  html: string
  text: string
}) {
  const { apiKey, from } = requireResendConfig()

  logApiCall('resend', { to: input.to, subject: input.subject, from })

  const response = await loggedFetch('resend', RESEND_EMAILS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'User-Agent': 'GoGoSpace',
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
      text: input.text,
    }),
  })

  if (!response.ok) {
    let message = 'Failed to send email'
    try {
      const payload = (await response.json()) as { message?: string }
      if (payload.message) message = payload.message
    } catch {
      // Keep the generic message if Resend did not return JSON.
    }

    logApiError('resend', message, { status: response.status, to: input.to })
    throw createError({
      statusCode: 502,
      statusMessage: message,
    })
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

export function passwordResetEmail(resetUrl: string) {
  const safeUrl = escapeHtml(resetUrl)

  return {
    subject: 'Reset your GoGoSpace password',
    text: [
      'Reset your GoGoSpace password',
      '',
      'Use this link to choose a new password. It expires in one hour.',
      resetUrl,
      '',
      'If you did not ask for a reset, you can ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family:Figtree,Arial,sans-serif;line-height:1.6;color:#1b2430;max-width:520px;margin:0 auto;padding:24px;">
        <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#044db4;font-weight:700;">GoGoSpace</p>
        <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;">Reset your password</h1>
        <p style="margin:0 0 20px;color:#5b6573;">Use the button below to choose a new password. This link expires in one hour.</p>
        <p style="margin:0 0 24px;">
          <a href="${safeUrl}" style="display:inline-block;background:#044db4;color:#fff;text-decoration:none;padding:12px 18px;border-radius:10px;font-weight:700;">
            Choose a new password
          </a>
        </p>
        <p style="margin:0 0 8px;color:#5b6573;font-size:14px;">If the button does not work, copy and paste this link:</p>
        <p style="margin:0 0 20px;word-break:break-all;font-size:14px;"><a href="${safeUrl}" style="color:#044db4;">${safeUrl}</a></p>
        <p style="margin:0;color:#5b6573;font-size:14px;">If you did not ask for a reset, you can ignore this email.</p>
      </div>
    `,
  }
}

export function paymentSuccessBuyerEmail(input: {
  packTitle: string
  credits: number
  amountLabel: string
  nextStep: 'login' | 'create-account' | 'dashboard'
}) {
  const packTitle = escapeHtml(input.packTitle)
  const amountLabel = escapeHtml(input.amountLabel)
  const creditsLabel = input.credits === 1 ? '1 credit' : `${input.credits} credits`
  const nextStepText =
    input.nextStep === 'login'
      ? 'Log in with this email to use your credits.'
      : input.nextStep === 'create-account'
        ? 'Return to GoGoSpace and choose a password to create your account with this email.'
        : 'Your credits are ready in your GoGoSpace dashboard.'

  return {
    subject: 'Your GoGoSpace payment was successful',
    text: [
      'Your GoGoSpace payment was successful',
      '',
      `Pack: ${input.packTitle}`,
      `Credits: ${creditsLabel}`,
      `Amount: ${input.amountLabel}`,
      '',
      nextStepText,
    ].join('\n'),
    html: `
      <div style="font-family:Figtree,Arial,sans-serif;line-height:1.6;color:#1b2430;max-width:520px;margin:0 auto;padding:24px;">
        <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#044db4;font-weight:700;">GoGoSpace</p>
        <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;">Payment successful</h1>
        <p style="margin:0 0 20px;color:#5b6573;">Thanks for your purchase. Here is a summary of this payment.</p>
        <p style="margin:0 0 8px;"><strong>Pack:</strong> ${packTitle}</p>
        <p style="margin:0 0 8px;"><strong>Credits:</strong> ${escapeHtml(creditsLabel)}</p>
        <p style="margin:0 0 20px;"><strong>Amount:</strong> ${amountLabel}</p>
        <p style="margin:0;color:#5b6573;">${escapeHtml(nextStepText)}</p>
      </div>
    `,
  }
}

export function paymentSuccessOwnerEmail(input: {
  buyerEmail: string
  packTitle: string
  credits: number
  amountLabel: string
  sessionId: string
  accountStatus: 'existing' | 'pending-account' | 'dashboard'
}) {
  const buyerEmail = escapeHtml(input.buyerEmail)
  const packTitle = escapeHtml(input.packTitle)
  const amountLabel = escapeHtml(input.amountLabel)
  const sessionId = escapeHtml(input.sessionId)
  const creditsLabel = input.credits === 1 ? '1 credit' : `${input.credits} credits`
  const accountStatus =
    input.accountStatus === 'existing'
      ? 'Existing account — credits added'
      : input.accountStatus === 'dashboard'
        ? 'Dashboard top-up — credits added'
        : 'New buyer — waiting for account password'

  return {
    subject: `GoGoSpace payment: ${input.amountLabel} from ${input.buyerEmail}`,
    text: [
      'A GoGoSpace payment succeeded.',
      '',
      `Buyer: ${input.buyerEmail}`,
      `Pack: ${input.packTitle}`,
      `Credits: ${creditsLabel}`,
      `Amount: ${input.amountLabel}`,
      `Stripe session: ${input.sessionId}`,
      `Account: ${accountStatus}`,
    ].join('\n'),
    html: `
      <div style="font-family:Figtree,Arial,sans-serif;line-height:1.6;color:#1b2430;max-width:520px;margin:0 auto;padding:24px;">
        <p style="margin:0 0 8px;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:#044db4;font-weight:700;">GoGoSpace</p>
        <h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;">Payment received</h1>
        <p style="margin:0 0 8px;"><strong>Buyer:</strong> ${buyerEmail}</p>
        <p style="margin:0 0 8px;"><strong>Pack:</strong> ${packTitle}</p>
        <p style="margin:0 0 8px;"><strong>Credits:</strong> ${escapeHtml(creditsLabel)}</p>
        <p style="margin:0 0 8px;"><strong>Amount:</strong> ${amountLabel}</p>
        <p style="margin:0 0 8px;"><strong>Stripe session:</strong> ${sessionId}</p>
        <p style="margin:0;"><strong>Account:</strong> ${escapeHtml(accountStatus)}</p>
      </div>
    `,
  }
}
