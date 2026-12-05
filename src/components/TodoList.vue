<script setup>
import TodoItem from './TodoItem.vue'

defineProps({
  tasks: {
    type: Array,
    required: true,
  },
  hasSearchQuery: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['toggle', 'edit', 'delete'])
</script>

<template>
  <ul
    v-if="tasks.length > 0"
    class="task-list"
    aria-label="Список задач"
    style="margin-top: 20px;"
  >
    <TodoItem
      v-for="task in tasks"
      :key="task.id"
      :task="task"
      @toggle="(id) => emit('toggle', id)"
      @edit="(task, triggerEl) => emit('edit', task, triggerEl)"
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