<template>
  <div v-if="!isLoading && !error" class="table-wrapper">
    <table class="user-table">
      <thead>
        <tr>
          <th>
            <input type="checkbox" :checked="isAllSelected" @change="emit('toggle-select-all')" />
          </th>
          <th @click="emit('sort', 'id')" :class="{ sortable: true, active: sortColumn === 'id' }">
            ID <span v-if="sortColumn === 'id'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span>
          </th>
          <th
            @click="emit('sort', 'name')"
            :class="{ sortable: true, active: sortColumn === 'name' }"
          >
            Имя <span v-if="sortColumn === 'name'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span>
          </th>
          <th
            @click="emit('sort', 'email')"
            :class="{ sortable: true, active: sortColumn === 'email' }"
          >
            Email
            <span v-if="sortColumn === 'email'">{{ sortDirection === 'asc' ? '↑' : '↓' }}</span>
          </th>
          <th>Роль</th>
          <th>Статус</th>
          <th
            @click="emit('sort', 'registrationDate')"
            :class="{ sortable: true, active: sortColumn === 'registrationDate' }"
          >
            Дата регистрации
            <span v-if="sortColumn === 'registrationDate'">{{
              sortDirection === 'asc' ? '↑' : '↓'
            }}</span>
          </th>
          <th>Последняя активность</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="user in paginatedUsers"
          :key="user.id"
          :class="{
            selected: selectedUsers.includes(user.id),
            editing: editingUserId === user.id,
            inactive: user.status === 'inactive',
          }"
        >
          <td>
            <input
              type="checkbox"
              :checked="selectedUsers.includes(user.id)"
              @change="emit('toggle-select', user.id)"
            />
          </td>
          <td>{{ user.id }}</td>
          <td>
            <div v-if="editingUserId === user.id">
              <input
                :value="editForm.name"
                type="text"
                class="edit-input"
                @input="
                  emit('edit-field', {
                    field: 'name',
                    value: ($event.target as HTMLInputElement).value,
                  })
                "
              />
            </div>
            <div v-else class="user-name-cell">
              <img
                :src="user.avatar || getDefaultAvatar(user.name)"
                :alt="user.name"
                class="avatar"
              />
              <span>{{ user.name }}</span>
            </div>
          </td>
          <td>
            <div v-if="editingUserId === user.id">
              <input
                :value="editForm.email"
                type="email"
                class="edit-input"
                @input="
                  emit('edit-field', {
                    field: 'email',
                    value: ($event.target as HTMLInputElement).value,
                  })
                "
              />
            </div>
            <div v-else>{{ user.email }}</div>
          </td>
          <td>
            <div v-if="editingUserId === user.id">
              <select
                :value="editForm.role"
                class="edit-select"
                @change="
                  emit('edit-field', {
                    field: 'role',
                    value: ($event.target as HTMLSelectElement).value,
                  })
                "
              >
                <option value="admin">Администратор</option>
                <option value="user">Пользователь</option>
                <option value="moderator">Модератор</option>
              </select>
            </div>
            <div v-else>
              <span :class="['role-badge', 'role-' + user.role]">
                {{ getRoleLabel(user.role) }}
              </span>
            </div>
          </td>
          <td>
            <span
              :class="[
                'status-badge',
                user.status === 'active' ? 'status-active' : 'status-inactive',
              ]"
              @click="emit('toggle-status', user.id)"
              style="cursor: pointer"
            >
              {{ user.status === 'active' ? '✓ Активен' : '✗ Неактивен' }}
            </span>
          </td>
          <td>{{ formatDate(user.registrationDate) }}</td>
          <td>
            <span :class="getActivityClass(user.lastActivity)">
              {{ formatRelativeTime(user.lastActivity) }}
            </span>
          </td>
          <td>
            <div class="action-buttons">
              <button
                v-if="editingUserId !== user.id"
                @click="emit('start-edit', user)"
                class="btn-icon"
                title="Редактировать"
              >
                ✏️
              </button>
              <button
                v-if="editingUserId === user.id"
                @click="emit('save-edit', user.id)"
                class="btn-icon btn-success"
                title="Сохранить"
              >
                ✓
              </button>
              <button
                v-if="editingUserId === user.id"
                @click="emit('cancel-edit')"
                class="btn-icon btn-cancel"
                title="Отмена"
              >
                ✗
              </button>
              <button
                v-if="editingUserId !== user.id"
                @click="emit('open-details', user)"
                class="btn-icon"
                title="Подробнее"
              >
                👁️
              </button>
              <button
                v-if="editingUserId !== user.id"
                @click="emit('delete-user', user.id)"
                class="btn-icon btn-danger"
                title="Удалить"
              >
                🗑️
              </button>
            </div>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-if="paginatedUsers.length === 0" class="no-data">
      <p>😔 Нет данных для отображения</p>
      <button @click="emit('clear-filters')" class="btn btn-primary">Сбросить фильтры</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  formatDate,
  getRoleLabel,
  formatRelativeTime,
  getDefaultAvatar,
  getActivityClass,
} from '../tools/utils'
import type { User } from '../types/types'

