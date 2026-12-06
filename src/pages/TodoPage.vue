<script setup lang="ts">
import { ref, watch, onMounted, nextTick } from 'vue'
import { useTodoStore } from '../stores/todo'
import { useUserStore } from '../stores/user'
import type { TodoItem } from '../types/todo'

type ThemeMode = 'light' | 'dark'

const todoStore = useTodoStore()
const userStore = useUserStore()

const THEME_STORAGE_KEY = 'todo_theme_lab7'
const theme = ref<ThemeMode>('light')

const newTaskTitle = ref<string>('')
const newTaskInputRef = ref<HTMLInputElement | null>(null)

const dialogRef = ref<HTMLDialogElement | null>(null)
const editingTaskId = ref<string | null>(null)
const editTitle = ref<string>('')
const editCompleted = ref<boolean>(false)
const editInputRef = ref<HTMLInputElement | null>(null)
const lastTriggerElement = ref<HTMLElement | null>(null)

const liveAnnouncement = ref<string>('')

function applyTheme(nextTheme: string): void {
  const safeTheme: ThemeMode = nextTheme === 'dark' ? 'dark' : 'light'
  theme.value = safeTheme
  document.documentElement.setAttribute('data-theme', safeTheme)
  try {
    localStorage.setItem(THEME_STORAGE_KEY, safeTheme)
  } catch {
    // игнорируем ошибку доступа к localStorage
  }
}

function toggleTheme(): void {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  liveAnnouncement.value =
    theme.value === 'dark' ? 'Включена тёмная тема' : 'Включена светлая тема'
}

onMounted(() => {
  let savedTheme: ThemeMode = 'light'
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (raw === 'dark' || raw === 'light') {
      savedTheme = raw
    } else if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      savedTheme = 'dark'
    }
  } catch {
    savedTheme = 'light'
  }
  applyTheme(savedTheme)
})

watch(
  () => todoStore.searchQuery,
  (query) => {
    const count = todoStore.filteredTasks.length
    if (query.trim()) {
      liveAnnouncement.value = `Найдено задач: ${count}`
    }
  }
)

function handleAddTask(): void {
  const title = newTaskTitle.value.trim()
  if (!title) {
    liveAnnouncement.value = 'Введите текст задачи перед добавлением'
    newTaskInputRef.value?.focus()
    return
  }

  const created = todoStore.addTask(title)
  if (created) {
    newTaskTitle.value = ''
    liveAnnouncement.value = `Задача «${created.title}» добавлена`
    newTaskInputRef.value?.focus()
  }
}

function handleToggleComplete(task: TodoItem): void {
  todoStore.toggleTask(task.id)
  liveAnnouncement.value = task.completed
    ? `Задача «${task.title}» отмечена как выполненная`
    : `Задача «${task.title}» отмечена как невыполненная`
}

function handleDeleteTask(task: TodoItem, event?: Event): void {
  todoStore.deleteTask(task.id)
  liveAnnouncement.value = `Задача «${task.title}» удалена`
  if (event?.currentTarget instanceof HTMLElement) {
    event.currentTarget.blur()
  }
}

async function openEditModal(task: TodoItem, event?: Event): Promise<void> {
  editingTaskId.value = task.id
  editTitle.value = task.title
  editCompleted.value = Boolean(task.completed)
  lastTriggerElement.value =
    event?.currentTarget instanceof HTMLElement ? event.currentTarget : null

  const dialog = dialogRef.value
  if (dialog && !dialog.open) {
    dialog.showModal()
  }

  await nextTick()
  editInputRef.value?.focus()
}

function closeEditModal(): void {
  const dialog = dialogRef.value
  if (dialog && dialog.open) {
    dialog.close()
  }
  editingTaskId.value = null
  editTitle.value = ''
  editCompleted.value = false

  if (lastTriggerElement.value && document.contains(lastTriggerElement.value)) {
    lastTriggerElement.value.focus()
  }
  lastTriggerElement.value = null
}

function handleSaveEdit(): void {
  const cleanTitle = editTitle.value.trim()
  if (!cleanTitle) {
    liveAnnouncement.value = 'Название задачи не может быть пустым'
    editInputRef.value?.focus()
    return
  }

  if (editingTaskId.value) {
    todoStore.updateTask(editingTaskId.value, {
      title: cleanTitle,
      completed: editCompleted.value
    })
    liveAnnouncement.value = `Задача «${cleanTitle}» обновлена`
  }

  closeEditModal()
}

function handleDialogCancel(event: Event): void {
  event.preventDefault()
  closeEditModal()
}

function handleSearchInput(event: Event): void {
  const target = event.target
  if (target instanceof HTMLInputElement) {
    todoStore.setSearchQuery(target.value)
  }
}
</script>

