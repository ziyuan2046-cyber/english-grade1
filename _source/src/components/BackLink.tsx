import { ArrowLeft } from 'lucide-react'
import BookLink from './BookLink'

type BackLinkProps = { children: string; className?: string } & (
  { to?: string; href?: never } | { href: string; to?: never }
)

export default function BackLink({ children, className, to = '/', href }: BackLinkProps) {
  const style = className ? `study-back ${className}` : 'study-back'
  const label = <><ArrowLeft size={16} aria-hidden="true" /><span>{children}</span></>
  return href ? <a href={href} className={style}>{label}</a> : <BookLink to={to} className={style}>{label}</BookLink>
}
