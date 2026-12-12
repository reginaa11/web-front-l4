import {
  createTodoService,
  type TodoService,
} from "../application/todoService";
import { createLocalStorageTodoRepository } from "../infrastructure/localStorageTodoRepository";

export const todoService: TodoService = createTodoService(
  createLocalStorageTodoRepository(),
);
