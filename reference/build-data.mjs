import fs from 'fs'

const html = fs.readFileSync('reference/home.html', 'utf8')

function attr(tag, name) {
  const m = tag.match(new RegExp(name + '="([^"]*)"'))
  return m ? m[1].replace(/&amp;/g, '&') : ''
}
function unesc(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#8212;/g, '—').replace(/&nbsp;/g, ' ')
}

// SVG wordmark
const logoSvg = html.match(/<a href="https:\/\/artefakt\.mov" aria-label="Home"[^>]*>(<svg[\s\S]*?<\/svg>)<\/a>/)[1]
const pathD = logoSvg.match(/<path d="([^"]+)"/)[1]
fs.writeFileSync('src/data/svg.js', `export const WORDMARK_PATH = ${JSON.stringify(pathD)}\n`)

// 5 selected works cards
const cardTags = [...html.matchAll(/<a href="(https:\/\/artefakt\.mov\/work\/[^"]+)" aria-label="([^"]+)" data-title="([^"]+)"\s+data-type="([^"]+)"\s+data-client="([^"]+)" data-date="([^"]+)"[\s\S]*?data-video="([^"]+)"\s+data-image="([^"]+)"[\s\S]*?data-src="([^"]+)"\s+data-poster="([^"]+)"/g)]
const selectedWorks = cardTags.map(m => ({
  url: m[1],
  label: unesc(m[2]),
  title: unesc(m[3]),
  type: unesc(m[4]),
  client: unesc(m[5]),
  date: unesc(m[6]),
  video: m[7],
  image: m[8],
  src: m[9],
  poster: m[10],
}))

// 19 grid entries
const gridTags = [...html.matchAll(/<div class="grid-work [^"]*"\s+data-slug="([^"]+)"\s+data-loop="([^"]+)"\s+data-image="([^"]+)"/g)]
const gridWorks = gridTags.map(m => ({ slug: m[1], loop: m[2], image: m[3] }))

// Services (4 blocks)
const serviceBlocks = [...html.matchAll(/<div class="services-title shuffle[^"]*">\s*<div>([^<]+)<\/div>\s*<div>\((\d+)\)<\/div>[\s\S]*?<div class="services-content[^"]*">([^<]*(?:<br \/>[^<]*)*)<\/div>/g)]
  .map(m => ({ title: unesc(m[1]), index: m[2], content: unesc(m[3]).replace(/\r/g, '').split('<br />').map(x => x.trim()) }))

const data = {
  siteUrl: 'https://artefakt.mov',
  header: {
    logo: 'artefakt.mov',
    pages: ['Works', 'About'],
    socials: [
      { label: 'Instagram', href: 'https://instagram.com/artefakt.mov', external: true },
      { label: 'info@artefakt.mov', href: 'mailto:info@artefakt.mov' },
    ],
    studio: ['Production studio', 'Frankfurt / Berlin'],
  },
  hero: {
    title: ['FILM PRODUCTION.', 'REIMAGINED.'],
    content: 'artefakt.mov is a hybrid production company fusing high-end commercial work with a drive to explore the unconventional.',
  },
  works: {
    index: '01',
    label: 'Selected works',
    total: '05',
    seeAll: 'See all works',
    worksUrl: 'https://artefakt.mov/works/',
    plane: {
      video: 'https://artefakt.mov/wp-content/uploads/2026/06/P0073_EA_DC_12s_07_4x3.mp4',
      image: 'https://artefakt.mov/wp-content/uploads/2026/06/Still-2026-06-12-133736_1.1.1.jpg',
    },
    selectedWorks,
    gridWorks,
  },
  identity: {
    index: '02',
    left: 'Our identity',
    right: 'Camera or Code?',
    titleLines: [
      ['A', 'hybrid'],
      ['film'],
      ['production'],
    ],
    tag: 'Visual Engineering',
    base: 'https://artefakt.mov/wp-content/themes/gl/public/identity/',
    v: '202611301016.1795992428',
    poster16x9: 'https://artefakt.mov/wp-content/themes/gl/public/identity/poster-16x9.webp?v=202611301016.1795992428',
    poster1x1: 'https://artefakt.mov/wp-content/themes/gl/public/identity/poster-1x1.webp?v=202611301016.1795992428',
    alt: 'Behind the scenes on artefakt.mov shoots: crew, cameras, lights and sets',
  },
  expertise: {
    index: '03',
    left: 'Expertise',
    right: 'From vision to screen',
    title: 'WE SHOOT. WE PRODUCE. WE FINISH. COMMERCIALS MADE FROM PASSION.',
    services: serviceBlocks,
    globe: {
      base: 'https://artefakt.mov/wp-content/themes/gl/public/expertise-globe/',
      v: '202611170025',
      works: 'comdirect,future-stars,nightography,raiffeisen,marc-michaelis,kasy,trailer,nachtschicht,marder,artelab-vol-2-overtime,anna-maria-rieder,magier,artelab-vol-1-vivid,cheyenne-jessica,huf-x-bonkers,tatjana-paller,wenn-das-liebe-ist,nothing-added,artelab-vol-3-mirage',
      fallbackVideo: 'https://artefakt.mov/wp-content/uploads/2026/02/Video_001_DV_V3_compressed.mp4',
      fallbackPoster: 'https://artefakt.mov/wp-content/themes/gl/public/video-posters/Video_001_DV_V3_compressed.webp?v=1794821200',
    },
  },
  footer: {
    company: 'ARTEFAKT.MOV GMBH',
    addresses: ['Vilbeler Landstraße 36', '60386 Frankfurt', '', 'Hamburger Platz 1', '13086 Berlin'],
    getInTouch: 'Get in touch',
    email: 'info@artefakt.mov',
    legals: 'https://artefakt.mov/legals/',
    credits: ['Website by', 'T. Monavon', 'https://thomasmonavon.com/', '&', 'G. Lallé', 'https://gregorylalle.com/'],
    backToTop: ':/ Back to top',
  },
}

fs.writeFileSync('src/data/home.js', 'export const HOME = ' + JSON.stringify(data, null, 2) + '\n')
console.log('selectedWorks', selectedWorks.length, 'gridWorks', gridWorks.length, 'services', serviceBlocks.length)
console.log(serviceBlocks)
