// Local deterministic mirror of https://artefakt.mov/ for pixel-diff verification.
// Proxies through Node fetch (more reliable TLS than headless Chrome here) and caches
// every response under reference/mirror-cache/ so repeated captures are identical.
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

const ORIGIN = 'https://artefakt.mov'
const PORT = 4173
const CACHE = 'reference/mirror-cache'
fs.mkdirSync(CACHE, { recursive: true })

function cachePath(url) {
  return path.join(CACHE, crypto.createHash('sha1').update(url).digest('hex'))
}

async function fetchUpstream(url, reqHeaders = {}) {
  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
    Referer: ORIGIN + '/',
    ...(reqHeaders.range ? { Range: reqHeaders.range } : {}),
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const r = await fetch(url, { headers })
      if (r.ok || r.status === 206) return r
      if (r.status === 404 || r.status === 403) return r
    } catch (e) {
      if (attempt === 3) throw e
      await new Promise(ok => setTimeout(ok, 300 * (attempt + 1)))
    }
  }
  return null
}

const server = http.createServer(async (req, res) => {
  const url = ORIGIN + req.url
  const cp = cachePath(url + '|' + (req.headers.range || ''))
  if (fs.existsSync(cp)) {
    const meta = JSON.parse(fs.readFileSync(cp + '.json', 'utf8'))
    res.writeHead(meta.status, meta.headers)
    fs.createReadStream(cp).pipe(res)
    return
  }
  try {
    const upstream = await fetchUpstream(url, { range: req.headers.range })
    if (!upstream) {
      res.writeHead(502)
      res.end('mirror fetch failed')
      return
    }
    const type = upstream.headers.get('content-type') || 'application/octet-stream'
    const isText = /text\/|javascript|json|xml/i.test(type)
    let body = Buffer.from(await upstream.arrayBuffer())
    if (isText && req.headers.range === undefined) {
      let s = body.toString('utf8')
      s = s.replaceAll('https:\\/\\/artefakt.mov', `http:\\/\\/localhost:${PORT}`)
      s = s.replaceAll('https://artefakt.mov', `http://localhost:${PORT}`)
      body = Buffer.from(s, 'utf8')
    }
    const headers = {
      'content-type': type,
      'content-length': String(body.length),
      'access-control-allow-origin': '*',
    }
    if (upstream.headers.get('content-range')) headers['content-range'] = upstream.headers.get('content-range')
    const status = upstream.status
    fs.writeFileSync(cp, body)
    fs.writeFileSync(cp + '.json', JSON.stringify({ status, headers }))
    res.writeHead(status, headers)
    res.end(body)
  } catch (e) {
    console.error('ERR', url, e.message)
    res.writeHead(502)
    res.end('mirror error')
  }
})

server.listen(PORT, '127.0.0.1', () => console.log('Mirror listening at http://localhost:' + PORT))
