import fs from 'fs'
const html = fs.readFileSync('reference/home.html', 'utf8')
const scripts = [...html.matchAll(/<script[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)]
console.log(scripts.map(m => `${m[1]} (${m[2].length})`))
const wanted = ['artefakt-footer-logo-js', 'gl-video-posters', 'gl-fix-noise-clock']
for (const [, id, body] of scripts) {
  if (wanted.includes(id)) {
    const name = id.replace(/-js$/, '')
    fs.writeFileSync('src/effects/' + name + '.js', body.trim() + '\n')
  }
}
