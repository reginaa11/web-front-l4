<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import AppHeader from './components/AppHeader.vue'
import SearchBar from './components/SearchBar.vue'
import TodoList from './components/TodoList.vue'
import TodoModal from './components/TodoModal.vue'

const STORAGE_KEY = 'todo-tasks'
const THEME_KEY = 'todo-theme'

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((t) => t && typeof t.id === 'string' && typeof t.title === 'string')
      .map((t) => ({
        id: t.id,
        title: t.title,
        done: Boolean(t.done),
      }))
  } catch (e) {
    console.warn('Не удалось прочитать задачи из localStorage:', e)
    return []
  }
}

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'light' || saved === 'dark') return saved
  } catch (e) {}

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light'
}

function generateId() {
  return (
    't-' +
    Date.now().toString(36) +
    '-' +
    Math.random().toString(36).slice(2, 8)
  )
}

const tasks = ref(loadTasks())
const searchQuery = ref('')
const theme = ref(getInitialTheme())
const isModalOpen = ref(false)
const editingTask = ref(null)
const addButtonRef = ref(null)
const lastFocusedEl = ref(null)

// Сохраняем задачи в localStorage при любых изменениях списка или статуса выполнения
watch(
  tasks,
  (nextTasks) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTasks))
    } catch (e) {
      console.warn('Не удалось сохранить задачи:', e)
    }
  },
  { deep: true }
)

// Применяем тему к документу и сохраняем выбор пользователя
watch(
  theme,
  (nextTheme) => {
    document.documentElement.setAttribute('data-theme', nextTheme)
    try {
      localStorage.setItem(THEME_KEY, nextTheme)
    } catch (e) {}
  },
  { immediate: true }
)

// Сначала невыполненные задачи, затем выполненные; далее фильтрация по поисковому запросу
const filteredTasks = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()

  const sorted = [...tasks.value].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    return 0
  })

  if (!query) return sorted
  return sorted.filter((t) => t.title.toLowerCase().includes(query))
})

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
}

function openCreateModal() {
  editingTask.value = null
  lastFocusedEl.value = addButtonRef.value
  isModalOpen.value = true
}

function openEditModal(task, triggerEl) {
  editingTask.value = task
  lastFocusedEl.value = triggerEl || addButtonRef.value
  isModalOpen.value = true
}

async function closeModal() {
  isModalOpen.value = false
  editingTask.value = null
  await nextTick()
  lastFocusedEl.value?.focus?.()
}

async function handleSaveTask({ id, title }) {
  if (id) {
    const target = tasks.value.find((t) => t.id === id)
    if (target) {
      target.title = title
    }
  } else {
    tasks.value.push({
      id: generateId(),
      title,
      done: false,
    })
  }

  isModalOpen.value = false
  editingTask.value = null
  await nextTick()
  lastFocusedEl.value?.focus?.()
}

function handleToggleTask(taskId) {
  const target = tasks.value.find((t) => t.id === taskId)
  if (target) {
    target.done = !target.done
  }
}

async function handleDeleteTask(taskId, triggerEl) {
  const visibleBefore = filteredTasks.value
  const index = visibleBefore.findIndex((t) => t.id === taskId)

  tasks.value = tasks.value.filter((t) => t.id !== taskId)
  await nextTick()

  const items = [...document.querySelectorAll('.task-list__item')]
  if (items.length === 0) {
    addButtonRef.value?.focus()
    return
  }

  const nextItem = items[index] || items[index - 1] || items[0]
  const nextCheckbox = nextItem?.querySelector('input[type="checkbox"]')
  if (nextCheckbox) {
    nextCheckbox.focus()
  } else if (triggerEl) {
    addButtonRef.value?.focus()
  }
}
</script>

<template>
  <div class="app">
    <AppHeader :theme="theme" @toggle-theme="toggleTheme" />

    <main class="app__main">
      <div class="container">
        <SearchBar v-model="searchQuery" />

        <button
          ref="addButtonRef"
          type="button"
          class="button"
          @click="openCreateModal"
        >
          + Добавить задачу
        </button>

        <TodoList
          :tasks="filteredTasks"
          :has-search-query="Boolean(searchQuery.trim())"
          @toggle="handleToggleTask"
          @edit="openEditModal"
          @delete="handleDeleteTask"
        />
      </div>
    </main>

    <TodoModal
      :open="isModalOpen"
      :task="editingTask"
      @close="closeModal"
      @save="handleSaveTask"
    />
  </div>
</template>