export type TodoPriority = 0 | 1 | 2 | 3;

export interface TodoItem {
  id: string;
  userId: string;
  title: string;
  completed: boolean;
  createdAt: number;
  /** ISO-строка даты/времени начала (локальный ввод пользователя, нормализованный в ISO) */
  startDate?: string;
  /** ISO-строка дедлайна (локальный ввод пользователя, нормализованный в ISO) */
  dueDate?: string;
  /** 0 — самый низкий, 3 — самый высокий */
  priority: TodoPriority;
  tags: string[];
}

export interface CreateTodoInput {
  title: string;
  startDate?: string | null;
  dueDate?: string | null;
  priority?: number;
  tags?: string[];
}

export interface UpdateTodoInput {
  title?: string;
  completed?: boolean;
  startDate?: string | null;
  dueDate?: string | null;
  priority?: number;
  tags?: string[];
}

export type DomainResult<T> =
  { ok: true; value: T } | { ok: false; error: string };

export function normalizeTags(tags?: readonly string[] | null): string[] {
  if (!Array.isArray(tags)) return [];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const raw of tags) {
    if (typeof raw !== "string") continue;
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }

  return result;
}

export function parseDateInput(
  value?: string | null,
): DomainResult<string | undefined> {
  if (value === undefined || value === null) {
    return { ok: true, value: undefined };
  }
  const trimmed = value.trim();
  if (trimmed === "") {
    return { ok: true, value: undefined };
  }

  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) {
    return { ok: false, error: "Некорректный формат даты или времени." };
  }

  return { ok: true, value: new Date(timestamp).toISOString() };
}

export function validatePriority(
  priority?: number,
): DomainResult<TodoPriority> {
  if (priority === undefined) {
    return { ok: true, value: 0 };
  }
  if (
    typeof priority !== "number" ||
    !Number.isInteger(priority) ||
    priority < 0 ||
    priority > 3
  ) {
    return {
      ok: false,
      error: "Приоритет должен быть целым числом от 0 до 3.",
    };
  }
  return { ok: true, value: priority as TodoPriority };
}

export function validateDateRange(
  startDate?: string,
  dueDate?: string,
): DomainResult<void> {
  if (!startDate || !dueDate) {
    return { ok: true, value: undefined };
  }

  const startMs = Date.parse(startDate);
  const dueMs = Date.parse(dueDate);

  if (Number.isNaN(startMs) || Number.isNaN(dueMs)) {
    return { ok: false, error: "Некорректная дата начала или дедлайна." };
  }

  if (dueMs < startMs) {
    return { ok: false, error: "Дедлайн не может быть раньше даты начала." };
  }

  return { ok: true, value: undefined };
}

export function validateCreateInput(input: CreateTodoInput): DomainResult<{
  title: string;
  startDate?: string;
  dueDate?: string;
  priority: TodoPriority;
  tags: string[];
}> {
  const title = (input.title ?? "").trim();
  if (!title) {
    return { ok: false, error: "Введите название задачи." };
  }

  const startRes = parseDateInput(input.startDate);
  if (!startRes.ok) return startRes;

  const dueRes = parseDateInput(input.dueDate);
  if (!dueRes.ok) return dueRes;

  const rangeRes = validateDateRange(startRes.value, dueRes.value);
  if (!rangeRes.ok) return rangeRes;

  const priorityRes = validatePriority(input.priority);
  if (!priorityRes.ok) return priorityRes;

  return {
    ok: true,
    value: {
      title,
      startDate: startRes.value,
      dueDate: dueRes.value,
      priority: priorityRes.value,
      tags: normalizeTags(input.tags),
    },
  };
}

/**
 * Приводит запись из ЛР №9 (или «грязный» JSON) к актуальной модели TodoItem.
 */
export function migrateTodoItem(raw: unknown): TodoItem | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;

  if (typeof record.id !== "string" || !record.id) return null;
  if (typeof record.userId !== "string" || !record.userId) return null;
  if (typeof record.title !== "string") return null;
  const title = record.title.trim();
  if (!title) return null;

  const completed =
    typeof record.completed === "boolean" ? record.completed : false;
  const createdAt =
    typeof record.createdAt === "number" && Number.isFinite(record.createdAt)
      ? record.createdAt
      : Date.now();

  const rawPriority = record.priority;
  const priority: TodoPriority =
    typeof rawPriority === "number" &&
    Number.isInteger(rawPriority) &&
    rawPriority >= 0 &&
    rawPriority <= 3
      ? (rawPriority as TodoPriority)
      : 0;

  const tags = Array.isArray(record.tags)
    ? normalizeTags(
        record.tags.filter((t): t is string => typeof t === "string"),
      )
    : [];

  const startParsed =
    typeof record.startDate === "string"
      ? parseDateInput(record.startDate)
      : { ok: true as const, value: undefined };
  const dueParsed =
    typeof record.dueDate === "string"
      ? parseDateInput(record.dueDate)
      : { ok: true as const, value: undefined };

  let startDate = startParsed.ok ? startParsed.value : undefined;
  let dueDate = dueParsed.ok ? dueParsed.value : undefined;

  if (startDate && dueDate && Date.parse(dueDate) < Date.parse(startDate)) {
    dueDate = undefined;
  }

  return {
    id: record.id,
    userId: record.userId,
    title,
    completed,
    createdAt,
    ...(startDate ? { startDate } : {}),
    ...(dueDate ? { dueDate } : {}),
    priority,
    tags,
  };
}