<template>
  <section class="todo-page" aria-labelledby="todo-page-title">
    <div class="sr-only" role="status" aria-live="polite">
      {{ liveAnnouncement }}
    </div>

    <header class="todo-header">
      <div>
        <h1 id="todo-page-title">Мои задачи</h1>
        <p class="todo-subtitle">
          Аккаунт: <strong>{{ userStore.currentUser?.email }}</strong>
        </p>
      </div>

      <button
        type="button"
        class="theme-toggle-btn"
        :aria-pressed="theme === 'dark'"
        :aria-label="
          theme === 'dark'
            ? 'Переключить на светлую тему'
            : 'Переключить на тёмную тему'
        "
        @click="toggleTheme"
      >
        {{ theme === 'dark' ? 'Светлая тема' : 'Тёмная тема' }}
      </button>
    </header>

    <form class="todo-add-form" @submit.prevent="handleAddTask">
      <label for="new-task-input" class="todo-label">Новая задача</label>
      <div class="todo-add-row">
        <input
          id="new-task-input"
          ref="newTaskInputRef"
          v-model="newTaskTitle"
          type="text"
          placeholder="Например: подготовить отчёт по лабораторной"
          autocomplete="off"
        />
        <button type="submit" class="btn-primary">Добавить</button>
      </div>
    </form>

    <div class="todo-search-box">
      <label for="todo-search-input" class="todo-label">Поиск по задачам</label>
      <div class="todo-search-row">
        <input
          id="todo-search-input"
          :value="todoStore.searchQuery"
          type="search"
          placeholder="Введите слово для поиска..."
          @input="handleSearchInput"
        />
        <button
          v-if="todoStore.searchQuery"
          type="button"
          class="btn-secondary"
          aria-label="Очистить поисковый запрос"
          @click="todoStore.setSearchQuery('')"
        >
          Сбросить
        </button>
      </div>
    </div>

    <div v-if="todoStore.filteredTasks.length > 0">
      <ul class="todo-list" aria-label="Список задач пользователя">
        <li
          v-for="task in todoStore.filteredTasks"
          :key="task.id"
          class="todo-item"
          :class="{ 'todo-item--completed': task.completed }"
        >
          <label class="todo-item__check">
            <input
              type="checkbox"
              :checked="task.completed"
              @change="handleToggleComplete(task)"
            />
            <span class="todo-item__title">{{ task.title }}</span>
          </label>

          <div class="todo-item__actions">
            <button
              type="button"
              class="btn-secondary"
              :aria-label="`Редактировать задачу «${task.title}»`"
              @click="openEditModal(task, $event)"
            >
              Редактировать
            </button>
            <button
              type="button"
              class="btn-danger"
              :aria-label="`Удалить задачу «${task.title}»`"
              @click="handleDeleteTask(task, $event)"
            >
              Удалить
            </button>
          </div>
        </li>
      </ul>
    </div>

    <div v-else class="todo-empty" role="status">
      <template v-if="todoStore.userTasks.length === 0">
        <p>У вас пока нет задач. Добавьте первую задачу выше.</p>
      </template>
      <template v-else>
        <p>По запросу «{{ todoStore.searchQuery }}» ничего не найдено.</p>
      </template>
    </div>

    <dialog
      ref="dialogRef"
      class="todo-dialog"
      aria-labelledby="edit-dialog-title"
      @cancel="handleDialogCancel"
    >
      <form class="todo-dialog__form" @submit.prevent="handleSaveEdit">
        <h2 id="edit-dialog-title">Редактирование задачи</h2>

        <div class="form-field">
          <label for="edit-task-title">Текст задачи</label>
          <input
            id="edit-task-title"
            ref="editInputRef"
            v-model="editTitle"
            type="text"
            required
          />
        </div>

        <div class="form-field form-field--checkbox">
          <label for="edit-task-completed">
            <input
              id="edit-task-completed"
              v-model="editCompleted"
              type="checkbox"
            />
            Задача выполнена
          </label>
        </div>

        <div class="todo-dialog__actions">
          <button type="submit" class="btn-primary">Сохранить</button>
          <button type="button" class="btn-secondary" @click="closeEditModal">
            Отмена
          </button>
        </div>
      </form>
    </dialog>
  </section>
</template>

<style scoped>
.todo-page {
  max-width: 760px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
}

.todo-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.todo-subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.95rem;
  opacity: 0.85;
}

.todo-label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 600;
}

.todo-add-form,
.todo-search-box {
  margin-bottom: 1.25rem;
}

.todo-add-row,
.todo-search-row {
  display: flex;
  gap: 0.5rem;
}

.todo-add-row input,
.todo-search-row input {
  flex: 1;
  min-width: 0;
  padding: 0.6rem 0.75rem;
  border: 1px solid currentColor;
  border-radius: 6px;
  font-size: 1rem;
}

.todo-list {
  list-style: none;
  padding: 0;
  margin: 1.5rem 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.todo-item {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: 1px solid currentColor;
  border-radius: 8px;
}

.todo-item__check {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  flex: 1;
  min-width: 200px;
}

.todo-item--completed .todo-item__title {
  text-decoration: line-through;
  opacity: 0.65;
}

.todo-item__actions {
  display: flex;
  gap: 0.5rem;
}

.todo-empty {
  margin-top: 1.5rem;
  padding: 1.25rem;
  border: 1px dashed currentColor;
  border-radius: 8px;
  text-align: center;
}

.todo-dialog {
  max-width: 460px;
  width: calc(100% - 2rem);
  padding: 1.25rem;
  border: 1px solid currentColor;
  border-radius: 10px;
}

.todo-dialog::backdrop {
  background: rgba(0, 0, 0, 0.55);
}

.todo-dialog__form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.todo-dialog__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-field input[type='text'] {
  padding: 0.55rem 0.7rem;
  border: 1px solid currentColor;
  border-radius: 6px;
  font-size: 1rem;
}

.form-field--checkbox label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

button {
  cursor: pointer;
  padding: 0.55rem 0.9rem;
  border-radius: 6px;
  border: 1px solid currentColor;
  font-size: 0.95rem;
}

button:focus-visible,
input:focus-visible,
a:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
