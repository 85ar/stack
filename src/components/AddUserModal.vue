<template>
  <div v-if="showAddUserModal" class="modal-overlay" @click.self="emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h3>Добавить нового пользователя</h3>
        <button @click="emit('close')" class="btn-close">✕</button>
      </div>

      <div class="modal-body">
        <div class="form-group">
          <label>Имя*</label>
          <input
            :value="newUser.name"
            type="text"
            :class="{ error: newUserErrors.name }"
            @input="
              emit('update:newUser', {
                ...newUser,
                name: ($event.target as HTMLInputElement).value,
              })
            "
            @blur="emit('validate-name')"
          />
          <span v-if="newUserErrors.name" class="error-text">
            {{ newUserErrors.name }}
          </span>
        </div>

        <div class="form-group">
          <label>Email*</label>
          <input
            :value="newUser.email"
            type="email"
            :class="{ error: newUserErrors.email }"
            @input="
              emit('update:newUser', {
                ...newUser,
                email: ($event.target as HTMLInputElement).value,
              })
            "
            @blur="emit('validate-email')"
          />
          <span v-if="newUserErrors.email" class="error-text">
            {{ newUserErrors.email }}
          </span>
        </div>

        <div class="form-group">
          <label>Роль*</label>
          <select
            :value="newUser.role"
            @change="
              emit('update:newUser', {
                ...newUser,
                role: ($event.target as HTMLSelectElement).value,
              })
            "
          >
            <option value="user">Пользователь</option>
            <option value="moderator">Модератор</option>
            <option value="admin">Администратор</option>
          </select>
        </div>

        <div class="form-group">
          <label>
            <input
              type="checkbox"
              :checked="newUser.sendWelcomeEmail"
              @change="
                emit('update:newUser', {
                  ...newUser,
                  sendWelcomeEmail: ($event.target as HTMLInputElement).checked,
                })
              "
            />
            Отправить приветственное письмо
          </label>
        </div>
      </div>

      <div class="modal-footer">
        <button @click="emit('close')" class="btn btn-secondary">Отмена</button>
        <button
          @click="emit('add-new-user')"
          class="btn btn-primary"
          :disabled="!isNewUserValid || isSaving"
        >
          {{ isSaving ? 'Сохранение...' : 'Добавить' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NewUser, NewUserErrors } from '../types/types'

defineProps<{
  showAddUserModal: boolean
  newUser: NewUser
  newUserErrors: NewUserErrors
  isNewUserValid: boolean
  isSaving: boolean
}>()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'update:newUser', user: NewUser): void
  (e: 'validate-name'): void
  (e: 'validate-email'): void
  (e: 'add-new-user'): void
}>()
</script>
<style scoped>
.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #555;
}

.form-group input[type='text'],
.form-group input[type='email'],
.form-group select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input.error {
  border-color: #f44336;
}

.error-text {
  color: #f44336;
  font-size: 12px;
  margin-top: 5px;
  display: block;
}
</style>
