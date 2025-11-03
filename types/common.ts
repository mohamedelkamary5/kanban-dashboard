export interface LoadingState {
  isLoading: boolean;
  error?: string | null;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  total?: number;
}

export interface DragState<T> {
  active: T | null;
  over: T | null;
  isDragging: boolean;
}
