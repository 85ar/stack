<template>
  <div class="user-table-container">
    <HeaderSection
      :title="title"
      :total-count="filteredAndSearchedUsers.length"
      :search-query="searchQuery"
      :filter-role="filterRole"
      :is-loading="isLoading"
      :selected-count="selectedUsers.length"
      :show-all="showAllUsers"
      @update-search="(value) => (searchQuery = value)"
      @update-role="(value) => (filterRole = value)"
      @add-user="openAddUserModal"
      @export="exportToCSV"
      @delete-selected="deleteSelectedUsers"
    />
    <FiltersSection
      :filter-status="filterStatus"
      :date-from="dateFrom"
      :date-to="dateTo"
      @update:filterStatus="filterStatus = $event"
      @update:dateFrom="dateFrom = $event"
      @update:dateTo="dateTo = $event"
    />

    <!-- Загрузка -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Загрузка данных...</p>
    </div>

    <!-- Ошибка -->
    <div v-if="error" class="error-message">
      <span>❌ {{ error }}</span>
      <button @click="retryLoad" class="btn-retry">Повторить</button>
    </div>

    <TableSection
      :paginated-users="paginatedUsers"
      :selected-users="selectedUsers"
      :editing-user-id="editingUserId"
      :edit-form="editForm"
      :sort-column="sortColumn"
      :sort-direction="sortDirection"
      :is-all-selected="isAllSelected"
      :is-loading="isLoading"
      :error="error"
      @toggle-select="toggleSelectUser"
      @toggle-select-all="toggleSelectAll"
      @toggle-status="toggleUserStatus"
      @sort="sortBy"
      @start-edit="startEdit"
      @save-edit="saveEdit"
      @cancel-edit="cancelEdit"
      @edit-field="handleEditField"
      @open-details="openUserDetails"
      @delete-user="deleteUser"
      @clear-filters="clearAllFilters"
    />
    <PaginationSection
      :current-page="currentPage"
      :total-pages="totalPages"
      :page-size="pageSize"
      :pagination-start="paginationStart"
      :pagination-end="paginationEnd"
      :total-items="filteredAndSearchedUsers.length"
      :visible-pages="visiblePages"
      :is-loading="isLoading"
      @go-to-page="goToPage"
      @update:pageSize="handlePageSizeChange"
    />

    <AddUserModal
      :show-add-user-modal="showAddUserModal"
      :new-user="newUser"
      :new-user-errors="newUserErrors"
      :is-new-user-valid="isNewUserValid"
      :is-saving="isSaving"
      @close="closeAddUserModal"
      @update:new-user="handleUpdateNewUser"
      @validate-name="validateNewUserName"
      @validate-email="validateNewUserEmail"
      @add-new-user="addNewUser"
    />
    <DetailsModal
      :show-details-modal="showDetailsModal"
      :selected-user="selectedUser"
      @close="closeDetailsModal"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AddUserModal from './AddUserModal.vue'
import DetailsModal from './DetailsModal.vue'
import FiltersSection from './FiltersSection.vue'
import HeaderSection from './HeaderSection.vue'
import PaginationSection from './PaginationSection.vue'
import TableSection from './TableSection.vue'
import type { EditForm, NewUser, NewUserErrors, User } from '../types/types'

import { useLoadData } from '../composables/useLoadData'
import { useTableData } from '../composables/useTableData'
import { useExportCsv } from '../composables/useExportCsv'

const { loadUsers, users, isLoading, error } = useLoadData()

const {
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
  paginatedUsers,
  totalPages,
  paginationStart,
  paginationEnd,
  visiblePages,
  sortBy,
  goToPage,
  clearAllFilters,
  handlePageSizeChange,
} = useTableData(users)

const isSaving = ref<boolean>(false)

// Выбор строк
const selectedUsers = ref<number[]>([])
const showAllUsers = ref<boolean>(false)

const { exportToCSV } = useExportCsv(selectedUsers)

