import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

export default function StudyHeading({ icon: Icon, title, detail, children }: {
  icon: LucideIcon | string; title: string; detail?: string; children?: ReactNode
}) {
  return <header className="study-banner">
    <span className="study-banner-icon" aria-hidden="true">{typeof Icon === 'string' ? Icon : <Icon size={25} />}</span>
    <div className="study-banner-copy"><h1>{title}</h1>{detail && <p>{detail}</p>}</div>
    {children}
  </header>
}
