import React, { useEffect, useMemo, useRef, useState } from 'react'
import { fetchTranscripts, fetchVideos } from '../utils/fetchers'
import { shuffleNoAdjacency } from '../utils/shuffle'

export default function ReelsFeed() {
  const [videos, setVideos] = useState([])
  const [transcriptsByCat, setTranscriptsByCat] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const feedRef = useRef(null)

  useEffect(() => {
    let mounted = true
    async function boot() {
      try {
        setLoading(true)
        const [vs, ts] = await Promise.all([fetchVideos(), fetchTranscripts()])
        if (!mounted) return
        // Filter for only YouTube links we can parse
        const ytOnly = vs.filter(v => typeof v.url === 'string' && v.url.includes('youtu'))
        // Shuffle so no adjacent *video IDs* match
        const dedup = shuffleNoAdjacency(ytOnly, (x) => x.url)
        setVideos(dedup)
        setTranscriptsByCat(ts)
        setError('')
      } catch (e) {
        setError(e?.message || 'Failed to load data')
      } finally {
        if (mounted) setLoading(false)
      }
    }
    boot()
    return () => { mounted = false }
  }, [])

  const onClipEnd = () => {
    // Optional auto-advance by scrolling to next card (keeps UX smooth)
    const next = Math.min(activeIndex + 1, videos.length - 1)
    setActiveIndex(next)
    const el = feedRef.current?.children?.[next]
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const cards = useMemo(() => videos, [videos])

  if (loading) return <div className="feed"><div className="card"><div className="player-shell skeleton" /></div></div>
  if (error) return <div style={{ padding: 18, color: '#ffb4b4' }}>Error: {error}</div>

  return (
    <div ref={feedRef} className="feed" onScroll={(e) => {
      // track active by nearest snap position
      const idx = Math.round(e.currentTarget.scrollTop / e.currentTarget.clientHeight)
      if (idx !== activeIndex) setActiveIndex(idx)
    }}>
      {cards.map((item, i) => (
        <div key={`${item.url}-${i}`}>
          <ReelItem
            item={item}
            transcriptsByCat={transcriptsByCat}
            active={i === activeIndex}
            onEnd={onClipEnd}
          />
        </div>
      ))}
    </div>
  )
}

function ReelItem(props) {
  const Lazy = React.useMemo(() => React.lazy(() => import('./ReelCard.jsx')), [])
  return (
    <React.Suspense fallback={<section className="card"><div className="player-shell skeleton" /></section>}>
      <Lazy {...props} />
    </React.Suspense>
  )
}
