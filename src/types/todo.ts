export interface TodoItem {
  id: string
  userId: string
  title: string
  completed: boolean
  createdAt: number
}

export interface TodoUpdatePayload {
  title?: string
  completed?: boolean
}

export type TodoUpdates = string | TodoUpdatePayload
