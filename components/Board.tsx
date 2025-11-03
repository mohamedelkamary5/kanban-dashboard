'use client';

import {
  DndContext,
  DragOverlay,
  closestCorners,
  DragStartEvent,
  DragEndEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
} from '@dnd-kit/sortable';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Column } from './Column';
import { TaskCard } from './TaskCard';
import { Task, ColumnType } from '@/types/task';
import { useTasks, useMoveTask, useReorderTasks } from '@/hooks/useTasks';
import { useTaskStore } from '@/store/useTaskStore';
import { updateTask } from '@/services/api';
import { COLUMNS, DRAG_ACTIVATION_DISTANCE } from '@/constants/board';
import { filterTasksBySearchQuery, sortTasksByOrder, getMaxOrderInColumn } from '@/utils/taskHelpers';

export function Board() {
  const { data: tasks = [], isLoading } = useTasks();
  const { searchQuery } = useTaskStore();
  const moveTask = useMoveTask();
  const reorderTasks = useReorderTasks();
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [movedTasks, setMovedTasks] = useState<Map<string, ColumnType>>(new Map());
  const [reorderedColumns, setReorderedColumns] = useState<Map<ColumnType, Task[]>>(new Map());

  // Clear reordered columns when tasks data changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReorderedColumns(new Map());
  }, [tasks]);

  // Configure sensors for drag
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: DRAG_ACTIVATION_DISTANCE,
      },
    })
  );

  // Apply moved tasks and filter by search query
  const displayTasks = useMemo(() => {
    const tasksWithMoves = tasks.map(task => {
      const movedColumn = movedTasks.get(task.id);
      return movedColumn ? { ...task, column: movedColumn } : task;
    });
    return filterTasksBySearchQuery(tasksWithMoves, searchQuery);
  }, [tasks, movedTasks, searchQuery]);

  // Group tasks by column and sort by order, applying local reordering
  const tasksByColumn = useMemo(() => {
    return COLUMNS.reduce(
      (acc, column) => {
        // Check if we have a local reordered version
        const reorderedTasks = reorderedColumns.get(column.id);
        if (reorderedTasks) {
          acc[column.id] = filterTasksBySearchQuery(reorderedTasks, searchQuery);
        } else {
          const columnTasks = displayTasks.filter((task) => task.column === column.id);
          acc[column.id] = sortTasksByOrder(columnTasks);
        }
        return acc;
      },
      {} as Record<ColumnType, Task[]>
    );
  }, [displayTasks, reorderedColumns, searchQuery]);

  // Handle drag start
  const handleDragStart = useCallback((event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    setActiveTask(task || null);
  }, [tasks]);

  // Handle drag end - move task to new column or reorder within column
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    // Always clear active task
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Check if we're dropping on a column
    const overColumn = COLUMNS.find((col) => col.id === overId);
    
    // Find the task being dragged
    const activeTask = displayTasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    // Find which column the over element belongs to
    const overTask = displayTasks.find((t) => t.id === overId);
    const targetColumn = overColumn?.id || overTask?.column;

    if (!targetColumn) return;

    // If moving to different column
    if (activeTask.column !== targetColumn) {
      // Update local state immediately
      setMovedTasks(prev => new Map(prev).set(activeId, targetColumn));
      
      // Get tasks in the target column
      const targetColumnTasks = tasksByColumn[targetColumn];
      const maxOrder = getMaxOrderInColumn(targetColumnTasks);
      
      // Sync with server
      moveTask.mutate({
        id: activeId,
        column: targetColumn,
      }, {
        onSuccess: () => {
          // Update the order after moving
          updateTask(activeId, { order: maxOrder + 1 }).then(() => {
            // Clear the moved task from local state after success
            setMovedTasks(prev => {
              const newMap = new Map(prev);
              newMap.delete(activeId);
              return newMap;
            });
          });
        }
      });
    } else if (overTask && activeId !== overId) {
      // Reordering within the same column
      const columnTasks = [...tasksByColumn[activeTask.column]];
      const oldIndex = columnTasks.findIndex((t) => t.id === activeId);
      const newIndex = columnTasks.findIndex((t) => t.id === overId);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const reorderedTasks = arrayMove(columnTasks, oldIndex, newIndex);
        
        // Update local state for immediate visual feedback
        setReorderedColumns(prev => new Map(prev).set(activeTask.column, reorderedTasks));
        
        // Update order in backend
        reorderTasks.mutate(reorderedTasks, {
          onSuccess: () => {
            // Clear local state after successful save
            setReorderedColumns(prev => {
              const newMap = new Map(prev);
              newMap.delete(activeTask.column);
              return newMap;
            });
          },
          onError: () => {
            // Clear local state on error to revert
            setReorderedColumns(prev => {
              const newMap = new Map(prev);
              newMap.delete(activeTask.column);
              return newMap;
            });
          }
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Loading tasks...</div>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto p-4">
        {COLUMNS.map((column) => (
            <Column
              key={column.id}
              columnId={column.id}
              title={column.title}
              tasks={tasksByColumn[column.id]}
              color={column.color}
            />
        ))}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div style={{ 
            opacity: 0.95, 
            transform: 'rotate(5deg) scale(1.05)',
            zIndex: 1000,
            pointerEvents: 'none'
          }}>
            <TaskCard task={activeTask} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

