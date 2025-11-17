import { computed, ref, watch, type Ref } from 'vue'
import type { User } from '../types/types'

export function useTableData(users: Ref<User[]>) {
  // Поиск и фильтрация
  const searchQuery = ref<string>('')
  const filterRole = ref<string>('')
  const filterStatus = ref<string>('')
  const dateFrom = ref<string>('')
  const dateTo = ref<string>('')

  // Сортировка
  const sortColumn = ref<keyof User>('id')
  const sortDirection = ref<'asc' | 'desc'>('asc')

  // Пагинация
  const currentPage = ref<number>(1)
  const initialPageSize = ref<number>(25)
  const pageSize = ref<number>(initialPageSize.value)

  // Фильтрация по роли
  const roleFilteredUsers = computed<User[]>(() => {
    if (!filterRole.value) {
      return users.value
    }
    return users.value.filter((user) => user.role === filterRole.value)
  })

  // Фильтрация по статусу
  const statusFilteredUsers = computed<User[]>(() => {
    if (!filterStatus.value) {
      return roleFilteredUsers.value
    }
    return roleFilteredUsers.value.filter((user) => user.status === filterStatus.value)
  })

  // Фильтрация по датам
  const dateFilteredUsers = computed<User[]>(() => {
    let filtered = statusFilteredUsers.value
    if (dateFrom.value) {
      const fromDate = new Date(dateFrom.value)
      filtered = filtered.filter((user) => {
        const userDate = new Date(user.registrationDate)
        return userDate >= fromDate
      })
    }
    if (dateTo.value) {
      const toDate = new Date(dateTo.value)
      toDate.setHours(23, 59, 59, 999)
      filtered = filtered.filter((user) => {
        const userDate = new Date(user.registrationDate)
        return userDate <= toDate
      })
    }
    return filtered
  })

  // Поиск
  const filteredAndSearchedUsers = computed<User[]>(() => {
    if (!searchQuery.value.trim()) {
      return dateFilteredUsers.value
    }
    const query = searchQuery.value.toLowerCase().trim()
    return dateFilteredUsers.value.filter((user) => {
      return (
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query) ||
        user.id.toString().includes(query)
      )
    })
  })

  // Сортировка
  const sortedUsers = computed<User[]>(() => {
    const users = [...filteredAndSearchedUsers.value]

    users.sort((a, b) => {
      let aVal = a[sortColumn.value]
      let bVal = b[sortColumn.value]

      // Обработка null/undefined значений
      if (aVal == null) aVal = ''
      if (bVal == null) bVal = ''

      if (sortColumn.value === 'registrationDate' || sortColumn.value === 'lastActivity') {
        aVal = new Date(aVal as string).getTime()
        bVal = new Date(bVal as string).getTime()
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase()
        bVal = (bVal as string).toLowerCase()
      }

      if (aVal < bVal) {
        return sortDirection.value === 'asc' ? -1 : 1
      }
      if (aVal > bVal) {
        return sortDirection.value === 'asc' ? 1 : -1
      }
      return 0
    })
    return users
  })

  // Пагинация
  const totalPages = computed<number>(() => {
    return Math.ceil(sortedUsers.value.length / pageSize.value)
  })

  const paginationStart = computed<number>(() => {
    return (currentPage.value - 1) * pageSize.value + 1
  })

  const paginationEnd = computed<number>(() => {
    const end = currentPage.value * pageSize.value
    return end > sortedUsers.value.length ? sortedUsers.value.length : end
  })

  const paginatedUsers = computed<User[]>(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return sortedUsers.value.slice(start, end)
  })

  const visiblePages = computed<(number | string)[]>(() => {
    const pages = []
    const total = totalPages.value
    const current = currentPage.value

    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i)
      }
    } else {
      if (current <= 4) {
        for (let i = 1; i <= 5; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(total)
      } else if (current >= total - 3) {
        pages.push(1)
        pages.push('...')
        for (let i = total - 4; i <= total; i++) {
          pages.push(i)
        }
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = current - 1; i <= current + 1; i++) {
          pages.push(i)
        }
        pages.push('...')
        pages.push(total)
      }
    }
    return pages
  })

  // Сортировка
  const sortBy = (column: keyof User): void => {
    if (sortColumn.value === column) {
      sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortColumn.value = column
      sortDirection.value = 'asc'
    }
  }

  // Пагинация
  const goToPage = (page: number): void => {
    if (page >= 1 && page <= totalPages.value) {
      currentPage.value = page
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const clearAllFilters = (): void => {
    searchQuery.value = ''
    filterRole.value = ''
    filterStatus.value = ''
    dateFrom.value = ''
    dateTo.value = ''
  }

  const handlePageSizeChange = (size: number): void => {
    pageSize.value = size
    currentPage.value = 1
  }

  watch([searchQuery, filterRole, filterStatus, dateFrom, dateTo, pageSize], () => {
    currentPage.value = 1
  })

  return {
    searchQuery,
    filterRole,
    filterStatus,
    dateFrom,
    dateTo,
    sortColumn,
    sortDirection,
    currentPage,
    pageSize,
    filteredAndSearchedUsers,
    sortedUsers,
    paginatedUsers,
    totalPages,
    paginationStart,
    paginationEnd,
    visiblePages,
    handlePageSizeChange,
    sortBy,
    goToPage,
    clearAllFilters,
  }
}
