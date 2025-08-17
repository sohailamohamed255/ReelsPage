export function shuffleNoAdjacency(arr, keyFn = (x) => x) {
  // Returns a new array shuffled so no adjacent items have the same key
  const src = [...arr]
  const out = []
  while (src.length) {
    src.sort(() => Math.random() - 0.5)
    let placed = false
    for (let i = 0; i < src.length; i++) {
      const candidate = src[i]
      const prev = out[out.length - 1]
      if (!prev || keyFn(candidate) !== keyFn(prev)) {
        out.push(candidate)
        src.splice(i, 1)
        placed = true
        break
      }
    }
    if (!placed) {
      // if impossible due to all same keys, just push one and continue
      out.push(src.shift())
    }
  }
  return out
}
