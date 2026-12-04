import SupplementalResources from '../components/SupplementalResources'
import { useBook, BookPlaceholder } from '../lib/books'
import { useCurriculum } from '../lib/useCurriculum'

import OriginalAudioList from '../components/OriginalAudioList'
export default function Resources() {
 const { book } = useBook()
 const { units: UNITS, originals: ORIGINAL_AUDIO, partial } = useCurriculum()

 if (partial) return <div className="px-4 py-6"><h1 className="text-2xl font-extrabold">辅助音频与参考来源</h1><p className="mt-2 text-sm font-semibold text-ink/50">外研英语 · {book.label}</p><SupplementalResources showSources /></div>

 return <div className="px-4 py-6"><h1 className="text-2xl font-extrabold">原始配套资料</h1>{!book.available ? <BookPlaceholder section="配套资料" /> : <><p className="mt-2 text-sm font-semibold leading-7 text-ink/55">{ORIGINAL_AUDIO.length} 段随书录音</p>
 {UNITS.map(u=><OriginalAudioList key={u.id} title={`${u.code} · ${u.title}`} tracks={ORIGINAL_AUDIO.filter(t=>t.unitId===u.id && t.group!=='supplementary')} />)}
 <OriginalAudioList title="Supplementary activities · 附加习题" tracks={ORIGINAL_AUDIO.filter(t=>t.group==='supplementary')} />
 <OriginalAudioList title="Reading for pleasure · 趣味阅读" tracks={ORIGINAL_AUDIO.filter(t=>t.group==='reading')} />
 </>}</div>
}
