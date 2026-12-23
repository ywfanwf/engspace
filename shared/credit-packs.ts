export const CREDIT_PACKS = [
  {
    id: '1',
    title: '1 design',
    description: 'One-time purchase.',
    credits: 1,
    amountCents: 399,
    priceLabel: 'US$3.99',
  },
  {
    id: '20',
    title: '20 designs / refinements',
    description: 'Compare different styles and refine your designs.',
    credits: 20,
    amountCents: 999,
    priceLabel: 'US$9.99',
    popular: true,
  },
  {
    id: '60',
    title: '60 designs / refinements',
    description: 'Explore every possibility and refine until it feels right.',
    credits: 60,
    amountCents: 1999,
    priceLabel: 'US$19.99',
  },
] as const

export type CreditPackId = (typeof CREDIT_PACKS)[number]['id']

export type CreditPack = (typeof CREDIT_PACKS)[number]

export function isCreditPackId(value: string): value is CreditPackId {
  return CREDIT_PACKS.some((pack) => pack.id === value)
}

export function getCreditPack(id: string): CreditPack | undefined {
  return CREDIT_PACKS.find((pack) => pack.id === id)
}
