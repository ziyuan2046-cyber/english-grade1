import { useState } from 'react'
import { useParams } from 'react-router-dom'
import BackLink from '../components/BackLink'
import StudyHeading from '../components/StudyHeading'
import SentenceSections from '../components/SentenceSections'
import { PassageActions } from '../components/PassageActions'
import { useBook } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'

export default function TextReader() {
  const { book } = useBook()
  const { units } = useCurriculum()
  const { unitId, sectionId } = useParams()
  const unit = units.find(item => item.id === Number(unitId))
  const section = unit?.texts.find(item => item.id === sectionId)
  const [showZh, setShowZh] = useState(true)
  if (!unit || !section) return <div className="course-page"><h1 className="text-xl font-extrabold">没有找到这篇课文</h1><BackLink className="mt-4" to="/texts">回到目录</BackLink></div>
  return <main className="course-page">
    <StudyHeading icon={unit.emoji} title={section.title} detail={`${book.label} · ${unit.code} · ${section.subtitle}`} />
    <div className="card study-picker-panel"><PassageActions section={section} showZh={showZh} toggleChinese={() => setShowZh(v => !v)} /></div>
    <SentenceSections unit={unit} section={section} showZh={showZh} />
  </main>
}
