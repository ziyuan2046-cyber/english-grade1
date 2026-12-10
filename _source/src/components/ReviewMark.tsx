import { BookmarkCheck, BookmarkPlus } from 'lucide-react'
import { useBook } from '../lib/books'
import { reviewId, toggleReview, useReview, type ReviewEntry } from '../lib/review'

export default function ReviewMark({ entry, className = '' }: { entry: ReviewEntry; className?: string }) {
  const { book } = useBook()
  const { entries } = useReview(book.id)
  const marked = entries.some(item => item.id === reviewId(entry))
  const label = entry.kind === 'word' ? '错词' : '错句'
  const action = marked ? `移出${label}表` : `加入${label}表`
  return <button type="button" className={`review-mark ${className}`} aria-pressed={marked}
    aria-label={`${label}标记：${entry.en}`} title={action} data-review-mark={entry.kind}
    onPointerDown={event => event.stopPropagation()} onClick={event => { event.stopPropagation(); toggleReview(book.id, entry) }}>
    {marked ? <BookmarkCheck size={19} aria-hidden="true" /> : <BookmarkPlus size={19} aria-hidden="true" />}
  </button>
}
