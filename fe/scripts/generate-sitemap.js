import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const baseUrl = new URL(
  process.env.SITEMAP_BASE_URL || 'https://arkrecodetier.id.vn',
)
const apiUrl = process.env.SITEMAP_API_URL
  || new URL('/api/character', baseUrl).toString()
const outputPath = fileURLToPath(new URL('../public/sitemap.xml', import.meta.url))

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function characterSlug(character) {
  const name = character?.name ?? character?.Name
  return String(name ?? '').trim().toLowerCase().replace(/ /g, '_')
}

const response = await fetch(apiUrl)
if (!response.ok) {
  throw new Error(`Could not load characters for sitemap: ${response.status} ${response.statusText}`)
}

const characters = await response.json()
if (!Array.isArray(characters)) {
  throw new TypeError('Character API response must be an array')
}

const lastmod = new Date().toISOString().slice(0, 10)
const urls = [
  new URL('/', baseUrl).toString(),
  new URL('/about', baseUrl).toString(),
  new URL('/characters', baseUrl).toString(),
  new URL('/contact', baseUrl).toString(),
  new URL('/teams', baseUrl).toString(),
  new URL('/privacy-policy', baseUrl).toString(),
  ...new Set(
    characters
      .map(characterSlug)
      .filter(Boolean)
      .map((slug) => new URL(`/characters/${encodeURIComponent(slug)}`, baseUrl).toString()),
  ),
]

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.flatMap((url) => [
    '  <url>',
    `    <loc>${escapeXml(url)}</loc>`,
    `    <lastmod>${lastmod}</lastmod>`,
    '  </url>',
  ]),
  '</urlset>',
  '',
].join('\n')

await writeFile(outputPath, sitemap)
console.log(`Generated sitemap with ${urls.length} URLs at ${outputPath}`)
