import { Headphones, ListMusic, Pause, Play } from 'lucide-react'
import type { TextSection } from '../data/curriculum'
import { usePlayer } from '../lib/player'

export function PassageActions({ section, showZh, toggleChinese }: { section: TextSection; showZh: boolean; toggleChinese: () => void }) {
  const { play, track, playing } = usePlayer()
  const queue = section.tracks.map(({ src, label }) => ({ src, title: `${section.title} · ${label}` }))
  const original = section.original
  const active = original && track?.src === original.src && playing
  const queued = !original && queue.length > 0 && playing && track?.queue?.length === queue.length && track.queue.every((entry, i) => entry.src === queue[i].src)
  return <div className="passage-actions">
    <button type="button" className="study-secondary" aria-pressed={showZh} onClick={toggleChinese}>{showZh ? '隐藏中文' : '显示中文'}</button>
    {original ? <>
      <button type="button" className="study-action" onClick={() => play({ src: original.src, title: section.title, subtitle: original.label })}>{active ? <Pause size={17} /> : <Headphones size={17} />}{active ? '暂停整篇' : '播放整篇'} </button>
      {queue.length > 0 && <button type="button" className="study-secondary" onClick={() => play({ ...queue[0], subtitle: section.subtitle, queue })}><ListMusic size={17} />分段连播</button>}
    </> : queue.length > 0 && <button type="button" className="study-action" onClick={() => play(queued && track ? track : { ...queue[0], subtitle: section.subtitle, queue })}>{queued ? <Pause size={17} /> : <Play size={17} />}{queued ? '暂停播放' : '播放本课'}（{queue.length} 段）</button>}
  </div>
}
