import fs from 'fs'
const html = fs.readFileSync('reference/home.html', 'utf8')
const styles = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1])
fs.writeFileSync('reference/inline-styles.css', styles.join('\n/* ---- */\n'))
console.log('styles', styles.length, 'bytes', fs.statSync('reference/inline-styles.css').size)
