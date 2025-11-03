export type ColumnType = 'backlog' | 'in-progress' | 'review' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  column: ColumnType;
  order: number;
}

export interface TaskFormData {
  title: string;
  description: string;
  column: ColumnType;
}

