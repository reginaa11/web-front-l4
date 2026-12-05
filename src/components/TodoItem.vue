<script setup>
defineProps({
  task: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['toggle', 'edit', 'delete'])
</script>

<template>
  <li class="task-list__item" :data-task-id="task.id">
    <article class="task" :class="{ 'task--done': task.done }">
      <input
        :id="`task-${task.id}-done`"
        type="checkbox"
        class="task__checkbox"
        :checked="task.done"
        @change="emit('toggle', task.id)"
      />

      <label
        :id="`task-${task.id}-title`"
        :for="`task-${task.id}-done`"
        class="task__title"
      >
        {{ task.title }}
      </label>

      <div class="task__actions">
        <button
          type="button"
          class="button button--icon"
          :aria-labelledby="`task-${task.id}-edit task-${task.id}-title`"
          @click="emit('edit', task, $event.currentTarget)"
        >
          <span :id="`task-${task.id}-edit`" class="visually-hidden">
            Редактировать задачу
          </span>
          ✏️
        </button>

        <button
          type="button"
          class="button button--icon button--danger"
          :aria-labelledby="`task-${task.id}-delete task-${task.id}-title`"
          @click="emit('delete', task.id, $event.currentTarget)"
        >
          <span :id="`task-${task.id}-delete`" class="visually-hidden">
            Удалить задачу
          </span>
          🗑️
        </button>
      </div>
    </article>
  </li>
</template>