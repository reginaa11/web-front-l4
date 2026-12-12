import { ref, computed, watch } from "vue";
import { defineStore } from "pinia";
import { useUserStore } from "./user";
import { todoService } from "../setup/todo";
import type {
  CreateTodoInput,
  TodoItem,
  TodoPriority,
  UpdateTodoInput,
} from "../domain/todo";
import {
  collectUserTags,
  filterAndSortTodos,
  type TodoTab,
} from "../domain/todoRules";

export const useTodoStore = defineStore("todo", () => {
  const tasks = ref<TodoItem[]>([]);
  const activeTab = ref<TodoTab>("all");
  const searchQuery = ref<string>("");
  const selectedTag = ref<string>("");
  const showCompletedInToday = ref<boolean>(false);
  const showCompletedInUpcoming = ref<boolean>(false);
  const lastError = ref<string>("");

  const userStore = useUserStore();

  function loadCurrentUserTasks(): void {
    const activeUserId = userStore.currentUser?.id;
    lastError.value = "";
    if (!activeUserId) {
      tasks.value = [];
      return;
    }
    tasks.value = todoService.loadTasks(activeUserId);
  }

  watch(
    () => userStore.currentUser?.id,
    () => {
      selectedTag.value = "";
      loadCurrentUserTasks();
    },
    { immediate: true },
  );

  const userTasks = computed<TodoItem[]>(() => {
    const activeUserId = userStore.currentUser?.id;
    if (!activeUserId) return [];
    return tasks.value.filter((task) => task.userId === activeUserId);
  });

  const availableTags = computed<string[]>(() =>
    collectUserTags(userTasks.value),
  );

  const showCompletedInCurrentDateTab = computed<boolean>(() => {
    if (activeTab.value === "today") return showCompletedInToday.value;
    if (activeTab.value === "upcoming") return showCompletedInUpcoming.value;
    return false;
  });

  const visibleTasks = computed<TodoItem[]>(() =>
    filterAndSortTodos(userTasks.value, {
      tab: activeTab.value,
      searchQuery: searchQuery.value,
      selectedTag: selectedTag.value,
      showCompletedInDateViews: showCompletedInCurrentDateTab.value,
    }),
  );

  function addTask(input: string | CreateTodoInput): TodoItem | null {
    const activeUserId = userStore.currentUser?.id;
    lastError.value = "";
    if (!activeUserId) {
      lastError.value = "Не выбран пользователь.";
      return null;
    }

    const payload: CreateTodoInput =
      typeof input === "string" ? { title: input } : input;

    const result = todoService.createTask(activeUserId, payload);
    if (!result.ok) {
      lastError.value = result.error;
      return null;
    }

    tasks.value = todoService.loadTasks(activeUserId);
    return result.value;
  }

  function updateTask(
    taskId: string,
    updates: string | UpdateTodoInput,
  ): TodoItem | null {
    const activeUserId = userStore.currentUser?.id;
    lastError.value = "";
    if (!activeUserId) {
      lastError.value = "Не выбран пользователь.";
      return null;
    }

    const patch: UpdateTodoInput =
      typeof updates === "string" ? { title: updates } : updates;

    const result = todoService.updateTask(activeUserId, taskId, patch);
    if (!result.ok) {
      lastError.value = result.error;
      return null;
    }

    tasks.value = todoService.loadTasks(activeUserId);
    return result.value;
  }

  function toggleTask(taskId: string): TodoItem | null {
    const activeUserId = userStore.currentUser?.id;
    lastError.value = "";
    if (!activeUserId) return null;

    const result = todoService.toggleTask(activeUserId, taskId);
    if (!result.ok) {
      lastError.value = result.error;
      return null;
    }

    tasks.value = todoService.loadTasks(activeUserId);
    return result.value;
  }

  function deleteTask(taskId: string): boolean {
    const activeUserId = userStore.currentUser?.id;
    lastError.value = "";
    if (!activeUserId) return false;

    const result = todoService.deleteTask(activeUserId, taskId);
    if (!result.ok) {
      lastError.value = result.error;
      return false;
    }

    tasks.value = todoService.loadTasks(activeUserId);
    return true;
  }

  function setActiveTab(tab: TodoTab): void {
    activeTab.value = tab;
  }

  function setSearchQuery(query?: string | null): void {
    searchQuery.value = query ?? "";
  }

  function setSelectedTag(tag?: string | null): void {
    selectedTag.value = tag ?? "";
  }

  function setShowCompletedInToday(value: boolean): void {
    showCompletedInToday.value = value;
  }

  function setShowCompletedInUpcoming(value: boolean): void {
    showCompletedInUpcoming.value = value;
  }

  return {
    tasks,
    activeTab,
    searchQuery,
    selectedTag,
    showCompletedInToday,
    showCompletedInUpcoming,
    lastError,
    userTasks,
    availableTags,
    visibleTasks,
    loadCurrentUserTasks,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    setActiveTab,
    setSearchQuery,
    setSelectedTag,
    setShowCompletedInToday,
    setShowCompletedInUpcoming,
  };
});

export type { TodoPriority, TodoTab };
