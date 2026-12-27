// Phase A baseline: 1:1 recovered content from https://artefakt.mov/about/
export const ABOUT = {
  hero: {
    content: 'artefakt.mov is a film production company in Frankfurt and Berlin. We shoot, produce and finish commercials and music videos with camera, code or both.',
    title: ['Artefakt', '.mov'],
  },
  about: {
    left: 'About us',
    index: '01',
    right: 'from set to screen',
    video: '/about/media/about-hero.mp4',
    statement:
      'We are a production company first. We shoot live action ourselves, and our in-house VFX and AI team takes it further: on set, in post or from scratch.',
  },
  services: {
    left: 'HOW WE WORK',
    index: '02',
    right: 'End to End',
    title: 'We think production from the inside out.',
    items: [
      {
        title: 'Full Production',
        bullets: [
          'Commercials, brand films & music videos',
          'Sports, lifestyle & talent shoots',
          'Frankfurt, Berlin and on location',
        ],
        video: '/about/media/about-full.mp4',
        poster: '/about/media/about-full.webp',
      },
      {
        title: 'Hybrid Production',
        bullets: [
          'Live action extended with VFX and AI',
          'AI extensions, no reshoot needed',
          'One team from treatment to delivery',
        ],
        video: '/about/media/about-nightography.mp4',
        poster: '/about/media/about-nightography.webp',
      },
      {
        title: 'AI Production',
        bullets: ['Fully AI-generated films', 'AI look development & worlds', 'AI & rights advisory'],
        video: '/about/media/about-comdirect.mp4',
        poster: '/about/media/about-comdirect.webp',
      },
      {
        title: 'Post Production',
        bullets: [
          'Editorial, color & finishing',
          'VFX, 3D & compositing (Houdini, Nuke)',
          'Versions for every format and market',
        ],
        video: '/about/media/about-post.mp4',
        poster: '/about/media/about-post.webp',
      },
    ],
  },
  team: {
    left: 'Meet the team',
    index: '03',
    title: 'Producers, directors, VFX and AI artists. One team across Frankfurt and Berlin.',
    members: [
      { first: 'Jan', last: 'Leister', role: 'EXEC. PRODUCER\n& CO-FOUNDER', index: '(01)', model: 'jan' },
      { first: 'Daniel', last: 'Buro', role: 'CREATIVE EXEC. PRODUCER\n& CO-FOUNDER', index: '(02)', model: 'daniel' },
      { first: 'Julian', last: 'Ticona Cuba', role: 'HEAD OF BERLIN\n& ECD', index: '(03)', model: 'julian' },
      { first: 'Manuel', last: 'Sielaff', role: 'HEAD OF POST\nPRODUCTION', index: '(04)', model: 'manuel' },
      { first: 'Aleksei', last: 'Michel', role: 'VFX & 3D\nARTIST', index: '(05)', model: 'aleksei' },
      { first: 'Serhii', last: 'Mysak', role: 'DIRECTOR\n& AI ARTIST', index: '(06)', model: 'serhii' },
      { first: 'Linyou', last: 'Xie', role: 'VFX & AI\nARTIST', index: '(07)', model: 'linyou' },
      { first: 'Inna', last: 'Schwarz', role: 'PRODUCTION\nASSISTANT', index: '(08)', model: 'inna' },
    ],
  },
  studios: {
    left: 'Studios',
    index: '04',
    right: 'Frankfurt · Berlin',
    route: { from: 'FFM', to: 'BER', km: 424 },
    cities: [
      {
        key: 'ffm',
        name: 'Frankfurt',
        address: ['artefakt.mov GmbH', 'Vilbeler Landstraße 36', '60386 Frankfurt am Main'],
        maps: 'https://www.openstreetmap.org/search?query=Vilbeler%20Landstra%C3%9Fe%2036%2C%2060386%20Frankfurt',
        timeZone: 'Europe/Berlin',
        large: { src: '/about/media/ffm-large.webp', pos: '50% 62%', caption: 'Meeting', dx: -4, dy: 6 },
        side: [
          { src: '/about/media/ffm-a.webp', pos: '50% 40%', caption: 'Wall', dx: 5, dy: -5 },
          { src: '/about/media/ffm-b.webp', pos: '50% 60%', caption: 'Ted', dx: 5, dy: 6 },
        ],
      },
      {
        key: 'ber',
        name: 'Berlin',
        address: ['artefakt.mov GmbH', 'Hamburger Platz 1', '13086 Berlin'],
        maps: 'https://www.openstreetmap.org/search?query=Hamburger%20Platz%201%2C%2013086%20Berlin',
        timeZone: 'Europe/Berlin',
        large: { src: '/about/media/ber-large.webp', pos: '50% 50%', caption: 'Lounge', dx: 4, dy: 6 },
        side: [
          { src: '/about/media/ber-a.webp', pos: '50% 45%', caption: 'Light', dx: -5, dy: -5 },
          { src: '/about/media/ber-b.webp', pos: '50% 50%', caption: 'Suite', dx: -5, dy: 6 },
        ],
      },
    ],
  },
  contact: {
    left: 'GET IN TOUCH',
    index: '05',
    right: 'info@artefakt.mov',
    title: [['Create'], ['with', 'us.']],
    email: 'info@artefakt.mov',
  },
}
