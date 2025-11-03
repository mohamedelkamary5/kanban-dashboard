import { ColumnType } from '@/types/task';

export const COLUMNS: { id: ColumnType; title: string; color: string }[] = [
  { id: 'backlog', title: 'Backlog', color: '#9E9E9E' },
  { id: 'in-progress', title: 'In Progress', color: '#2196F3' },
  { id: 'review', title: 'Review', color: '#FF9800' },
  { id: 'done', title: 'Done', color: '#4CAF50' },
];

export const DRAG_ACTIVATION_DISTANCE = 8;
export const INITIAL_VISIBLE_TASKS = 10;
export const TASKS_TO_LOAD = 10;
export const LOAD_MORE_DELAY = 300;
export const INTERSECTION_ROOT_MARGIN = '20px';
export const INTERSECTION_THRESHOLD = 0.1;
