import { ref } from 'vue'
import type { User } from '../types/types'
import { generateMockUsers } from '../tools/mockData'
// import { USERS_API } from '@/config/api'

export function useLoadData() {
  const users = ref<User[]>([])
  const isLoading = ref<boolean>(false)
  const error = ref<string | null>(null)

  const loadUsers = async (): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      // if (USERS_API) fetch(USERS_API)
      // else - fetch(mock)

      // Симуляция API запроса
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Генерация тестовых данных
      users.value = generateMockUsers(100)
    } catch (err) {
      const errorObj = err as Error
      error.value = 'Ошибка загрузки данных: ' + errorObj.message
    } finally {
      isLoading.value = false
    }
  }

  return {
    loadUsers,
    users,
    isLoading,
    error,
  }
}
