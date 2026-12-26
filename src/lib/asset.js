import { LOCAL_MEDIA } from '../data/localMedia.js'

// Locally cached media from the reference site (to be swapped with your own assets).
// Everything else goes through Vite's same-origin /ref proxy so WebGL textures,
// GLB models and JSON fetches are not CORS-tainted.
export const MEDIA_BASE = '/ref'

export function asset(url) {
  if (!url || typeof url !== 'string') return url
  const clean = url.split('?')[0]
  if (LOCAL_MEDIA[clean]) return LOCAL_MEDIA[clean]
  if (url.startsWith('https://artefakt.mov/')) return MEDIA_BASE + url.slice('https://artefakt.mov'.length)
  return url
}
