import type { TodoRepository } from "./TodoRepository";
import {
  type CreateTodoInput,
  type DomainResult,
  type TodoItem,
  type UpdateTodoInput,
  normalizeTags,
  parseDateInput,
  validateCreateInput,
  validateDateRange,
  validatePriority,
} from "../domain/todo";

export interface TodoService {
  loadTasks(userId: string): TodoItem[];
  createTask(userId: string, input: CreateTodoInput): DomainResult<TodoItem>;
  updateTask(
    userId: string,
    taskId: string,
    patch: UpdateTodoInput,
  ): DomainResult<TodoItem>;
  toggleTask(userId: string, taskId: string): DomainResult<TodoItem>;
  deleteTask(userId: string, taskId: string): DomainResult<void>;
}

function generateTaskId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createTodoService(repository: TodoRepository): TodoService {
  return {
    loadTasks(userId: string): TodoItem[] {
      if (!userId) return [];
      return repository.loadByUser(userId);
    },

    createTask(userId: string, input: CreateTodoInput): DomainResult<TodoItem> {
      if (!userId) {
        return { ok: false, error: "Не выбран пользователь." };
      }

      const validated = validateCreateInput(input);
      if (!validated.ok) {
        return validated;
      }

      const current = repository.loadByUser(userId);
      const newTask: TodoItem = {
        id: generateTaskId(),
        userId,
        title: validated.value.title,
        completed: false,
        createdAt: Date.now(),
        ...(validated.value.startDate
          ? { startDate: validated.value.startDate }
          : {}),
        ...(validated.value.dueDate
          ? { dueDate: validated.value.dueDate }
          : {}),
        priority: validated.value.priority,
        tags: validated.value.tags,
      };

      const next = [newTask, ...current];
      repository.saveByUser(userId, next);
      return { ok: true, value: newTask };
    },

    updateTask(
      userId: string,
      taskId: string,
      patch: UpdateTodoInput,
    ): DomainResult<TodoItem> {
      if (!userId) {
        return { ok: false, error: "Не выбран пользователь." };
      }

      const current = repository.loadByUser(userId);
      const index = current.findIndex((t) => t.id === taskId);
      if (index === -1) {
        return { ok: false, error: "Задача не найдена." };
      }

      const existing = current[index];

      let nextTitle = existing.title;
      if (patch.title !== undefined) {
        const clean = patch.title.trim();
        if (!clean) {
          return { ok: false, error: "Название задачи не может быть пустым." };
        }
        nextTitle = clean;
      }

      let nextStart = existing.startDate;
      if (patch.startDate !== undefined) {
        const parsed = parseDateInput(patch.startDate);
        if (!parsed.ok) return parsed;
        nextStart = parsed.value;
      }

      let nextDue = existing.dueDate;
      if (patch.dueDate !== undefined) {
        const parsed = parseDateInput(patch.dueDate);
        if (!parsed.ok) return parsed;
        nextDue = parsed.value;
      }

      const rangeCheck = validateDateRange(nextStart, nextDue);
      if (!rangeCheck.ok) return rangeCheck;

      let nextPriority = existing.priority;
      if (patch.priority !== undefined) {
        const pCheck = validatePriority(patch.priority);
        if (!pCheck.ok) return pCheck;
        nextPriority = pCheck.value;
      }

      const nextTags =
        patch.tags !== undefined ? normalizeTags(patch.tags) : existing.tags;

      const nextCompleted =
        patch.completed !== undefined ? patch.completed : existing.completed;

      const updated: TodoItem = {
        ...existing,
        title: nextTitle,
        completed: nextCompleted,
        priority: nextPriority,
        tags: nextTags,
        ...(nextStart ? { startDate: nextStart } : { startDate: undefined }),
        ...(nextDue ? { dueDate: nextDue } : { dueDate: undefined }),
      };
      if (!updated.startDate) delete updated.startDate;
      if (!updated.dueDate) delete updated.dueDate;

      const nextList = current.map((item, i) => (i === index ? updated : item));
      repository.saveByUser(userId, nextList);
      return { ok: true, value: updated };
    },

    toggleTask(userId: string, taskId: string): DomainResult<TodoItem> {
      const current = repository.loadByUser(userId);
      const target = current.find((t) => t.id === taskId);
      if (!target) {
        return { ok: false, error: "Задача не найдена." };
      }
      return this.updateTask(userId, taskId, { completed: !target.completed });
    },

    deleteTask(userId: string, taskId: string): DomainResult<void> {
      if (!userId) {
        return { ok: false, error: "Не выбран пользователь." };
      }
      const current = repository.loadByUser(userId);
      const next = current.filter((t) => t.id !== taskId);
      repository.saveByUser(userId, next);
      return { ok: true, value: undefined };
    },
  };
}
