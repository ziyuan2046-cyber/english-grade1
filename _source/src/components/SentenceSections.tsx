import { Pause, Play, Volume2 } from 'lucide-react'
import SpeakButton from './SpeakButton'
import ReviewMark from './ReviewMark'
import type { Unit, TextSection } from '../data/curriculum'
import { usePlayer } from '../lib/player'

export default function SentenceSections({ unit, section, showZh }: { unit?: Unit; section: TextSection; showZh: boolean }) {
  const { play, track, playing } = usePlayer()
  return <div className="passage-stack">{section.tracks.map((part, i) => {
    const lines = section.lines.map((line, index) => ({ ...line, index })).filter(line => (line.audio ?? 0) === i)
    const active = track?.src === part.src && playing
    return <section key={part.src} className="card passage-card" aria-label={`${section.title} ${part.label}`}>
      <div className="passage-part">
        <h3>{section.original ? part.label : `音频 ${i + 1} · ${part.label}`}</h3>
        <button type="button" className="study-secondary" data-track="1" aria-label={`${active ? '暂停' : '播放'} ${unit ? `${unit.code} ` : ''}${section.title} ${part.label}`} onClick={() => play({ src: part.src, title: `${section.title} · ${part.label}`, subtitle: unit?.code ?? '教材原声' })}>
          {active ? <Pause size={16} /> : <Play size={16} />}{active ? '暂停本段' : '播放本段'}
        </button>
      </div>
      {lines.length ? <ol>{lines.map(line => {
        const lineActive = !!line.src && track?.src === line.src && playing
        return <li key={line.index} className={`passage-line${lineActive ? ' is-playing' : ''}`}>
          <span className="passage-number" aria-hidden="true">{line.index + 1}</span>
          <div className="passage-copy"><p lang="en">{line.en}</p>{showZh && <p>{line.zh}</p>}</div>
          <div className="review-inline-actions">
          {line.src ? <button type="button" className="study-audio-icon" data-line-audio aria-label={`${lineActive ? '暂停' : '播放'} ${line.en}`} onClick={() => play({ src: line.src!, title: line.en, subtitle: `${section.title} · 教材原声` })}>{lineActive ? <Pause size={19} /> : <Volume2 size={19} />}</button> : <SpeakButton text={line.en} />}
          <ReviewMark entry={{ kind: 'sentence', en: line.en, zh: line.zh, src: line.src }} />
          </div>
        </li>
      })}</ol> : <p className="p-4 text-sm text-ink/65">本段配套音频已保留，暂无核对后的逐句文字。</p>}
    </section>
  })}</div>
}
