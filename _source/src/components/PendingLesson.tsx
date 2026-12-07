import BookLink from './BookLink'
export default function PendingLesson({ kind = '课文和教材原声' }: { kind?: string }) {
 return <section className="card my-4 p-5" aria-label={`${kind}待补充`}>
  <h2 className="text-lg font-extrabold">{kind}待补充</h2>
  <BookLink to="/wordbook" className="study-secondary mt-3">先学习本册参考词汇</BookLink>
 </section>
}
