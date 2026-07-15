export function seededRandom(seed, index) {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0
  }
  h = h ^ (h >>> 16) ^ (index * 2654435761)
  return (h >>> 0) / 4294967296
}
