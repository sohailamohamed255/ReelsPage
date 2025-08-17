import { useEffect, useRef, useState } from 'react'

export default function useIntersection(options = { root: null, rootMargin: '0px', threshold: 0.6 }) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), options)
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [options.root, options.rootMargin, options.threshold])

  return { ref, inView }
}
