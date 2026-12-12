import type { TodoItem } from "./todo";

export type TodoTab = "search" | "all" | "today" | "upcoming" | "completed";

export interface TodoFilterOptions {
  tab: TodoTab;
  searchQuery?: string;
  selectedTag?: string;
  showCompletedInDateViews?: boolean;
  now?: Date;
}

function toLocalDayKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekBoundsLocal(now: Date): { startMs: number; endMs: number } {
  const dayOfWeek = now.getDay(); // 0 (вс) .. 6 (сб)
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + diffToMonday,
    0,
    0,
    0,
    0,
  );
  const sundayEnd = new Date(
    monday.getFullYear(),
    monday.getMonth(),
    monday.getDate() + 6,
    23,
    59,
    59,
    999,
  );

  return { startMs: monday.getTime(), endMs: sundayEnd.getTime() };
}

function isDueOnLocalDay(task: TodoItem, now: Date): boolean {
  if (!task.dueDate) return false;
  const dueMs = Date.parse(task.dueDate);
  if (Number.isNaN(dueMs)) return false;
  return toLocalDayKey(new Date(dueMs)) === toLocalDayKey(now);
}

function isDueInCurrentWeek(task: TodoItem, now: Date): boolean {
  if (!task.dueDate) return false;
  const dueMs = Date.parse(task.dueDate);
  if (Number.isNaN(dueMs)) return false;
  const { startMs, endMs } = getWeekBoundsLocal(now);
  return dueMs >= startMs && dueMs <= endMs;
}

function compareNullableTimestamp(a?: string, b?: string): number {
  const aMs = a ? Date.parse(a) : Number.NaN;
  const bMs = b ? Date.parse(b) : Number.NaN;
  const aValid = !Number.isNaN(aMs);
  const bValid = !Number.isNaN(bMs);

  // Задачи без даты помещаем в конец группы (единое правило для всех представлений)
  if (!aValid && !bValid) return 0;
  if (!aValid) return 1;
  if (!bValid) return -1;
  return aMs - bMs;
}

/**
 * Не мутирует входной массив.
 * Сначала невыполненные, затем выполненные.
 * Внутри групп: приоритет (3 -> 0), ближайший дедлайн, более раннее начало.
 */
export function sortTodos(tasks: readonly TodoItem[]): TodoItem[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (a.priority !== b.priority) {
      return b.priority - a.priority;
    }

    const dueDiff = compareNullableTimestamp(a.dueDate, b.dueDate);
    if (dueDiff !== 0) return dueDiff;

    const startDiff = compareNullableTimestamp(a.startDate, b.startDate);
    if (startDiff !== 0) return startDiff;

    return b.createdAt - a.createdAt;
  });
}

export function filterAndSortTodos(
  tasks: readonly TodoItem[],
  options: TodoFilterOptions,
): TodoItem[] {
  const now = options.now ?? new Date();
  const query = (options.searchQuery ?? "").trim().toLowerCase();
  const selectedTag = (options.selectedTag ?? "").trim().toLowerCase();
  const showCompleted = Boolean(options.showCompletedInDateViews);

  const filtered = tasks.filter((task) => {
    switch (options.tab) {
      case "search": {
        if (task.completed) return false;
        const matchesQuery = !query || task.title.toLowerCase().includes(query);
        const matchesTag =
          !selectedTag ||
          task.tags.some((t) => t.toLowerCase() === selectedTag);
        return matchesQuery && matchesTag;
      }
      case "all":
        return true;
      case "today": {
        if (!isDueOnLocalDay(task, now)) return false;
        return showCompleted ? true : !task.completed;
      }
      case "upcoming": {
        if (!isDueInCurrentWeek(task, now)) return false;
        return showCompleted ? true : !task.completed;
      }
      case "completed":
        return task.completed;
    }
  });

  return sortTodos(filtered);
}

export function collectUserTags(tasks: readonly TodoItem[]): string[] {
  const map = new Map<string, string>();
  for (const task of tasks) {
    for (const tag of task.tags) {
      const key = tag.toLowerCase();
      if (!map.has(key)) {
        map.set(key, tag);
      }
    }
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b, "ru"));
}
