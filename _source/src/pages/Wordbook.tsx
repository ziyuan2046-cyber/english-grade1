import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookA, Maximize2, Minimize2, Search, X } from 'lucide-react'
import SpeakButton from '../components/SpeakButton'
import ReviewMark from '../components/ReviewMark'
import StudyHeading from '../components/StudyHeading'
import { LandscapeCardDialog, StudyCardFace, StudyViewSwitch, type StudyView } from '../components/StudyCardView'
import WordAvatar from '../components/WordAvatar'
import { BookPlaceholder, useBook } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'
import { prefetchPronunciations } from '../lib/speak'
import { wordPicture } from '../data/wordPictures'

const normalize = (value: string) => value.trim().toLowerCase().replaceAll('’', "'")

export default function Wordbook() {
  const { book } = useBook()
  const { units, partial, extraWordGroups, wordCount: total } = useCurriculum()
  const [chapter, setChapter] = useState(String(units[0]?.id ?? 'all'))
  const [query, setQuery] = useState('')
  const [view, setView] = useState<StudyView>('cards')
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const expandButton = useRef<HTMLButtonElement>(null)

  const groups = [
    ...units.map(unit => ({ id: String(unit.id), title: unit.title, subtitle: unit.titleZh, code: unit.code, words: unit.words, color: unit.color, tint: unit.tint })),
    ...extraWordGroups.map(group => ({ ...group, code: '', color: '#4F46E5', tint: '#EEF1FF' })),
  ]
  const keyword = normalize(query)
  const filtered = groups
    .filter(group => chapter === 'all' || chapter === group.id)
    .map(group => ({ ...group, words: group.words.filter(word => [word.en, word.form ?? '', word.zh, group.title, group.subtitle, group.code].some(text => normalize(text).includes(keyword))) }))
    .filter(group => group.words.length)
  const entries = filtered.flatMap(group => group.words.map(word => ({ word, group })))
  const entry = entries[index]
  const currentWord = entry?.word.en
  const nextWord = entries[index + 1]?.word.en
  const closeExpanded = () => setExpanded(false)
  const openExpanded = () => setExpanded(true)
  useEffect(() => {
    if (view === 'cards' && currentWord) return prefetchPronunciations(currentWord, nextWord)
  }, [view, currentWord, nextWord])
  const reset = () => { setIndex(0); setFlipped(false) }
  const step = (delta: number) => {
    setIndex(current => Math.max(0, Math.min(entries.length - 1, current + delta)))
    setFlipped(false)
  }
  const flashcard = (full = false) => {
    if (!entry) return null
    const picture = wordPicture(entry.word.en, entry.word.emoji)
    return <section className={full ? 'word-deck word-deck-landscape' : 'word-deck'} aria-label="单词卡片" onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === 'ArrowLeft' && index > 0) { event.preventDefault(); step(-1) }
      if (event.key === 'ArrowRight' && index < entries.length - 1) { event.preventDefault(); step(1) }
    }}>
      <div className="word-progress">
        <span>{entry.group.title}</span>
        <span className="word-deck-tools"><span aria-live="polite">{index + 1} / {entries.length}</span>
          <ReviewMark entry={{ kind: 'word', en: entry.word.en, zh: entry.word.zh, ipa: entry.word.ipa, emoji: entry.word.emoji }} />
          {full ? <button type="button" aria-label="退出全屏" title="退出全屏" className="word-icon-button" onClick={closeExpanded}><Minimize2 size={20} /></button>
            : <button type="button" ref={expandButton} aria-haspopup="dialog" aria-label="全屏单词卡片" title="横屏放大" className="word-icon-button" onClick={openExpanded}><Maximize2 size={20} /></button>}
        </span>
      </div>
      <StudyCardFace en={entry.word.en} zh={entry.word.zh} pronunciation={[entry.word.ipa, entry.word.form].filter(Boolean).join(' · ')}
        picture={picture || entry.word.en.charAt(0).toUpperCase()} flipped={flipped} full={full} onFlip={() => setFlipped(value => !value)} onStep={step} />
      <div className="word-card-actions">
        <button type="button" disabled={index === 0} onClick={() => step(-1)} aria-label="上一个单词" title="上一个单词"><ArrowLeft size={20} /> 上一个</button>
        <SpeakButton key={entry.word.en} text={entry.word.en} size="lg" />
        <button type="button" disabled={index === entries.length - 1} onClick={() => step(1)} aria-label="下一个单词" title="下一个单词">下一个 <ArrowRight size={20} /></button>
      </div>
    </section>
  }

  return <main className="wordbook-view">
    <StudyHeading icon={BookA} title="单词本" detail={total > 0 ? `${book.label} · ${partial ? '参考词汇' : '全册词汇'} · ${total} 词` : book.label} />
    {!book.available ? <BookPlaceholder section="单词" /> : <div className="wordbook-layout">
      <nav className="card chapter-nav study-picker-panel" aria-label="词汇目录">
        <h2>词汇目录</h2>
        <div className="chapter-options">
          <button type="button" aria-pressed={chapter === 'all'} onClick={() => { setChapter('all'); reset() }}>
            <span className="chapter-code">全册</span><span className="chapter-label">全部词汇</span><span className="chapter-count">{total}</span>
          </button>
          {groups.map(group => <button type="button" key={group.id} aria-pressed={chapter === group.id} onClick={() => { setChapter(group.id); reset() }}>
            <span className="chapter-code">{group.code || '附录'}</span><span className="chapter-label">{group.subtitle}</span><span className="chapter-count">{group.words.length}</span>
          </button>)}
        </div>
      </nav>
      <section className="min-w-0" aria-label="词汇练习">
        <div className="wordbook-tools">
          <label className="word-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">搜索当前分类</span>
            <input id="word-search" type="search" value={query} placeholder={chapter === 'all' ? '搜索全册词汇' : '搜索本组单词'} onChange={e => { setQuery(e.target.value); reset() }} />
          </label>
          <StudyViewSwitch view={view} onChange={setView} label="单词展示方式" />
        </div>
        {!entry ? <div className="word-empty" role="status"><p>没有找到匹配的词汇</p><button type="button" onClick={() => { setQuery(''); reset() }}><X size={16} />清除搜索</button></div>
          : view === 'cards' ? <>
            {flashcard()}
            {expanded && <LandscapeCardDialog label="全屏单词卡片" close={closeExpanded} returnFocus={expandButton}>{flashcard(true)}</LandscapeCardDialog>}
          </> : <div className="word-list">{filtered.map(group => <section key={group.id}>
            <h2>{group.title} <span>{group.words.length} 词</span></h2>
            <ul>{group.words.map(word => <li key={word.en}>
              <button type="button" className="word-list-entry" onClick={() => {
                setIndex(entries.findIndex(item => item.word === word && item.group.id === group.id)); setFlipped(false); setView('cards')
              }}>
                <WordAvatar emoji={word.emoji} text={word.en} color={group.color} size={44} />
                <span className="word-list-copy"><strong>{word.en}</strong>{(word.ipa || word.form) && <span className="word-list-ipa">{[word.ipa, word.form].filter(Boolean).join(' · ')}</span>}<span className="word-list-meaning">{word.zh}</span></span>
              </button>
              <div className="review-inline-actions">
                <SpeakButton text={word.en} color={group.color} tint={group.tint} />
                <ReviewMark entry={{ kind: 'word', en: word.en, zh: word.zh, ipa: word.ipa, emoji: word.emoji }} />
              </div>
            </li>)}</ul>
          </section>)}</div>}
      </section>
    </div>}
  </main>
}
