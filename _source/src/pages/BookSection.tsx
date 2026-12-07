import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { BookOpen, ArrowRight } from 'lucide-react'
import PendingLesson from '../components/PendingLesson'
import BookLink from '../components/BookLink'
import OriginalAudioList from '../components/OriginalAudioList'
import StudyHeading from '../components/StudyHeading'
import { PassageActions } from '../components/PassageActions'
import SentenceSections from '../components/SentenceSections'
import { GRADE_ONE_READINGS } from '../data/gradeOneReadings'
import { useBook } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'

export default function BookSection() {
  const { book } = useBook()
  const { extras, originals, sections, intro, partial } = useCurriculum()
  const { sectionId } = useParams()
  const [showZh, setShowZh] = useState(true)
  const reading = book.id === 'g1-up' ? GRADE_ONE_READINGS.find(item => item.id === sectionId) : undefined
  if (reading) return <main className="course-page">
    <StudyHeading icon={reading.emoji} title={reading.title} detail={`${book.label} · ${reading.section.subtitle}`} />
    <div className="card study-picker-panel"><p className="study-kicker">听读课文 · 教材原声</p><PassageActions section={reading.section} showZh={showZh} toggleChinese={() => setShowZh(v => !v)} /></div>
    <SentenceSections section={reading.section} showZh={showZh} />
    {reading.id === 'beijing' && <section className="card study-picker-panel"><h2 className="study-group-heading">第 47 页 · 课后活动</h2><p lang="en">Show a picture of Beijing’s colours.</p>{showZh && <p className="mt-1 text-sm text-ink/70">展示一张能体现北京色彩的图片。</p>}</section>}
  </main>
  const section = [...intro, ...sections].find(item => item.id === sectionId)
  if (!section) return <main className="course-page"><StudyHeading icon={BookOpen} title="未找到此目录" /></main>
  return <main className="course-page">
    <StudyHeading icon={section.emoji} title={section.title} detail={`${book.label} · ${section.zh}${section.page ? ` · P${section.page}` : ''}`} />
    {partial ? <PendingLesson kind={`${section.title} 原文与原声`} /> : sectionId === 'wrap-up' ? <section className="card study-picker-panel">
      <h2 className="study-group-heading">综合复习 · 内容待补充</h2><p className="mb-3 text-sm text-ink/70">已按教材目录保留第 37 页，待核对原文和配套音频后补充。</p><BookLink to="/texts" className="study-secondary">复习六个单元 <ArrowRight size={16} /></BookLink>
    </section> : <>
      {book.id === 'g1-up' && <BookLink to="/book-section/bear-picks-apples" className="home-extra"><span className="home-extra-icon" aria-hidden="true">🍎</span><span className="home-extra-text"><strong>The bear picks apples</strong><small>小熊摘苹果 · 趣味阅读</small></span><ArrowRight size={18} aria-hidden="true" /></BookLink>}
      <OriginalAudioList title="附录与趣味阅读" tracks={extras.slice(1)} />
      <OriginalAudioList title="Supplementary activities · 原始习题音频" description="按教材页码排列，未提供的页面保留。" tracks={originals.filter(t => t.group === 'supplementary')} />
      <OriginalAudioList title="Reading for pleasure · 原始趣味阅读" tracks={originals.filter(t => t.group === 'reading')} />
    </>}
  </main>
}
