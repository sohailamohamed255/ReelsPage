export function parseYouTubeId(url) {
  if (!url) return null
  try {
    const u = new URL(url)
    if (u.hostname === 'youtu.be') return u.pathname.slice(1)
    if (u.searchParams.get('v')) return u.searchParams.get('v')
    const m = u.pathname.match(/\/embed\/([a-zA-Z0-9_-]{6,})/)
    if (m) return m[1]
  } catch { /* ignore */ }
  // raw id?
  if (/^[a-zA-Z0-9_-]{6,}$/.test(url)) return url
  return null
}
