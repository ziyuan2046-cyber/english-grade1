import { ArrowUpRight, BookText, Check } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import PendingLesson from '../components/PendingLesson'
import BookLink from '../components/BookLink'
import StudyHeading from '../components/StudyHeading'
import SentenceSections from '../components/SentenceSections'
import { PassageActions } from '../components/PassageActions'
import { useBook, BookPlaceholder } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'
import { GRADE_ONE_READINGS } from '../data/gradeOneReadings'

export default function Texts() {
  const { book } = useBook()
  const { units } = useCurriculum()
  const [params, setParams] = useSearchParams()
  const [showZh, setShowZh] = useState(true)
  const unit = units.find(item => String(item.id) === params.get('unit')) ?? units[0]
  const section = unit?.texts.find(item => item.id === params.get('lesson')) ?? unit?.texts[0]
  const select = (key: string, value: string) => setParams(previous => {
    const next = new URLSearchParams(previous)
    next.set(key, value)
    if (key === 'unit') next.delete('lesson')
    return next
  }, { replace: true })

  return <main className="course-page">
    <StudyHeading icon={BookText} title="课文句子" detail={`${book.label} · 逐句跟读`} />
    {!unit ? <BookPlaceholder section="课文" /> : <>
      <section className="card study-picker-panel" aria-label="课文目录">
        <h2 className="study-group-heading">课文目录</h2>
        <div className="text-unit-picker" role="group" aria-label="选择课文单元">
          {units.map(item => <button type="button" className="study-tab" key={item.id} aria-pressed={item.id === unit.id} onClick={() => select('unit', String(item.id))}>
            <span className="text-tab-code">{item.code}</span><span>{item.titleZh}</span>{item.id === unit.id && <Check className="text-tab-mark" size={16} aria-hidden="true" />}
          </button>)}
        </div>
        {book.id === 'g1-up' && <div className="text-reading-links">{GRADE_ONE_READINGS.map(reading => <BookLink key={reading.id} to={`/book-section/${reading.id}`} className="study-secondary">
          <span aria-hidden="true">{reading.emoji}</span><span>{reading.zh}</span><ArrowUpRight size={15} aria-hidden="true" />
        </BookLink>)}</div>}
      </section>
      {!section ? <PendingLesson /> : <section className="passage-stack" aria-labelledby="selected-lesson">
        <div className="card study-picker-panel">
          <p className="study-kicker">{unit.code} · {unit.titleZh}</p>
          <h2 id="selected-lesson" className="study-group-heading">{unit.title}</h2>
          <div className="study-tab-row" role="group" aria-label="选择课文篇目">{unit.texts.map(item => <button key={item.id} type="button" className="study-tab" onClick={() => select('lesson', item.id)} aria-pressed={item.id === section.id}>{item.title}</button>)}</div>
          <PassageActions section={section} showZh={showZh} toggleChinese={() => setShowZh(v => !v)} />
        </div>
        <SentenceSections unit={unit} section={section} showZh={showZh} />
      </section>}
    </>}
  </main>
}
