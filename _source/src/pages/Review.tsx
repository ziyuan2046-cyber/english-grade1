import { ArrowLeft, ArrowRight, BookA, BookText, Check, ListChecks, Maximize2, Minimize2, Pause, RotateCcw, Volume2 } from 'lucide-react'
import { useRef, useState } from 'react'
import BookLink from '../components/BookLink'
import ReviewMark from '../components/ReviewMark'
import SpeakButton from '../components/SpeakButton'
import { LandscapeCardDialog, StudyCardFace, StudyViewSwitch, type StudyView } from '../components/StudyCardView'
import StudyHeading from '../components/StudyHeading'
import WordAvatar from '../components/WordAvatar'
import { wordPicture } from '../data/wordPictures'
import { useBook } from '../lib/books'
import { usePlayer } from '../lib/player'
import { recordReview, useReview, type ReviewEntry, type ReviewKind, type SavedReview } from '../lib/review'

function ReviewAudio({ entry, large = false }: { entry: ReviewEntry; large?: boolean }) {
  const { play, track, playing } = usePlayer()
  const { src, en } = entry
  if (!src) return <SpeakButton text={en} size={large ? 'lg' : 'md'} />
  const active = track?.src === src && playing
  return <button type="button" className={`study-audio-icon${large ? ' review-card-audio' : ''}`} aria-label={`${active ? '暂停' : '播放'} ${en}`}
    onClick={() => play({ src, title: en, subtitle: '教材原声' })}>
    {active ? <Pause size={19} aria-hidden="true" /> : <Volume2 size={19} aria-hidden="true" />}
  </button>
}

