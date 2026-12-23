import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'

const base = resolve('site')
const types = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.zip': 'application/zip',
  '.tgz': 'application/gzip',
  '.xml': 'application/xml',
  '.map': 'application/json',
  '.txt': 'text/plain',
  '.md': 'text/plain',
}

createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
    if (pathname.includes('\\') || pathname.includes(':')) throw Error()
    const file = resolve(base, '.' + pathname + (pathname.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(base + sep)) throw Error()
    const data = await readFile(file)
    const type =
      types[extname(file)] || (file.endsWith('LICENSE') ? 'text/plain' : 'application/octet-stream')
    res.writeHead(200, {
      'Content-Type': type + (type.startsWith('text/') ? '; charset=utf-8' : ''),
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'no-cache',
    })
    res.end(data)
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
    res.end(await readFile('site/404.html').catch(() => 'Page unavailable'))
  }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', function () {
  console.log(`Mono UI at http://127.0.0.1:${this.address().port}/`)
})
