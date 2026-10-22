export const TIERS = ['S', 'A', 'B', 'C', 'D']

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

export function normalizeListName(list) {
  return list?.name ?? list?.Name ?? `Tier list ${list?.id ?? list?.Id ?? ''}`
}

export function normalizeId(value) {
  return value?.id ?? value?.Id
}
