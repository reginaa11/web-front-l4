<script setup lang="ts">
import TodoItem from './TodoItem.vue'
import type { TodoItem as TodoModel } from '../types/todo'

withDefaults(
  defineProps<{
    tasks: TodoModel[]
    hasSearchQuery?: boolean
  }>(),
  {
    hasSearchQuery: false
  }
)

const emit = defineEmits<{
  toggle: [id: string]
  edit: [task: TodoModel, triggerEl: HTMLElement | null]
  delete: [id: string, triggerEl: HTMLElement | null]
}>()
</script>

<template>
  <ul
    v-if="tasks.length > 0"
    class="task-list"
    aria-label="Список задач"
    style="margin-top: 20px"
  >
    <TodoItem
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      @toggle="(id) => emit('toggle', id)"
      @edit="(item, triggerEl) => emit('edit', item, triggerEl)"
      @delete="(id, triggerEl) => emit('delete', id, triggerEl)"
    />
  </ul>

  <div v-else class="empty-state">
    <p class="empty-state__title">
      {{ hasSearchQuery ? 'Ничего не найдено' : 'Пока нет задач' }}
    </p>
    <p class="empty-state__text">
      {{
        hasSearchQuery
          ? 'Попробуйте изменить запрос'
          : 'Нажмите «Добавить задачу», чтобы начать'
      }}
    </p>
  </div>
</template>
