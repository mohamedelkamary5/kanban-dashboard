import { Task } from '@/types/task';

export const filterTasksBySearchQuery = (
  tasks: Task[],
  searchQuery: string
): Task[] => {
  const query = searchQuery.toLowerCase();
  return tasks.filter(
    (task) =>
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query)
  );
};

export const sortTasksByOrder = (tasks: Task[]): Task[] => {
  return [...tasks].sort((a, b) => a.order - b.order);
};

export const getMaxOrderInColumn = (tasks: Task[]): number => {
  return tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) : 0;
};
