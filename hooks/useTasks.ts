import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchTasks, createTask, updateTask, deleteTask } from '@/services/api';
import { Task, ColumnType } from '@/types/task';
import type { TaskFormData } from '@/types/task';

// Query key factory
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters: string) => [...taskKeys.lists(), { filters }] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: string) => [...taskKeys.details(), id] as const,
};

// Fetch all tasks
export const useTasks = () => {
  return useQuery({
    queryKey: taskKeys.lists(),
    queryFn: fetchTasks,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });
};

// Create a new task
export const useCreateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTask,
    onSuccess: (newTask) => {
      // Add the new task to cache instead of invalidating
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        if (!old) return [newTask];
        return [...old, newTask];
      });
    },
  });
};

// Update a task
export const useUpdateTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, task }: { id: string; task: Partial<Task> }) =>
      updateTask(id, task),
    onSuccess: (updatedTask) => {
      // Update the specific task in cache instead of invalidating
      queryClient.setQueryData<Task[]>(taskKeys.lists(), (old) => {
        if (!old) return old;
        return old.map((task) => 
          task.id === updatedTask.id ? updatedTask : task
        );
      });
    },
  });
};

// Delete a task
export const useDeleteTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTask,
    onMutate: async (taskId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: taskKeys.lists() });

      // Snapshot the previous value
      const previousTasks = queryClient.getQueryData<Task[]>(taskKeys.lists());

      // Optimistically remove the task
      if (previousTasks) {
        queryClient.setQueryData<Task[]>(taskKeys.lists(), 
          previousTasks.filter((task) => task.id !== taskId)
        );
      }

      return { previousTasks };
    },
    onSuccess: () => {
      // Task deleted successfully - optimistic update is already correct
    },
    onError: (err, variables, context) => {
      // If the mutation fails, restore the previous tasks
      if (context?.previousTasks) {
        queryClient.setQueryData(taskKeys.lists(), context.previousTasks);
      }
    },
  });
};

// Move task to different column - no optimistic update
export const useMoveTask = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, column }: { id: string; column: ColumnType }) =>
      updateTask(id, { column }),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
};

// Reorder tasks within the same column
export const useReorderTasks = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tasks: Task[]) => {
      // Update all tasks with their new order
      const updates = tasks.map((task, index) => 
        updateTask(task.id, { order: index + 1 })
      );
      return Promise.all(updates);
    },
    onSuccess: () => {
      // Invalidate and refetch after a delay to prevent flicker
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: taskKeys.lists() });
      }, 500);
    },
  });
};