function ReviewPractice({ entries, bookId, label, selectedId, onSelect }: {
  entries: SavedReview[]; bookId: string; label: string; selectedId: string | null; onSelect: (id: string) => void
}) {
  const [revealedId, setRevealedId] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(false)
  const expandButton = useRef<HTMLButtonElement>(null)
  const index = Math.max(0, entries.findIndex(entry => entry.id === selectedId))
  const current = entries[index]
  const revealed = revealedId === current.id
  const sentence = current.kind === 'sentence'
  const picture = sentence ? <BookText size="52%" /> : wordPicture(current.en) || current.en.charAt(0).toUpperCase()
  const fullLabel = `全屏${label}卡片`
  const close = () => setExpanded(false)
  const move = (offset: number) => {
    onSelect(entries[(index + offset + entries.length) % entries.length].id)
    setRevealedId(null)
  }
  const finish = (mastered: boolean) => {
    if (mastered && entries.length === 1) close()
    move(1)
    recordReview(bookId, current.id, mastered)
  }
  const previous = <button type="button" className="review-step-button" aria-label="上一条" title="上一条" disabled={entries.length < 2} onClick={() => move(-1)}><ArrowLeft size={19} aria-hidden="true" /><span>上一条</span></button>
  const next = <button type="button" className="review-step-button" aria-label="下一条" title="下一条" disabled={entries.length < 2} onClick={() => move(1)}><span>下一条</span><ArrowRight size={19} aria-hidden="true" /></button>
  const deck = (full: boolean) => <section
    className={`word-deck review-deck${full ? ' word-deck-landscape' : ''}${sentence ? ' review-sentence-deck' : ''}`}
    aria-label={`${label}练习`} onKeyDown={event => {
      if (entries.length < 2 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}>
    <div className="word-progress">
      <span>{label}练习</span>
      <span className="word-deck-tools">
        <span aria-live="polite">{index + 1} / {entries.length}</span>
        {full ? <button type="button" className="word-icon-button" aria-label="退出全屏" onClick={close}><Minimize2 size={20} aria-hidden="true" /></button>
          : <button ref={expandButton} type="button" className="word-icon-button" aria-haspopup="dialog" aria-label={fullLabel} title="横屏放大" onClick={() => setExpanded(true)}><Maximize2 size={20} aria-hidden="true" /></button>}
      </span>
    </div>
    <StudyCardFace en={current.en} zh={current.zh} pronunciation={current.ipa} picture={sentence ? picture : wordPicture(current.en, current.emoji) || current.emoji || picture}
      flipped={revealed} full={full} onFlip={() => setRevealedId(revealed ? null : current.id)} onStep={move} />
    <div className={full ? 'review-deck-controls review-deck-controls-full' : 'review-deck-controls'}>
      {full ? <>
        <div className="word-card-actions review-step-actions" role="group" aria-label="切换复练内容">{previous}{next}</div>
        <div className="review-center-play"><ReviewAudio entry={current} large /></div>
      </> : <div className="word-card-actions">{previous}<ReviewAudio entry={current} large />{next}</div>}
      <div className="review-grade-actions">
        <button type="button" className="study-secondary" onClick={() => finish(false)}><RotateCcw size={17} aria-hidden="true" />还要练</button>
        <button type="button" className="study-action" onClick={() => finish(true)}><Check size={18} aria-hidden="true" />已掌握</button>
      </div>
    </div>
  </section>

  return <>
    {deck(false)}
    {expanded && <LandscapeCardDialog label={fullLabel} close={close} returnFocus={expandButton}>{deck(true)}</LandscapeCardDialog>}
  </>
}

export default function Review() {
  const { book } = useBook()
  const { entries, attempts } = useReview(book.id)
  const [kind, setKind] = useState<ReviewKind>('word')
  const [view, setView] = useState<StudyView>('cards')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const words = entries.filter(entry => entry.kind === 'word')
  const sentences = entries.filter(entry => entry.kind === 'sentence')
  const visible = kind === 'word' ? words : sentences
  const label = kind === 'word' ? '错词' : '错句'
  const openCard = (entry: SavedReview) => {
    setSelectedId(entry.id)
    setView('cards')
  }
  const pickKind = (value: ReviewKind) => {
    if (value !== kind) setSelectedId(null)
    setKind(value)
  }

  return <main className="course-page review-page">
    <StudyHeading icon={ListChecks} title="复练" detail={book.label} />
    <dl className="review-stats" aria-label="本册复练统计">
      <div className="card"><dt>待练错词</dt><dd data-review-stat="word">{words.length}<small>词</small></dd></div>
      <div className="card"><dt>待练错句</dt><dd data-review-stat="sentence">{sentences.length}<small>句</small></dd></div>
      <div className="card"><dt>累计复练</dt><dd data-review-stat="attempts">{attempts}<small>次</small></dd></div>
    </dl>
    <div className="review-toolbar">
      <div className="card study-tab-row review-tabs" role="group" aria-label="选择复练内容">
        <button type="button" className="study-tab" aria-pressed={kind === 'word'} onClick={() => pickKind('word')}><BookA size={18} aria-hidden="true" />错词表</button>
        <button type="button" className="study-tab" aria-pressed={kind === 'sentence'} onClick={() => pickKind('sentence')}><BookText size={18} aria-hidden="true" />错句表</button>
      </div>
      <StudyViewSwitch view={view} onChange={setView} label="复练展示方式" />
    </div>
    {visible.length === 0 ? <section className="card review-empty">
      <h2 className="study-group-heading">本册暂无{label}</h2>
      <p>在{kind === 'word' ? '单词' : '句子'}旁点书签，即可加入复练。</p>
      <BookLink className="study-secondary" to={kind === 'word' ? '/wordbook' : '/texts'}>{kind === 'word' ? '去单词本' : '去课文'}<ArrowRight size={17} aria-hidden="true" /></BookLink>
    </section> : view === 'cards' ? <ReviewPractice key={kind} entries={visible} bookId={book.id} label={label} selectedId={selectedId} onSelect={setSelectedId} />
      : <section className={`word-list review-list${kind === 'sentence' ? ' review-sentence-list' : ''}`} aria-label={`${label}表`}>
        <ul>{visible.map(entry => <li key={entry.id} className="review-list-row">
          <button type="button" className="word-list-entry" onClick={() => openCard(entry)} aria-label={`用卡片练习 ${entry.en}`}>
            {entry.kind === 'word' && <WordAvatar emoji={entry.emoji} text={entry.en} size={44} />}
            <span className="word-list-copy"><strong lang="en">{entry.en}</strong>{entry.ipa && <span className="word-list-ipa">{entry.ipa}</span>}<span className="word-list-meaning">{entry.zh}</span></span>
          </button>
          <div className="review-inline-actions"><ReviewAudio entry={entry} /><ReviewMark entry={entry} /></div>
        </li>)}</ul>
      </section>}
  </main>
}
