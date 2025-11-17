<template>
  <div v-if="!isLoading" class="pagination">
    <div class="pagination-info">
      Показано {{ paginationStart }} - {{ paginationEnd }} из {{ totalItems }}
    </div>

    <div class="pagination-controls">
      <button @click="emit('go-to-page', 1)" :disabled="currentPage === 1" class="btn-page">
        ⏮️
      </button>
      <button
        @click="emit('go-to-page', currentPage - 1)"
        :disabled="currentPage === 1"
        class="btn-page"
      >
        ◀️
      </button>

      <button
        v-for="page in visiblePages"
        :key="typeof page === 'number' ? page : `dots-${page}`"
        @click="typeof page === 'number' && emit('go-to-page', page)"
        :class="['btn-page', { active: currentPage === page, dots: page === '...' }]"
        :disabled="page === '...'"
      >
        {{ page }}
      </button>

      <button
        @click="emit('go-to-page', currentPage + 1)"
        :disabled="currentPage >= totalPages"
        class="btn-page"
      >
        ▶️
      </button>
      <button
        @click="emit('go-to-page', totalPages)"
        :disabled="currentPage >= totalPages"
        class="btn-page"
      >
        ⏭️
      </button>
    </div>

    <div class="page-size-selector">
      <label>На странице:</label>
      <select
        :value="pageSize"
        @change="emit('update:pageSize', Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="size in pageSizes" :key="size" :value="size">{{ size }}</option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  currentPage: number
  totalPages: number
  pageSize: number
  paginationStart: number
  paginationEnd: number
  totalItems: number
  visiblePages: (number | string)[]
  isLoading: boolean
}>()

const pageSizes = [10, 25, 50, 100]

const emit = defineEmits<{
  (e: 'go-to-page', page: number): void
  (e: 'update:pageSize', size: number): void
}>()
</script>

<style scoped>
.pagination {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding: 15px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.pagination-info {
  color: #666;
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  gap: 5px;
}

.btn-page {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  min-width: 36px;
  transition: all 0.2s;
}

.btn-page:hover:not(:disabled) {
  background: #f0f0f0;
}

.btn-page:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-page.active {
  background: #4caf50;
  color: white;
  border-color: #4caf50;
}

.page-size-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-size-selector label {
  color: #666;
  font-size: 14px;
}

.page-size-selector select {
  padding: 6px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}
</style>
