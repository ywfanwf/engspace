export const DESIGN_STYLE_NAMES = [
  'Declutter',
  'Minimalist',
  'Modern',
  'Luxury',
  'Cozy',
  'Japanese Muji',
  'Industrial',
  'Scandinavian',
] as const

export type DesignStyleName = (typeof DESIGN_STYLE_NAMES)[number]

export const DESIGN_STYLE_ICONS: Record<DesignStyleName, string> = {
  Declutter: 'declutter',
  Minimalist: 'minimal',
  Modern: 'modern',
  Luxury: 'luxury',
  Cozy: 'cozy',
  'Japanese Muji': 'muji',
  Industrial: 'industrial',
  Scandinavian: 'scandi',
}

export const DESIGN_STYLES = DESIGN_STYLE_NAMES.map((name) => ({
  name,
  icon: DESIGN_STYLE_ICONS[name],
}))

const LAYOUT_LOCK =
  'Restyle this interior photograph. Preserve the exact camera angle, framing, architecture, walls, windows, doors, ceiling, floor layout, and furniture placement. Do not add or remove major architectural elements. Photorealistic interior photograph, no people, no text, no watermark.'

export const DESIGN_STYLE_PROMPTS: Record<DesignStyleName, string> = {
  Declutter: `${LAYOUT_LOCK} Declutter the room: remove visual mess, extra objects, and scattered items. Keep only a few useful, neatly placed pieces. Light, calm, and orderly atmosphere.`,
  Minimalist: `${LAYOUT_LOCK} Restyle as a minimalist interior: sparse furniture, clean planes, soft neutrals, hidden storage, and lots of breathing room. Simple materials, no ornament.`,
  Modern: `${LAYOUT_LOCK} Restyle as a contemporary modern interior: clean lines, low-profile furniture, mixed stone and wood, subtle contrast, and polished but livable lighting.`,
  Luxury: `${LAYOUT_LOCK} Restyle as a luxury interior: rich materials, tailored upholstery, marble or dark wood, refined lighting, and a sophisticated hotel-residence mood without gaudy gold overload.`,
  Cozy: `${LAYOUT_LOCK} Restyle as a cozy interior: warm lamps, layered textiles, soft rugs, books, and inviting lived-in textures. Warm color palette, gentle shadows.`,
  'Japanese Muji': `${LAYOUT_LOCK} Restyle as a Japanese Muji interior: light wood, paper and linen, low furniture, uncluttered surfaces, natural light, and quiet, functional calm.`,
  Industrial: `${LAYOUT_LOCK} Restyle as an industrial loft interior: exposed brick or concrete, black metal, vintage wood, factory lighting, and raw textures with a lived-in loft mood.`,
  Scandinavian: `${LAYOUT_LOCK} Restyle as a Scandinavian interior: pale timber, white walls, simple oak furniture, cozy textiles, plenty of daylight, and a bright, airy Nordic feel.`,
}

export function isDesignStyle(value: string): value is DesignStyleName {
  return (DESIGN_STYLE_NAMES as readonly string[]).includes(value)
}

export function promptForStyle(style: DesignStyleName) {
  return DESIGN_STYLE_PROMPTS[style]
}

export function promptForRefine(style: DesignStyleName, instruction: string) {
  return `${promptForStyle(style)} Apply this additional user instruction to the provided interior photograph. Keep the same room layout, camera angle, and overall ${style} style unless the instruction explicitly changes a detail: ${instruction}`
}