defineProps<{
  paginatedUsers: User[]
  selectedUsers: number[]
  editingUserId: number | null
  editForm: { name: string; email: string; role: string }
  sortColumn: keyof User
  sortDirection: 'asc' | 'desc'
  isAllSelected: boolean
  isLoading: boolean
  error: string | null
}>()

const emit = defineEmits<{
  (e: 'toggle-select', userId: number): void
  (e: 'toggle-select-all'): void
  (e: 'toggle-status', userId: number): void
  (e: 'sort', column: keyof User): void
  (e: 'start-edit', user: User): void
  (e: 'save-edit', userId: number): void
  (e: 'cancel-edit'): void
  (e: 'edit-field', payload: { field: 'name' | 'email' | 'role'; value: string }): void
  (e: 'open-details', user: User): void
  (e: 'delete-user', userId: number): void
  (e: 'clear-filters'): void
}>()
</script>
<style scoped>
.table-wrapper {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table thead {
  background: #f5f5f5;
  border-bottom: 2px solid #ddd;
}

.user-table th {
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #555;
  font-size: 14px;
}

.user-table th.sortable {
  cursor: pointer;
  user-select: none;
}

.user-table th.sortable:hover {
  background: #eeeeee;
}

.user-table th.active {
  color: #4caf50;
}

.user-table td {
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}

.user-table tbody tr {
  transition: background 0.2s;
}

.user-table tbody tr:hover {
  background: #fafafa;
}

.user-table tbody tr.selected {
  background: #e8f5e9;
}

.user-table tbody tr.editing {
  background: #fff9c4;
}

.user-table tbody tr.inactive {
  opacity: 0.6;
}

.edit-input,
.edit-select {
  padding: 6px 10px;
  border: 1px solid #4caf50;
  border-radius: 4px;
  width: 100%;
  font-size: 14px;
}
.no-data {
  padding: 60px 20px;
  text-align: center;
  color: #999;
}

.no-data p {
  font-size: 18px;
  margin-bottom: 20px;
}
.btn-icon {
  padding: 6px 10px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.btn-icon:hover {
  background: #f0f0f0;
  transform: scale(1.1);
}

.btn-icon.btn-success {
  background: #4caf50;
  color: white;
  border-color: #4caf50;
}

.btn-icon.btn-cancel {
  background: #ff9800;
  color: white;
  border-color: #ff9800;
}

.btn-icon.btn-danger {
  border-color: #f44336;
}

.btn-icon.btn-danger:hover {
  background: #f44336;
  color: white;
}
.activity-recent {
  color: #2e7d32;
  font-weight: 500;
}

.activity-week {
  color: #1565c0;
}

.activity-month {
  color: #e65100;
}

.activity-old {
  color: #757575;
}

.action-buttons {
  display: flex;
  gap: 5px;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}
.user-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
