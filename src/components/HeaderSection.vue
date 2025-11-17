<template>
  <div class="table-header">
    <div class="header-left">
      <h2>{{ title }}</h2>
      <span class="total-count">{{ totalCount }} записей</span>
    </div>

    <div class="header-right">
      <input
        :value="searchQuery"
        type="text"
        placeholder="Поиск по имени, email..."
        class="search-input"
        @input="onSearch"
      />

      <select :value="filterRole" class="role-filter" @change="onRoleChange">
        <option value="">Все роли</option>
        <option value="admin">Администратор</option>
        <option value="user">Пользователь</option>
        <option value="moderator">Модератор</option>
      </select>

      <button @click="emit('add-user')" class="btn btn-primary" :disabled="isLoading">
        + Добавить пользователя
      </button>

      <button
        @click="emit('export')"
        class="btn btn-secondary"
        :disabled="isLoading || (selectedCount === 0 && !showAll)"
      >
        📥 Экспорт
      </button>

      <button v-if="selectedCount > 0" @click="emit('delete-selected')" class="btn btn-danger">
        🗑️ Удалить выбранные ({{ selectedCount }})
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  title: { type: String, default: 'Управление пользователями' },
  totalCount: { type: Number, default: 0 },
  searchQuery: { type: String, default: '' },
  filterRole: { type: String, default: '' },
  isLoading: { type: Boolean, default: false },
  selectedCount: { type: Number, default: 0 },
  showAll: { type: Boolean, default: false },
})

const emit = defineEmits(['update-search', 'update-role', 'add-user', 'export', 'delete-selected'])

const onSearch = (e: Event) => {
  emit('update-search', (e.target as HTMLInputElement).value)
}

const onRoleChange = (e: Event) => {
  emit('update-role', (e.target as HTMLSelectElement).value)
}
</script>

<style scoped>
.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
.header-left {
  display: flex;
  align-items: center;
  gap: 15px;
}

.header-left h2 {
  margin: 0;
  font-size: 24px;
  color: #333;
}

.total-count {
  color: #666;
  font-size: 14px;
}

.header-right {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 250px;
  font-size: 14px;
}

.search-input:focus {
  outline: none;
  border-color: #4caf50;
}
.role-filter {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}
</style>
