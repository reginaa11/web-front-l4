<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import type { TodoItem } from '../types/todo'

export interface TodoModalDraft {
  id?: string | null
  title: string
}

const props = withDefaults(
  defineProps<{
    open: boolean
    task?: TodoItem | TodoModalDraft | null
  }>(),
  {
    task: null
  }
)

const emit = defineEmits<{
  close: []
  save: [payload: TodoModalDraft]
}>()

const dialogRef = ref<HTMLDialogElement | null>(null)
const inputRef = ref<HTMLInputElement | null>(null)
const title = ref<string>('')
const error = ref<string>('')

watch(
  () => props.open,
  async (isOpen) => {
    const dialog = dialogRef.value
    if (!dialog) return

    if (isOpen) {
      title.value = props.task ? props.task.title : ''
      error.value = ''
      if (!dialog.open) {
        dialog.showModal()
      }
      await nextTick()
      inputRef.value?.focus()
    } else if (dialog.open) {
      dialog.close()
    }
  }
)

function handleInput(): void {
  if (title.value.trim().length > 0) {
    error.value = ''
  }
}

function handleSubmit(): void {
  const cleanTitle = title.value.trim()
  if (!cleanTitle) {
    error.value = 'Введите название задачи'
    inputRef.value?.focus()
    return
  }

  emit('save', {
    id: props.task && 'id' in props.task ? (props.task.id ?? null) : null,
    title: cleanTitle
  })
}

function handleCancel(event: Event): void {
  event.preventDefault()
  emit('close')
}
</script>

<template>
  <dialog
    ref="dialogRef"
    class="modal"
    aria-labelledby="task-dialog-title"
    @cancel="handleCancel"
  >
    <form
      method="dialog"
      class="modal__body"
      novalidate
      @submit.prevent="handleSubmit"
    >
      <h2 id="task-dialog-title" class="modal__title">
        {{ task ? 'Редактировать задачу' : 'Новая задача' }}
      </h2>

      <div class="form__group">
        <label for="task-title" class="form__label">Название задачи</label>
        <input
          id="task-title"
          ref="inputRef"
          v-model="title"
          type="text"
          class="form__input"
          :class="{ 'is-invalid': Boolean(error) }"
          placeholder="Например: купить молоко"
          autocomplete="off"
          @input="handleInput"
        />
        <span class="form__error" role="alert">{{ error }}</span>
      </div>

      <div class="modal__actions">
        <button
          type="button"
          class="button button--ghost"
          @click="emit('close')"
        >
          Отмена
        </button>
        <button type="submit" class="button">Сохранить</button>
      </div>
    </form>
  </dialog>
</template>
