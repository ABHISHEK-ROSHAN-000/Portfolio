// All media is local under public/ — resolve against the deployment base path.
const BASE = import.meta.env.BASE_URL || '/'

export function asset(url) {
  if (!url) return url
  if (/^(https?:|data:|blob:|mailto:)/.test(url)) return url
  const s = String(url)
  if (s.startsWith(BASE)) return s
  return BASE + s.replace(/^\//, '')
}

export const basePath = BASE
