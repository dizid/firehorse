/**
 * Last build step: stop the build when a page in the sitemap was not prerendered
 * properly. vite-ssg only logs render errors and exits 0, so a database hiccup once
 * published two blog pages saying "Error connecting to database" (T-1162).
 */
import { existsSync, readFileSync } from 'node:fs'

const sitemap = readFileSync('dist/sitemap.xml', 'utf-8')
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname)

const problems = []
for (const path of paths) {
  const file = path === '/' ? 'dist/index.html' : `dist${path}.html`
  if (!existsSync(file)) {
    problems.push(`${path}: no prerendered file`)
    continue
  }
  const html = readFileSync(file, 'utf-8')
  if (html.includes('Error connecting to database')) problems.push(`${path}: database error in page`)
  else if (path.startsWith('/blog/') && !html.includes('<article')) problems.push(`${path}: post content missing`)
}

if (problems.length > 0) {
  console.error(`[check-dist] ${problems.length} broken page(s):\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log(`[check-dist] ${paths.length} pages OK`)
