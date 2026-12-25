export const WEB_TITLE = 'Ark Re:Code Tier List'

export const TIERS = ['T0', 'T0_5', 'T1', 'T1_5', 'T2', 'T3', 'T4']

export const CATEGORY_PVP = ['Bruiser', 'Cleaver', 'Opener', 'Anti-Opener', 'Support']
export const CATEGORY_PVE = ['DPS', 'Debuffer', 'Support']

export const TIER_LISTS = [
  { id: 1, name: 'Arena Offense', description: '' },
  { id: 2, name: 'Arena Defense', description: '' },
  { id: 3, name: 'PVE', description: '' },
  { id: 4, name: 'Guild War Offense', description: '' },
  { id: 5, name: 'Guild War Defense', description: '' },
]

export const ELEMENTS = [
  { name: 'Flame', label: 'Fire', icon: '/Element/Icon_Flame.png' },
  { name: 'Water', label: 'Water', icon: '/Element/Icon_Water.png' },
  { name: 'Nature', label: 'Earth', icon: '/Element/Icon_Nature.png' },
  { name: 'Light', label: 'Light', icon: '/Element/Icon_Light.png' },
  { name: 'Dark', label: 'Dark', icon: '/Element/Icon_Dark.png' },
]

export const CLASSES = [
  { name: 'Defender', icon: '/Class/Defender.png' },
  { name: 'Warrior', icon: '/Class/Warrior.png' },
  { name: 'Medic', icon: '/Class/Medic.png' },
  { name: 'Vanguard', icon: '/Class/Vanguard.png' },
  { name: 'Sniper', icon: '/Class/Sniper.png' },
  { name: 'Caster', icon: '/Class/Caster.png' },
]

const ELEMENT_NAMES = ELEMENTS.map(({ name }) => name)
const CLASS_NAMES = CLASSES.map(({ name }) => name)

export function enumLabel(value, names) {
  if (typeof value === 'number') return names[value] ?? 'Unknown'
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    return names[Number(value)] ?? 'Unknown'
  }
  return value || 'Unknown'
}

export function enumValue(value, names) {
  if (typeof value === 'number') return value
  const index = names.findIndex((name) => name.toLowerCase() === String(value).toLowerCase())
  return index >= 0 ? index : 0
}

export const elementLabel = (value) => enumLabel(value, ELEMENT_NAMES)
export const classLabel = (value) => enumLabel(value, CLASS_NAMES)
export const elementValue = (value) => enumValue(value, ELEMENT_NAMES)
export const classValue = (value) => enumValue(value, CLASS_NAMES)

export function tierLabel(value) {
  if (typeof value === 'number' || (typeof value === 'string' && /^\d+$/.test(value))) {
    return TIERS[Number(value)] ?? 'Unranked'
  }
  return TIERS.includes(value) ? value : 'Unranked'
}

export function tierDisplayLabel(value) {
  return value.replace('_', '.')
}

export function normalizeListName(list) {
  return list?.name ?? list?.Name ?? `Tier list ${list?.id ?? list?.Id ?? ''}`
}

export function categoriesForTierList(list) {
  if (!list) return []
  const isPve = normalizeListName(list).trim().toLowerCase() === 'pve'
  const values = isPve ? CATEGORY_PVE : CATEGORY_PVP
  const field = isPve ? 'categoryPve' : 'categoryPvp'
  return values.map((name, value) => ({
    id: `${field}-${value}`,
    field,
    name: categoryDisplayLabel(name),
    value,
  }))
}

export function ratingMatchesCategory(rating, category) {
  const value = rating?.[category.field]
    ?? rating?.[category.field[0].toUpperCase() + category.field.slice(1)]
  if (typeof value === 'number') return value === category.value
  if (typeof value === 'string' && /^\d+$/.test(value)) {
    return Number(value) === category.value
  }
  const normalizeCategory = (categoryName) => categoryName.toLowerCase().replace(/[_\-\s]/g, '')
  return typeof value === 'string'
    && normalizeCategory(categoryDisplayLabel(value)) === normalizeCategory(category.name)
}

export function categoryDisplayLabel(value) {
  if (typeof value !== 'string') return value
  return /^anti[_-]opener$/i.test(value) ? 'Anti-Cleave' : value
}

export function normalizeId(value) {
  return value?.id ?? value?.Id
}

export function characterSlug(value) {
  const name = typeof value === 'string' ? value : value?.name ?? value?.Name
  return String(name ?? '').trim().toLowerCase().replace(/ /g, '_')
}

export function characterPath(character) {
  return `/characters/${encodeURIComponent(characterSlug(character))}`
}
