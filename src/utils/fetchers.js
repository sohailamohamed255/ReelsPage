const VIDEO_API = 'https://api.jsonbin.io/v3/b/689b3a9cae596e708fc82c19/latest?meta=false'
const TRANSCRIPT_API = 'https://api.jsonbin.io/v3/b/689b3ab243b1c97be91c75da/latest?meta=false'

export async function fetchVideos() {
  const r = await fetch(VIDEO_API)
  if (!r.ok) throw new Error('Failed to load videos')
  // Expecting array of objects with at least: url, category, subcategory, creatorName, creatorAvatar, skillLabel
  const data = await r.json()
  return Array.isArray(data) ? data : (data.videos ?? [])
}

export async function fetchTranscripts() {
  const r = await fetch(TRANSCRIPT_API)
  if (!r.ok) throw new Error('Failed to load transcripts')
  // Expecting: { [category]: [ "text...", ... ] }
  return await r.json()
}

export function pickRandomTranscript(transcriptsByCat, category) {
  const list = transcriptsByCat?.[category] || []
  if (!list.length) return ''
  return list[Math.floor(Math.random() * list.length)]
}
