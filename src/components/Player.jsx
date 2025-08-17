import React, { useEffect, useRef, useState } from 'react'
import { parseYouTubeId } from '../utils/parseYouTubeId'

function loadYT() {
  return new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(window.YT)
    const prev = document.getElementById('yt-iframe-api')
    if (!prev) {
      const tag = document.createElement('script')
      tag.id = 'yt-iframe-api'
      tag.src = 'https://www.youtube.com/iframe_api'
      document.body.appendChild(tag)
    }
    const timer = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(timer)
        resolve(window.YT)
      }
    }, 50)
  })
}

export default function Player({ url, active, onClipEnd }) {
  const containerRef = useRef(null)
  const playerRef = useRef(null)
  const [ready, setReady] = useState(false)
  const [startEnd, setStartEnd] = useState({ start: 0, end: 10 })
  const videoId = parseYouTubeId(url)

  useEffect(() => {
    let destroyed = false
    if (!videoId) return

    loadYT().then((YT) => {
      if (destroyed) return
      playerRef.current = new YT.Player(containerRef.current, {
        videoId,
        host: 'https://www.youtube-nocookie.com', // reduce visible branding
        playerVars: {
          autoplay: 1,
          controls: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          disablekb: 1,
          iv_load_policy: 3,
          fs: 0
        },
        events: {
          onReady: (e) => {
            const p = e.target
            try { p.mute() } catch {}
            const dur = Math.max(0, Math.floor(p.getDuration() || 0))
            const start = dur > 12 ? Math.floor(Math.random() * (dur - 11)) : 0
            const end = Math.min(dur || 10, start + 10)
            setStartEnd({ start, end })
            // Load exact 10s clip
            p.loadVideoById({ videoId, startSeconds: start, endSeconds: end, suggestedQuality: 'small' })
            setReady(true)
          },
          onStateChange: (e) => {
            // 0 = ended
            if (e.data === 0) {
              // loop a new random 10s slice so the reel feels continuous
              const p = e.target
              const dur = Math.max(0, Math.floor(p.getDuration() || 0))
              const prevStart = startEnd.start
              let start = dur > 12 ? Math.floor(Math.random() * (dur - 11)) : 0
              if (Math.abs(start - prevStart) < 4 && dur > 20) start = (start + 7) % (dur - 10)
              const end = Math.min(dur || 10, start + 10)
              setStartEnd({ start, end })
              p.loadVideoById({ videoId, startSeconds: start, endSeconds: end, suggestedQuality: 'small' })
              if (typeof onClipEnd === 'function') onClipEnd()
            }
          }
        }
      })
    })

    return () => {
      destroyed = true
      try { playerRef.current?.destroy() } catch {}
    }
  }, [videoId])

  // Play/pause based on visibility
  useEffect(() => {
    const p = playerRef.current
    if (!p) return
    try {
      if (active) p.playVideo()
      else p.pauseVideo()
    } catch {}
  }, [active])

  return (
    <div className="player-shell">
      {!ready && <div className="player-cover skeleton"></div>}
      <div ref={containerRef} className="player-iframe"></div>
    </div>
  )
}
