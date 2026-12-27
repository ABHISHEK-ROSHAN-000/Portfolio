// Phase B: Abhishek Roshan portfolio content (reference layout/structure preserved)
export const ABOUT = {
  hero: {
    content:
      'Abhishek Roshan is a web developer based in India. I build fast, responsive websites for clients — clean code, thoughtful layouts, and pages that load in a snap on any device.',
    title: ['Abhishek', 'Roshan'],
  },
  about: {
    left: 'About us',
    index: '01',
    right: 'from idea to launch',
    video: '/portfolio/videos/reviso.mp4',
    statement:
      'I build fast, responsive websites with a strong emphasis on clean code, mobile-first layouts, and performance. Working with clients, startups, and NGOs as a freelance web developer to ship websites that look sharp and load fast.',
  },
  services: {
    left: 'HOW I WORK',
    index: '01',
    right: 'End to End',
    title: 'I think websites from the inside out.',
    items: [
      {
        title: 'Website Development',
        bullets: [
          'Client builds & marketing sites',
          'Web apps & dashboards',
          'Clean, maintainable code',
        ],
        video: '/portfolio/videos/reviso.mp4',
        poster: '/portfolio/images/reviso/main.webp',
      },
      {
        title: 'Responsive Web Design',
        bullets: [
          'Mobile-first layouts',
          'Thoughtful visual hierarchy',
          'Accessible interfaces',
        ],
        video: '/portfolio/videos/monkey-mind.mp4',
        poster: '/portfolio/images/monkey-mind/main.webp',
      },
      {
        title: 'CMS & Backend Setup',
        bullets: [
          'Content management systems',
          'Firebase integration',
          'Data & authentication flows',
        ],
        video: '/portfolio/videos/pawshome.mp4',
        poster: '/portfolio/images/pawshome/main.webp',
      },
      {
        title: 'Speed & SEO',
        bullets: [
          'Lean bundles & light assets',
          'Core Web Vitals',
          'On-page SEO basics',
        ],
        video: '/portfolio/videos/ina.mp4',
        poster: '/portfolio/images/ina/main.webp',
      },
    ],
  },
  team: {
    left: 'My skills',
    index: '02',
    right: 'Tools & stack',
    title: 'HTML, CSS, JavaScript, Vite and Firebase. The tools I use to build fast, responsive websites.',
    members: [
      { first: 'HTML', last: 'CSS', role: 'MARKUP & STYLING\nMOBILE-FIRST, ACCESSIBLE', index: '(01)', model: 'a' },
      { first: 'JavaScript', last: 'ES6+', role: 'INTERACTIVITY\nDOM, APIs, FETCH', index: '(02)', model: 'a' },
      { first: 'Vite', last: 'Tooling', role: 'BUILD & PERFORMANCE\nLEAN BUNDLES, FAST HMR', index: '(03)', model: 'a' },
      { first: 'Firebase', last: 'Auth', role: 'DATA & AUTH\nFIREBASE INTEGRATION', index: '(04)', model: 'a' },
      { first: 'Responsive', last: 'Design', role: 'MOBILE-FIRST\nCROSS-BROWSER POLISH', index: '(05)', model: 'a' },
      { first: 'CMS &', last: 'Backend', role: 'CONTENT SYSTEMS\nSCALABLE STRUCTURE', index: '(06)', model: 'a' },
      { first: 'Speed &', last: 'SEO', role: 'CORE WEB VITALS\nON-PAGE SEO BASICS', index: '(07)', model: 'a' },
    ],
  },
  studios: {
    left: 'WHERE I WORK',
    index: '03',
    right: 'India · Worldwide',
    route: { from: 'IND', to: 'WORLDWIDE', km: 'none' },
    cities: [
      {
        key: 'ffm',
        name: 'India',
        address: ['Abhishek Roshan', 'Freelance web developer', 'India'],
        maps: 'https://www.openstreetmap.org/search?query=India',
        timeZone: 'Asia/Kolkata',
        large: { src: '/about/media/ffm-large.webp', pos: '50% 62%', caption: 'Meeting', dx: -4, dy: 6 },
        side: [
          { src: '/portfolio/images/reviso/main.webp', pos: '50% 50%', caption: 'Reviso', dx: 5, dy: -5 },
          { src: '/portfolio/images/monkey-mind/main.webp', pos: '50% 50%', caption: 'Monkey Mind', dx: 5, dy: 6 },
        ],
      },
      {
        key: 'ber',
        name: 'Worldwide',
        address: ['Available for thoughtful projects', 'Remote & worldwide', 'abhishekroshan.dev@gmail.com'],
        maps: null,
        timeZone: 'UTC',
        large: { src: '/portfolio/images/pawshome/main.webp', pos: '50% 50%', caption: 'PawsHome', dx: 4, dy: 6 },
        side: [
          { src: '/portfolio/images/ina/main.webp', pos: '50% 50%', caption: 'inA', dx: -5, dy: -5 },
          { src: '/portfolio/images/reviso/1.webp', pos: '50% 50%', caption: 'Reviso — UI', dx: -5, dy: 6 },
        ],
      },
    ],
  },
  contact: {
    left: 'GET IN TOUCH',
    index: '04',
    right: 'abhishekroshan.dev@gmail.com',
    title: [['Let’s'], ['build', 'something.']],
    email: 'abhishekroshan.dev@gmail.com',
  },
}
