import type { TodoItem } from "../domain/todo";

export interface TodoRepository {
  loadByUser(userId: string): TodoItem[];
  saveByUser(userId: string, tasks: readonly TodoItem[]): void;
}
