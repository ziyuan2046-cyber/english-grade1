import { LibraryBig } from 'lucide-react'
import SupplementalResources from '../components/SupplementalResources'
import StudyHeading from '../components/StudyHeading'
import OriginalAudioList from '../components/OriginalAudioList'
import { useBook, BookPlaceholder } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'

export default function Resources() {
  const { book } = useBook()
  const { units, originals, partial } = useCurriculum()
  return <main className="course-page">
    <StudyHeading icon={LibraryBig} title={partial ? '辅助音频与参考来源' : '原始配套资料'} detail={book.label} />
    {!book.available ? <BookPlaceholder section="配套资料" /> : partial ? <SupplementalResources showSources /> : <>
      <p className="study-kicker">{originals.length} 段随书录音</p>
      {units.map(unit => <OriginalAudioList key={unit.id} title={`${unit.code} · ${unit.title}`} tracks={originals.filter(t => t.unitId === unit.id && t.group !== 'supplementary')} />)}
      <OriginalAudioList title="Supplementary activities · 附加习题" tracks={originals.filter(t => t.group === 'supplementary')} />
      <OriginalAudioList title="Reading for pleasure · 趣味阅读" tracks={originals.filter(t => t.group === 'reading')} />
    </>}
  </main>
}
