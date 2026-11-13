import { ChevronLeft, ChevronRight } from 'lucide-react'

/** Pagination Laravel (data.current_page, data.last_page, data.links) */
export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.last_page <= 1) return null

  const { current_page, last_page } = pagination
  const pages = []
  const start = Math.max(1, current_page - 2)
  const end = Math.min(last_page, current_page + 2)
  for (let i = start; i <= end; i++) pages.push(i)

  const btn = 'flex h-9 w-9 items-center justify-center rounded-full border text-sm transition-colors'

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      <button
        onClick={() => onPageChange(current_page - 1)}
        disabled={current_page === 1}
        className={`${btn} border-beige text-ink disabled:opacity-40`}
        aria-label="Page précédente"
      >
        <ChevronLeft size={16} />
      </button>

      {start > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className={`${btn} border-beige text-ink`}>1</button>
          {start > 2 && <span className="px-1 text-ink/40">…</span>}
        </>
      )}

      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`${btn} ${p === current_page ? 'border-cocoa bg-cocoa text-cream' : 'border-beige text-ink hover:border-cocoa'}`}
        >
          {p}
        </button>
      ))}

      {end < last_page && (
        <>
          {end < last_page - 1 && <span className="px-1 text-ink/40">…</span>}
          <button onClick={() => onPageChange(last_page)} className={`${btn} border-beige text-ink`}>
            {last_page}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(current_page + 1)}
        disabled={current_page === last_page}
        className={`${btn} border-beige text-ink disabled:opacity-40`}
        aria-label="Page suivante"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  )
}