// Редактирование
const editingUserId = ref<number | null>(null)
const editForm = ref<EditForm>({
  name: '',
  email: '',
  role: '',
})

// Модальные окна
const showAddUserModal = ref<boolean>(false)
const showDetailsModal = ref<boolean>(false)
const selectedUser = ref<User | null>(null)

// Новый пользователь
const newUser = ref<NewUser>({
  name: '',
  email: '',
  role: 'user',
  sendWelcomeEmail: true,
})
const newUserErrors = ref<NewUserErrors>({
  name: '',
  email: '',
})

const title = ref<string>('Управление пользователями')

// Выбор всех
const isAllSelected = computed<boolean>(() => {
  return (
    paginatedUsers.value.length > 0 &&
    paginatedUsers.value.every((user) => selectedUsers.value.includes(user.id))
  )
})

// Валидация нового пользователя
const isNewUserValid = computed<boolean>(() => {
  return (
    newUser.value.name.trim().length > 0 &&
    newUser.value.email.trim().length > 0 &&
    validateEmail(newUser.value.email) &&
    !newUserErrors.value.name &&
    !newUserErrors.value.email
  )
})

const retryLoad = async (): Promise<void> => {
  await loadUsers()
}

// Выбор строк
const toggleSelectUser = (userId: number): void => {
  const index = selectedUsers.value.indexOf(userId)
  if (index > -1) {
    selectedUsers.value.splice(index, 1)
  } else {
    selectedUsers.value.push(userId)
  }
}

const toggleSelectAll = (): void => {
  if (isAllSelected.value) {
    paginatedUsers.value.forEach((user) => {
      const index = selectedUsers.value.indexOf(user.id)
      if (index > -1) {
        selectedUsers.value.splice(index, 1)
      }
    })
  } else {
    paginatedUsers.value.forEach((user) => {
      if (!selectedUsers.value.includes(user.id)) {
        selectedUsers.value.push(user.id)
      }
    })
  }
}

