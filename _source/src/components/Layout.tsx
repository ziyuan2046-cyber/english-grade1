import BookStatusNotice from './BookStatusNotice'
import BackLink from './BackLink'
import { BookA, BookText, Home, Headphones, ListChecks } from 'lucide-react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useBook } from '../lib/books'
import { usePlayer } from '../lib/player'
import MiniPlayer from './MiniPlayer'
import BookPicker from './BookPicker'

const NAV = [
  { to: '/', label: '首页', icon: Home },
  { to: '/texts', label: '课文', icon: BookText },
  { to: '/wordbook', label: '单词本', icon: BookA },
  { to: '/extras', label: '跟读', icon: Headphones },
  { to: '/review', label: '复练', icon: ListChecks },
]
export default function Layout() {
  const { book } = useBook()
  const { track } = usePlayer()
  const { pathname } = useLocation()
  const isUnitReading = pathname.startsWith('/read/')
  const reading = isUnitReading || (book.id === 'g1-up' && /^\/book-section\/(beijing|bear-picks-apples)$/.test(pathname))
  const activePath = reading ? '/texts'
    : pathname.startsWith('/book-section/') || pathname === '/resources' ? '/extras'
    : /^\/(unit|learn|watch)\//.test(pathname) ? '/' : pathname
  useEffect(() => {
    window.scrollTo({ top: 0 })
    document.title = `外研英语 · ${book.label} | 单词 · 课文 · 视频`
  }, [pathname, book.id])
  const wide = pathname === '/' || pathname === '/wordbook' || pathname === '/texts' || pathname === '/review'
  const backTo = isUnitReading ? `/texts?unit=${pathname.split('/')[2]}&lesson=${pathname.split('/')[3]}` : reading ? '/texts' : '/'
  const backLabel = reading ? '返回课文目录' : pathname === '/resources' && book.partial ? '返回本册目录'
    : pathname === '/resources' || pathname.startsWith('/book-section/') ? '返回课本目录' : '返回首页'
  return <div className={`mx-auto min-h-[100dvh] w-full ${wide ? 'max-w-[70rem]' : 'max-w-[54rem]'} ${track ? 'pb-[22rem]' : 'pb-28'}`}>
    {pathname !== '/' && <>
      <div className="study-topbar flex items-center justify-between gap-2">
        <BackLink to={backTo}>{backLabel}</BackLink>
        <BookPicker compact />
      </div>
      <div className="study-status"><BookStatusNotice /></div>
    </>}
    <div key={book.id} className={pathname === '/' ? undefined : 'study-page'} data-book-content={book.id}><Outlet /></div>
    <MiniPlayer />
    <nav aria-label="主导航" className="study-nav fixed inset-x-0 bottom-0 z-50">
      <div className="mx-auto flex max-w-[46rem] items-stretch">
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = activePath === to
          return <Link key={to} to={`${to}?book=${book.id}`} aria-current={active ? 'page' : undefined} className="study-nav-link">
            <span><Icon size={22} aria-hidden="true" /></span>{label}
          </Link>
        })}
      </div>
      <div style={{ height: 'env(safe-area-inset-bottom,0px)' }} />
    </nav>
  </div>
}
