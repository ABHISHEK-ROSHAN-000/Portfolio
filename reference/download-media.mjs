import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { HOME } from '../src/data/home.js'

const ORIGIN = 'https://artefakt.mov'
const OUT = 'public/media'
fs.mkdirSync(OUT, { recursive: true })

const urls = new Set()
for (const w of HOME.works.selectedWorks) {
  urls.add(w.src)
  urls.add(w.poster)
  urls.add(w.image)
}
urls.add(HOME.expertise.globe.fallbackVideo)
urls.add(HOME.expertise.globe.fallbackPoster)

const map = {}
for (const refUrl of urls) {
  const url = refUrl.startsWith('http') ? refUrl : ORIGIN + refUrl
  const base = path.basename(new URL(url).pathname)
  const file = path.join(OUT, base)
  map[url] = '/media/' + base
  if (fs.existsSync(file) && fs.statSync(file).size > 1000) {
    console.log('SKIP', path.basename(file), Math.round(fs.statSync(file).size / 1024) + 'KB')
    continue
  }
  try {
    execFileSync('curl.exe', [
      '-s', '-L', '--retry', '4', '--retry-delay', '1', '--max-time', '180',
      '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      '-H', 'Referer: https://artefakt.mov/',
      '-o', file, url,
    ], { stdio: 'pipe' })
    const size = fs.statSync(file).size
    console.log('OK  ', path.basename(file), Math.round(size / 1024) + 'KB')
  } catch (e) {
    console.log('FAIL', path.basename(file), e.message.slice(0, 120))
  }
}
fs.writeFileSync('src/data/localMedia.js', 'export const LOCAL_MEDIA = ' + JSON.stringify(map, null, 2) + '\n')