// Редактирование
const startEdit = (user: User): void => {
  editingUserId.value = user.id
  editForm.value = {
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

const cancelEdit = (): void => {
  editingUserId.value = null
  editForm.value = {
    name: '',
    email: '',
    role: '',
  }
}

const saveEdit = async (userId: number): Promise<void> => {
  isSaving.value = true

  try {
    // Симуляция API запроса
    await new Promise((resolve) => setTimeout(resolve, 500))

    const userIndex = users.value.findIndex((u) => u.id === userId)
    if (userIndex !== -1) {
      users.value[userIndex]!.name = editForm.value.name
      users.value[userIndex]!.email = editForm.value.email
      users.value[userIndex]!.role = editForm.value.role
    }

    editingUserId.value = null
    editForm.value = {
      name: '',
      email: '',
      role: '',
    }
  } catch (err) {
    const error = err as Error
    alert('Ошибка сохранения: ' + error.message)
  } finally {
    isSaving.value = false
  }
}

// Удаление
const deleteUser = async (userId: number): Promise<void> => {
  if (!confirm('Вы уверены, что хотите удалить этого пользователя?')) {
    return
  }
  try {
    // Симуляция API запроса
    await new Promise((resolve) => setTimeout(resolve, 300))

    const index = users.value.findIndex((u) => u.id === userId)
    if (index !== -1) {
      users.value.splice(index, 1)
    }

    // Удаляем из выбранных
    const selectedIndex = selectedUsers.value.indexOf(userId)
    if (selectedIndex > -1) {
      selectedUsers.value.splice(selectedIndex, 1)
    }
  } catch (err) {
    const error = err as Error
    alert('Ошибка удаления: ' + error.message)
  }
}

const deleteSelectedUsers = async (): Promise<void> => {
  if (!confirm(`Вы уверены, что хотите удалить ${selectedUsers.value.length} пользователей?`)) {
    return
  }
  try {
    // Симуляция API запроса
    await new Promise((resolve) => setTimeout(resolve, 500))

    users.value = users.value.filter((user) => !selectedUsers.value.includes(user.id))
    selectedUsers.value = []
  } catch (err) {
    const error = err as Error
    alert('Ошибка удаления: ' + error.message)
  }
}

// Переключение статуса
const toggleUserStatus = async (userId: number): Promise<void> => {
  try {
    const user = users.value.find((u) => u.id === userId)
    if (user) {
      user.status = user.status === 'active' ? 'inactive' : 'active'
    }
  } catch (err) {
    const error = err as Error
    alert('Ошибка изменения статуса: ' + error.message)
  }
}

// Модальное окно добавления
const openAddUserModal = (): void => {
  showAddUserModal.value = true
  newUser.value = {
    name: '',
    email: '',
    role: 'user',
    sendWelcomeEmail: true,
  }
  newUserErrors.value = {
    name: '',
    email: '',
  }
}

const closeAddUserModal = (): void => {
  showAddUserModal.value = false
}

const validateNewUserName = (): void => {
  if (newUser.value.name.trim().length === 0) {
    newUserErrors.value.name = 'Имя обязательно для заполнения'
  } else if (newUser.value.name.trim().length < 3) {
    newUserErrors.value.name = 'Имя должно содержать минимум 3 символа'
  } else {
    newUserErrors.value.name = ''
  }
}

const validateNewUserEmail = (): void => {
  if (newUser.value.email.trim().length === 0) {
    newUserErrors.value.email = 'Email обязателен для заполнения'
  } else if (!validateEmail(newUser.value.email)) {
    newUserErrors.value.email = 'Некорректный формат email'
  } else if (users.value.some((u) => u.email === newUser.value.email)) {
    newUserErrors.value.email = 'Пользователь с таким email уже существует'
  } else {
    newUserErrors.value.email = ''
  }
}

const validateEmail = (email: string): boolean => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

const addNewUser = async (): Promise<void> => {
  validateNewUserName()
  validateNewUserEmail()

  if (!isNewUserValid.value) {
    return
  }

  isSaving.value = true

  try {
    // Симуляция API запроса
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const newUserData = {
      id: Math.max(...users.value.map((u) => u.id)) + 1,
      name: newUser.value.name,
      email: newUser.value.email,
      role: newUser.value.role,
      status: 'active',
      registrationDate: new Date().toISOString(),
      lastActivity: new Date().toISOString(),
      avatar: null,
      loginCount: 0,
      postsCount: 0,
      commentsCount: 0,
    }

    users.value.unshift(newUserData)
    closeAddUserModal()
  } catch (err) {
    const error = err as Error
    alert('Ошибка создания пользователя: ' + error.message)
  } finally {
    isSaving.value = false
  }
}

// Модальное окно деталей
const openUserDetails = (user: User): void => {
  selectedUser.value = user
  showDetailsModal.value = true
}

const closeDetailsModal = (): void => {
  showDetailsModal.value = false
  selectedUser.value = null
}

const handleEditField = (payload: { field: 'name' | 'email' | 'role'; value: string }) => {
  editForm.value = {
    ...editForm.value,
    [payload.field]: payload.value,
  }
}

const handleUpdateNewUser = (user: NewUser) => {
  newUser.value = user
}

// const DEBOUNCE = 400
// const handleSearch = () => {
//   setTimeout(() => {
//     console.log('search')
//   }, DEBOUNCE)
//   // Дебаунс можно добавить здесь
// }

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-table-container {
  padding: 20px;
  background: #f5f5f5;
  min-height: 100vh;
}

.loading-overlay {
  background: white;
  padding: 60px 20px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #4caf50;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  animation: spin 1s linear infinite;
  margin: 0 auto 20px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.error-message {
  background: #ffebee;
  color: #c62828;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.btn-retry {
  padding: 8px 16px;
  background: #c62828;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.role-badge {
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.role-admin {
  background: #ffebee;
  color: #c62828;
}

.role-user {
  background: #e3f2fd;
  color: #1565c0;
}

.role-moderator {
  background: #fff3e0;
  color: #e65100;
}
</style>
