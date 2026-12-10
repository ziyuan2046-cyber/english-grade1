import { useSyncExternalStore } from 'react'

export type ReviewKind = 'word' | 'sentence'
export type ReviewEntry = {
  kind: ReviewKind
  en: string
  zh: string
  ipa?: string
  emoji?: string
  src?: string
}
export type SavedReview = ReviewEntry & { id: string }
type BookReview = { entries: SavedReview[]; attempts: number }
type ReviewState = Record<string, BookReview>

const STORAGE_KEY = 'waiyan-review-v1'
const EMPTY_BOOK: BookReview = { entries: [], attempts: 0 }
const listeners = new Set<() => void>()

export function reviewId({ kind, en }: ReviewEntry) {
  const text = en.normalize('NFKC').trim().toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ')
  return `${kind}:${text}`
}

function readStorage(): ReviewState {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    const books: ReviewState = {}
    for (const [key, value] of Object.entries(data)) {
      if (!/^g[1-6]-(up|down)$/.test(key) || !value || !Array.isArray(value.entries)) continue
      const entries: SavedReview[] = value.entries.filter((entry: unknown): entry is SavedReview => {
        if (!entry || typeof entry !== 'object') return false
        const item = entry as Partial<SavedReview>
        return (item.kind === 'word' || item.kind === 'sentence') && typeof item.en === 'string' && !!item.en.trim()
          && typeof item.zh === 'string' && (item.ipa === undefined || typeof item.ipa === 'string')
          && (item.emoji === undefined || typeof item.emoji === 'string')
          && (item.src === undefined || (typeof item.src === 'string' && item.src.startsWith('./audio/')))
      }).map((entry: ReviewEntry) => ({ ...entry, id: reviewId(entry) }))
      books[key] = {
        entries: [...new Map(entries.map(entry => [entry.id, entry])).values()],
        attempts: Number.isSafeInteger(value.attempts) && value.attempts > 0 ? value.attempts : 0,
      }
    }
    return books
  } catch { return {} }
}

let state = readStorage()
let storageAvailable = true

function notify() { listeners.forEach(listener => listener()) }

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

if (typeof window !== 'undefined') window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY && event.key !== null) return
  state = readStorage()
  notify()
})

function update(bookId: string, change: (review: BookReview) => BookReview) {
  const latest = storageAvailable ? readStorage() : state
  state = { ...latest, [bookId]: change(latest[bookId] ?? EMPTY_BOOK) }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    storageAvailable = true
  } catch { storageAvailable = false }
  notify()
}

export function useReview(bookId: string) {
  return useSyncExternalStore(subscribe, () => state[bookId] ?? EMPTY_BOOK, () => EMPTY_BOOK)
}

export function toggleReview(bookId: string, entry: ReviewEntry) {
  const id = reviewId(entry)
  update(bookId, review => ({
    ...review,
    entries: review.entries.some(item => item.id === id)
      ? review.entries.filter(item => item.id !== id)
      : [...review.entries, { ...entry, id }],
  }))
}

export function recordReview(bookId: string, id: string, mastered: boolean) {
  update(bookId, review => {
    if (!review.entries.some(entry => entry.id === id)) return review
    return {
      attempts: review.attempts + 1,
      entries: mastered ? review.entries.filter(entry => entry.id !== id) : review.entries,
    }
  })
}
