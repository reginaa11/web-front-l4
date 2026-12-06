import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useUserStore } from './user'

export const useTodoStore = defineStore(
  'todo',
  () => {
    const tasks = ref([])
    const searchQuery = ref('')

    const userStore = useUserStore()

    const userTasks = computed(() => {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return []
      return tasks.value.filter((task) => task.userId === activeUserId)
    })

    const filteredTasks = computed(() => {
      const query = searchQuery.value.trim().toLowerCase()
      if (!query) return userTasks.value

      return userTasks.value.filter((task) =>
        (task.title || '').toLowerCase().includes(query)
      )
    })

    function addTask(title) {
      const activeUserId = userStore.currentUser?.id
      const cleanTitle = (title || '').trim()
      if (!activeUserId || !cleanTitle) return null

      const newTask = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        userId: activeUserId,
        title: cleanTitle,
        completed: false,
        createdAt: Date.now(),
      }

      tasks.value.unshift(newTask)
      return newTask
    }

    function updateTask(taskId, updates) {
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

    function toggleTask(taskId) {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return

      const task = tasks.value.find(
        (item) => item.id === taskId && item.userId === activeUserId
      )
      if (task) {
        task.completed = !task.completed
      }
    }

    function deleteTask(taskId) {
      const activeUserId = userStore.currentUser?.id
      if (!activeUserId) return

      tasks.value = tasks.value.filter(
        (item) => !(item.id === taskId && item.userId === activeUserId)
      )
    }

    function setSearchQuery(query) {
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
      setSearchQuery,
    }
  },
  {
    persist: true,
  }
)