import { ArrowLeft, ArrowRight, BookA, BookText, Check, Eye, EyeOff, ListChecks, Pause, RotateCcw, Volume2 } from 'lucide-react'
import { useState } from 'react'
import BookLink from '../components/BookLink'
import ReviewMark from '../components/ReviewMark'
import SpeakButton from '../components/SpeakButton'
import StudyHeading from '../components/StudyHeading'
import { useBook } from '../lib/books'
import { usePlayer } from '../lib/player'
import { recordReview, useReview, type ReviewEntry, type ReviewKind, type SavedReview } from '../lib/review'

function ReviewAudio({ entry }: { entry: ReviewEntry }) {
  const { play, track, playing } = usePlayer()
  const { src, en } = entry
  if (!src) return <SpeakButton text={en} />
  const active = track?.src === src && playing
  return <button type="button" className="study-audio-icon" aria-label={`${active ? '暂停' : '播放'} ${en}`} onClick={() => play({ src, title: en, subtitle: '教材原声' })}>
    {active ? <Pause size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
  </button>
}

function ReviewPractice({ entries, bookId, label }: { entries: SavedReview[]; bookId: string; label: string }) {
  const [currentId, setCurrentId] = useState(entries[0].id)
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const index = Math.max(0, entries.findIndex(entry => entry.id === currentId))
  const current = entries[index]
  const revealed = revealedId === current.id
  const move = (offset: number) => {
    setCurrentId(entries[(index + offset + entries.length) % entries.length].id)
    setRevealedId(null)
  }
  const finish = (mastered: boolean) => {
    move(1)
    recordReview(bookId, current.id, mastered)
  }

  return <section className="card review-practice" aria-label={`${label}练习`}>
    <div className="review-practice-top">
      <span className="study-kicker">{label}练习</span>
      <div className="review-stepper">
        <button type="button" className="study-audio-icon" aria-label="上一条" disabled={entries.length < 2} onClick={() => move(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
        <span aria-live="polite">{index + 1} / {entries.length}</span>
        <button type="button" className="study-audio-icon" aria-label="下一条" disabled={entries.length < 2} onClick={() => move(1)}><ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </div>
    <div className="review-prompt" aria-live="polite">
      <p lang="en">{current.en}</p>
      {revealed && <div id="review-answer"><p>{current.zh}</p>{current.ipa && <p>{current.ipa}</p>}</div>}
    </div>
    <div className="review-practice-actions">
      <ReviewAudio entry={current} />
      <button type="button" className="study-secondary" aria-expanded={revealed} onClick={() => setRevealedId(revealed ? null : current.id)}>
        {revealed ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}{revealed ? '隐藏释义' : '查看释义'}
      </button>
    </div>
    <div className="review-grade-actions">
      <button type="button" className="study-secondary" onClick={() => finish(false)}><RotateCcw size={17} aria-hidden="true" />还要练</button>
      <button type="button" className="study-action" onClick={() => finish(true)}><Check size={18} aria-hidden="true" />已掌握</button>
    </div>
  </section>
}

export default function Review() {
  const { book } = useBook()
  const { entries, attempts } = useReview(book.id)
  const [kind, setKind] = useState<ReviewKind>('word')
  const words = entries.filter(entry => entry.kind === 'word')
  const sentences = entries.filter(entry => entry.kind === 'sentence')
  const visible = kind === 'word' ? words : sentences
  const label = kind === 'word' ? '错词' : '错句'

  return <main className="course-page">
    <StudyHeading icon={ListChecks} title="复练" detail={book.label} />
    <dl className="review-stats" aria-label="本册复练统计">
      <div className="card"><dt>待练错词</dt><dd data-review-stat="word">{words.length}<small>词</small></dd></div>
      <div className="card"><dt>待练错句</dt><dd data-review-stat="sentence">{sentences.length}<small>句</small></dd></div>
      <div className="card"><dt>累计复练</dt><dd data-review-stat="attempts">{attempts}<small>次</small></dd></div>
    </dl>
    <div className="card study-tab-row review-tabs" role="group" aria-label="选择复练内容">
      <button type="button" className="study-tab" aria-pressed={kind === 'word'} onClick={() => setKind('word')}><BookA size={18} aria-hidden="true" />错词表</button>
      <button type="button" className="study-tab" aria-pressed={kind === 'sentence'} onClick={() => setKind('sentence')}><BookText size={18} aria-hidden="true" />错句表</button>
    </div>
    {visible.length ? <>
      <ReviewPractice key={kind} entries={visible} bookId={book.id} label={label} />
      <section className="card review-list" aria-label={`${label}表`}>
        <h2 className="study-group-heading">{label}表</h2>
        <ul>{visible.map(entry => <li key={entry.id} className="review-list-row">
          <div className="passage-copy"><p lang="en">{entry.en}</p><p>{entry.zh}</p></div>
          <div className="review-inline-actions"><ReviewAudio entry={entry} /><ReviewMark entry={entry} /></div>
        </li>)}</ul>
      </section>
    </> : <section className="card review-empty">
      <h2 className="study-group-heading">本册暂无{label}</h2>
      <p>在{kind === 'word' ? '单词' : '句子'}旁点书签，即可加入复练。</p>
      <BookLink className="study-secondary" to={kind === 'word' ? '/wordbook' : '/texts'}>{kind === 'word' ? '去单词本' : '去课文'}<ArrowRight size={17} aria-hidden="true" /></BookLink>
    </section>}
  </main>
}
