import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useUserStore } from './user'
import type { TodoItem, TodoUpdates } from '../types/todo'

export const useTodoStore = defineStore(
  'todo',
  () => {
    const tasks = ref<TodoItem[]>([])
    const searchQuery = ref<string>('')

    const userStore = useUserStore()

    const userTasks = computed<TodoItem[]>(() => {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return []
      return tasks.value.filter((task) => task.userId === activeUserId)
    })

    const filteredTasks = computed<TodoItem[]>(() => {
      const query = searchQuery.value.trim().toLowerCase()
      if (!query) return userTasks.value

      return userTasks.value.filter((task) =>
        (task.title || '').toLowerCase().includes(query)
      )
    })

    function addTask(title: string): TodoItem | null {
      const activeUserId = userStore.currentUser?.id
      const cleanTitle = (title || '').trim()
      if (!activeUserId || !cleanTitle) return null

      const newTask: TodoItem = {
        id:
          typeof crypto !== 'undefined' &&
          typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        userId: activeUserId,
        title: cleanTitle,
        completed: false,
        createdAt: Date.now()
      }

      tasks.value.unshift(newTask)
      return newTask
    }

    function updateTask(taskId: string, updates: TodoUpdates): void {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return

      const task = tasks.value.find(
        (item) => item.id === taskId && item.userId === activeUserId
      )
      if (!task) return

      if (typeof updates === 'string') {
        const cleanTitle = updates.trim()
        if (cleanTitle) task.title = cleanTitle
      } else if (updates && typeof updates === 'object') {
        if (typeof updates.title === 'string' && updates.title.trim()) {
          task.title = updates.title.trim()
        }
        if (typeof updates.completed === 'boolean') {
          task.completed = updates.completed
        }
      }
    }

    function toggleTask(taskId: string): void {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return

      const task = tasks.value.find(
        (item) => item.id === taskId && item.userId === activeUserId
      )
      if (task) {
        task.completed = !task.completed
      }
    }

    function deleteTask(taskId: string): void {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return

      tasks.value = tasks.value.filter(
        (item) => !(item.id === taskId && item.userId === activeUserId)
      )
    }

    function setSearchQuery(query?: string | null): void {
      searchQuery.value = query ?? ''
    }

    return {
      tasks,
      searchQuery,
      userTasks,
      filteredTasks,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      setSearchQuery
    }
  },
  {
    persist: true
  }
)
