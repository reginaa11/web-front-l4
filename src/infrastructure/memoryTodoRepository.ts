import type { TodoRepository } from "../application/TodoRepository";
import type { TodoItem } from "../domain/todo";

export function createMemoryTodoRepository(
  initialByUser: Record<string, readonly TodoItem[]> = {},
): TodoRepository {
  const store = new Map<string, TodoItem[]>();

  for (const [userId, items] of Object.entries(initialByUser)) {
    store.set(
      userId,
      items.map((item) => ({ ...item, tags: [...item.tags] })),
    );
  }

  return {
    loadByUser(userId: string): TodoItem[] {
      const items = store.get(userId) ?? [];
      return items.map((item) => ({ ...item, tags: [...item.tags] }));
    },

    saveByUser(userId: string, tasks: readonly TodoItem[]): void {
      store.set(
        userId,
        tasks.map((item) => ({ ...item, tags: [...item.tags] })),
      );
    },
  };
}
