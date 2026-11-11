const API_BASE_URL = (
  globalThis.__APP_CONFIG__?.apiBaseUrl
  || import.meta.env.VITE_API_BASE_URL
  || ''
).replace(/\/+$/, '')

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

async function readError(response) {
  const text = await response.text()
  if (!text) return `Request failed (${response.status})`

  try {
    const data = JSON.parse(text)
    if (typeof data === 'string') return data
    if (data.message) return data.message
    if (data.title) return data.title
    if (data.errors) return Object.values(data.errors).flat().join(' ')
    return text
  } catch {
    return text
  }
}

export async function apiRequest(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(apiUrl(path), {
    ...options,
    headers,
  })

  if (!response.ok) {
    throw new Error(await readError(response))
  }
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type')
  if (contentType?.includes('application/json')) return response.json()
  return response.text()
}

export function apiAssetUrl(path) {
  if (!path) return ''
  try {
    return new URL(path, `${API_BASE_URL}/`).toString()
  } catch {
    return path
  }
}

const imageFolders = {
  portrait: 'characterImage',
  skill: 'Skill',
}

export async function uploadImage(file, imageType) {
  const folder = imageFolders[imageType]
  if (!folder) throw new Error('Unsupported image type')

  const body = new FormData()
  body.append('file', file)
  return apiRequest(`/api/upload?folder=${folder}`, {
    method: 'POST',
    body,
  })
}
