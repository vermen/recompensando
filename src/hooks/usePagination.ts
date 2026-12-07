import { useCallback, useState } from 'react'

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function usePagination<T>(items: readonly T[], pageSize: number) {
  const [requestedPage, setRequestedPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  // Si la lista se acorta, se muestra la última página disponible sin tocar el estado.
  const page = clamp(requestedPage, 1, totalPages)
  const start = (page - 1) * pageSize

  const setPage = useCallback(
    (nextPage: number) => setRequestedPage(clamp(nextPage, 1, totalPages)),
    [totalPages],
  )

  return { page, totalPages, pageItems: items.slice(start, start + pageSize), setPage }
}
