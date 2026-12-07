import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

type PaginationProps = {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
  label?: string
}

type PageSlot = number | 'start-gap' | 'end-gap'

const MAX_VISIBLE_PAGES = 7

function visibleSlots(page: number, totalPages: number): PageSlot[] {
  if (totalPages <= MAX_VISIBLE_PAGES) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }
  if (page <= 4) return [1, 2, 3, 4, 5, 'end-gap', totalPages]
  if (page >= totalPages - 3) {
    return [1, 'start-gap', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, 'start-gap', page - 1, page, page + 1, 'end-gap', totalPages]
}

function controlClass(active = false): string {
  return cn(
    'inline-flex h-9 min-w-9 items-center justify-center rounded-full border px-3 text-sm font-bold transition',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-ink',
    'disabled:pointer-events-none disabled:opacity-40',
    active
      ? 'border-gold bg-gold text-ink'
      : 'border-line text-cream/80 hover:border-gold/60 hover:text-gold',
  )
}

export function Pagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
  label = 'Paginación',
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  if (totalPages <= 1) return null

  const firstItem = (page - 1) * pageSize + 1
  const lastItem = Math.min(page * pageSize, totalItems)

  return (
    <nav
      aria-label={label}
      className="mt-6 flex flex-wrap items-center justify-between gap-3"
    >
      <p className="text-sm text-cream/60">
        Mostrando{' '}
        <span className="font-semibold text-cream/80">
          {firstItem}–{lastItem}
        </span>{' '}
        de <span className="font-semibold text-cream/80">{totalItems}</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          aria-label="Página anterior"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
          className={controlClass()}
        >
          <ChevronLeft className="size-4" />
          <span className="hidden sm:inline">Anterior</span>
        </button>

        {visibleSlots(page, totalPages).map((slot) =>
          typeof slot === 'number' ? (
            <button
              key={slot}
              type="button"
              aria-label={`Página ${slot}`}
              aria-current={slot === page ? 'page' : undefined}
              onClick={() => onPageChange(slot)}
              className={controlClass(slot === page)}
            >
              {slot}
            </button>
          ) : (
            <span key={slot} aria-hidden="true" className="px-1 text-cream/40">
              …
            </span>
          ),
        )}

        <button
          type="button"
          aria-label="Página siguiente"
          disabled={page === totalPages}
          onClick={() => onPageChange(page + 1)}
          className={controlClass()}
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  )
}
