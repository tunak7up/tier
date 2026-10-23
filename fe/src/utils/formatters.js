export function readField(record, camel, pascal = camel[0].toUpperCase() + camel.slice(1)) {
  return record?.[camel] ?? record?.[pascal]
}

export function formatChangelogDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recent changes'

  const parts = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(date)
  const day = parts.find((part) => part.type === 'day')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const year = parts.find((part) => part.type === 'year')?.value
  return `${day}/${month}/${year}`
}

export function formatLastUpdated(value) {
  if (!value) return 'Not available'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Not available'

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
