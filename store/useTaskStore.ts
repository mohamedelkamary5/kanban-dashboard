import { create } from 'zustand';
import { ColumnType } from '@/types/task';

interface TaskStore {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  pagination: Record<ColumnType, { page: number; pageSize: number }>;
  setPagination: (column: ColumnType, page: number, pageSize: number) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  searchQuery: '',
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  
  pagination: {
    backlog: { page: 0, pageSize: 5 },
    'in-progress': { page: 0, pageSize: 5 },
    review: { page: 0, pageSize: 5 },
    done: { page: 0, pageSize: 5 },
  },
  setPagination: (column: ColumnType, page: number, pageSize: number) =>
    set((state) => ({
      pagination: {
        ...state.pagination,
        [column]: { page, pageSize },
      },
    })),
}));

