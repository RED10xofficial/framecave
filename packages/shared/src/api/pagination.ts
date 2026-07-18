import type { PaginatedResponse } from '../types/admin'

/** Accepts paginated `{ data, pagination }` or a legacy plain array response. */
export function normalizePaginatedResponse<T>(
  raw: PaginatedResponse<T> | T[],
  page: number,
  limit: number
): PaginatedResponse<T> {
  if (Array.isArray(raw)) {
    const total = raw.length
    const offset = (page - 1) * limit
    return {
      data: raw.slice(offset, offset + limit),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    }
  }

  return {
    data: Array.isArray(raw.data) ? raw.data : [],
    pagination: raw.pagination ?? {
      page,
      limit,
      total: 0,
      totalPages: 1,
    },
  }
}
