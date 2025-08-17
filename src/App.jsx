import React from 'react'
import ReelsFeed from './components/ReelsFeed'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">Edu<span>Reels</span></div>
        <div className="meta">PWA • Micro-learning</div>
      </header>
      <main>
        <ReelsFeed />
      </main>
    </div>
  )
}
