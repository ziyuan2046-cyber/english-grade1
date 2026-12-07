import { ArrowRight, Headphones } from 'lucide-react'
import SupplementalResources from '../components/SupplementalResources'
import OriginalAudioList from '../components/OriginalAudioList'
import StudyHeading from '../components/StudyHeading'
import BookLink from '../components/BookLink'
import { GRADE_ONE_READINGS } from '../data/gradeOneReadings'
import { useBook, BookPlaceholder } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'

export default function Extras() {
  const { book } = useBook()
  const { extras, partial } = useCurriculum()
  return <main className="course-page">
    <StudyHeading icon={Headphones} title="跟读乐园" detail={`${book.label} · ${partial ? '参考词汇辅助发音' : '附录与趣味阅读'}`} />
    {!book.available ? <BookPlaceholder section="跟读" /> : <>
      {book.id === 'g1-up' && <div className="study-reading-grid">{GRADE_ONE_READINGS.map(reading => <BookLink key={reading.id} to={`/book-section/${reading.id}`} className="home-extra">
        <span className="home-extra-icon" aria-hidden="true">{reading.emoji}</span><span className="home-extra-text"><strong>{reading.title}</strong><small>{reading.zh} · 教材原声</small></span><ArrowRight size={18} aria-hidden="true" />
      </BookLink>)}</div>}
      {partial ? <SupplementalResources /> : <OriginalAudioList title="配套音频" tracks={extras} />}
      <BookLink to="/resources" className="study-secondary">{partial ? '查看来源及待补内容' : '查看原始音频与习题'} <ArrowRight size={16} aria-hidden="true" /></BookLink>
    </>}
  </main>
}
