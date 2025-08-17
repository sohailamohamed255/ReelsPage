import React, { useMemo, useState } from 'react'
import Player from './Player'
import useIntersection from '../hooks/useIntersection'
import { pickRandomTranscript } from '../utils/fetchers'
import creatorImg from "../assets/creators/creatorImage.jpeg";

export default function ReelCard({ item, transcriptsByCat, active, onEnd }) {
  const { ref, inView } = useIntersection({ threshold: 0.65 })
  const [likes, setLikes] = useState(() => Number(localStorage.getItem(`likes:${item.url}`) || 0))
  const [showComments, setShowComments] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false) // collapsed by default
  const [commentInput, setCommentInput] = useState('')
  const [comments, setComments] = useState(() => {
    const raw = localStorage.getItem(`comments:${item.url}`)
    return raw ? JSON.parse(raw) : []
  })

  const transcript = useMemo(
    () => pickRandomTranscript(transcriptsByCat, item.category),
    [item.category, transcriptsByCat]
  )


  const like = () => {
    const v = likes + 1
    setLikes(v)
    localStorage.setItem(`likes:${item.url}`, String(v))
  }

  const share = async () => {
    const payload = {
      title: `Learning: ${item.category} — ${item.subcategory}`,
      text: 'Check this 10s micro-learning reel!',
      url: location.href
    }
    try {
      if (navigator.share) await navigator.share(payload)
      else {
        await navigator.clipboard.writeText(`${payload.title}\n${payload.text}\n${payload.url}`)
        alert('Link copied to clipboard!')
      }
    } catch {}
  }

  const addComment = (e) => {
    e.preventDefault()
    if (!commentInput.trim()) return
    const next = [{ text: commentInput.trim(), ts: Date.now() }, ...comments].slice(0, 50)
    setComments(next)
    localStorage.setItem(`comments:${item.url}`, JSON.stringify(next))
    setCommentInput('')
  }
const toggleTranscript = () => {
    setIsExpanded(!isExpanded)
  }

  return (
    <section ref={ref} className="card" aria-label={`${item.category} / ${item.subcategory}`}>
      <Player url={item.url} active={active && inView} onClipEnd={onEnd} />
      <div className="creator">
        <img src={creatorImg} alt={item.creatorName || "Creator"} className="creator-avatar" />
        <div className="creator-name">{item.creatorName || "Creator"}</div>
      </div>
      <div className="badges">
        <div className="badge">{item.category}</div>
        {item.subcategory ? <div className="badge">{item.subcategory}</div> : null}
        {item.skillLabel ? <div className="badge">Skill: {item.skillLabel}</div> : null}
      </div>

      <div className="actions">
        <button className="action-btn" onClick={like} title="Love">❤️</button>
        <div style={{ textAlign: 'center', fontSize: 12, color: '#c9d5eb' }}>{likes}</div>
        <button className="action-btn" onClick={share} title="Share">📤</button>
        <button className="action-btn" onClick={() => setShowComments(v => !v)} title="Comments">💬</button>
      </div>

      <div className="transcript" aria-live="polite">
        <p className={`transcript-text ${isExpanded ? "expanded" : "collapsed"}`}>
          {transcript || '…'}
        </p>
        {transcript && transcript.length > 60 && (
          <button
            className="transcript-toggle"
            onClick={(e) => {
              e.stopPropagation()
              toggleTranscript()
            }}
          >
            {isExpanded ? 'Show less' : 'Show more'}
          </button>
        )}
      </div>

      {showComments && (
        <div className="comments">
          <form onSubmit={addComment}>
            <input
              placeholder="Add a comment to remember…"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
            />
          </form>
          <div className="comment-list">
            {comments.map((c, i) => (
              <div key={i} className="comment">{c.text}</div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
