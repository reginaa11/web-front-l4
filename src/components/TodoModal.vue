<script setup>
import { nextTick, ref, watch } from 'vue'

const props = defineProps({
  open: {
    type: Boolean,
    required: true,
  },
  task: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['close', 'save'])

const dialogRef = ref(null)
const inputRef = ref(null)
const title = ref('')
const error = ref('')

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

function handleInput() {
  if (title.value.trim().length > 0) {
    error.value = ''
  }
}

function handleSubmit() {
  const cleanTitle = title.value.trim()
  if (!cleanTitle) {
    error.value = 'Введите название задачи'
    inputRef.value?.focus()
    return
  }

  emit('save', {
    id: props.task ? props.task.id : null,
    title: cleanTitle,
  })
}

function handleCancel(event) {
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
    <form method="dialog" class="modal__body" novalidate @submit.prevent="handleSubmit">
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
        <button type="submit" class="button">
          Сохранить
        </button>
      </div>
    </form>
  </dialog>
</template>