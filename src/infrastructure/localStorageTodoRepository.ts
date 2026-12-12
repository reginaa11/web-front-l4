import type { TodoRepository } from "../application/TodoRepository";
import { type TodoItem, migrateTodoItem } from "../domain/todo";

const REPO_STORAGE_KEY = "todo_repo_v10_tasks";
const LEGACY_PINIA_TODO_KEY = "todo";
const MIGRATED_FLAG_KEY = "todo_repo_v10_migrated_from_lab9";

type TasksByUser = Record<string, TodoItem[]>;

function safeReadJson(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Игнорируем ошибки квоты / приватного режима
  }
}

function readRepoMap(): TasksByUser {
  const parsed = safeReadJson(REPO_STORAGE_KEY);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {};
  }

  const result: TasksByUser = {};
  for (const [userId, list] of Object.entries(
    parsed as Record<string, unknown>,
  )) {
    if (!Array.isArray(list)) continue;
    const migrated = list
      .map((item) => migrateTodoItem(item))
      .filter(
        (item): item is TodoItem => item !== null && item.userId === userId,
      );
    result[userId] = migrated;
  }
  return result;
}

function extractLegacyTasks(): TodoItem[] {
  const parsed = safeReadJson(LEGACY_PINIA_TODO_KEY);
  if (!parsed || typeof parsed !== "object") return [];

  const record = parsed as Record<string, unknown>;
  const rawTasks = Array.isArray(record.tasks) ? record.tasks : [];

  return rawTasks
    .map((item) => migrateTodoItem(item))
    .filter((item): item is TodoItem => item !== null);
}

function ensureMigratedOnce(currentMap: TasksByUser): TasksByUser {
  let alreadyMigrated = false;
  try {
    alreadyMigrated = localStorage.getItem(MIGRATED_FLAG_KEY) === "1";
  } catch {
    alreadyMigrated = false;
  }

  if (alreadyMigrated) {
    return currentMap;
  }

  const legacyTasks = extractLegacyTasks();
  const merged: TasksByUser = { ...currentMap };

  for (const task of legacyTasks) {
    const existing = merged[task.userId] ?? [];
    const hasId = existing.some((item) => item.id === task.id);
    if (!hasId) {
      merged[task.userId] = [...existing, task];
    }
  }

  safeWriteJson(REPO_STORAGE_KEY, merged);
  try {
    localStorage.setItem(MIGRATED_FLAG_KEY, "1");
    // Удаляем старый ключ Pinia только после успешной записи в новый ключ репозитория
    localStorage.removeItem(LEGACY_PINIA_TODO_KEY);
  } catch {
    // Игнорируем ошибки доступа к localStorage
  }

  return merged;
}

export function createLocalStorageTodoRepository(): TodoRepository {
  return {
    loadByUser(userId: string): TodoItem[] {
      const current = readRepoMap();
      const migrated = ensureMigratedOnce(current);
      return migrated[userId] ?? [];
    },

    saveByUser(userId: string, tasks: readonly TodoItem[]): void {
      const current = ensureMigratedOnce(readRepoMap());
      const next: TasksByUser = {
        ...current,
        [userId]: tasks.map((item) => ({ ...item, tags: [...item.tags] })),
      };
      safeWriteJson(REPO_STORAGE_KEY, next);
    },
  };
}
