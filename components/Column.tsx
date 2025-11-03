'use client';

import { ColumnType, Task } from '@/types/task';
import {
  Box,
  Typography,
  Card,
  CardContent,
} from '@mui/material';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { TaskCard } from './TaskCard';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';

interface ColumnProps {
  columnId: ColumnType;
  title: string;
  tasks: Task[];
  color: string;
}

export function Column({ columnId, title, tasks, color }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: columnId,
  });

  // Infinite scroll
  const {
    visibleCount,
    hasMore,
    isLoadingMore,
    observerTarget,
    scrollContainerRef,
  } = useInfiniteScroll({
    totalItems: tasks.length,
  });

  // Get visible tasks
  const visibleTasks = tasks.slice(0, visibleCount);

  return (
    <Box
      ref={setNodeRef}
      sx={{
        minWidth: 320,
        maxWidth: 320,
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 180px)',
        minHeight: 500,
      }}
    >
      <Card
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderTop: `4px solid ${color}`,
          bgcolor: isOver ? 'action.hover' : 'background.paper',
          transition: 'background-color 0.2s ease',
        }}
      >
        <CardContent
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            p: 2,
            pb: 1,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Column Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 2,
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: '1.1rem',
                textTransform: 'uppercase',
              }}
            >
              {title}
            </Typography>
            <Box
              sx={{
                bgcolor: color,
                color: 'white',
                borderRadius: '50%',
                width: 28,
                height: 28,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.875rem',
                fontWeight: 600,
              }}
            >
              {tasks.length}
            </Box>
          </Box>

          {/* Tasks List */}
          <Box
            ref={scrollContainerRef}
            sx={{
              flexGrow: 1,
              overflowY: 'auto',
              overflowX: 'hidden',
              pr: 0.5,
              mr: 0.5,
              maxHeight: 'calc(100vh - 320px)',
              position: 'relative',
              scrollBehavior: 'smooth',
              // Scrollbar styling
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'rgba(0, 0, 0, 0.05)',
                borderRadius: '10px',
                margin: '8px 0',
              },
              '&::-webkit-scrollbar-thumb': {
                background: color,
                opacity: 0.7,
                borderRadius: '10px',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                '&:hover': {
                  background: color,
                  opacity: 1,
                },
              },
              // Firefox scrollbar
              scrollbarWidth: 'thin',
              scrollbarColor: `${color} rgba(0, 0, 0, 0.05)`,
              // Fade effect at bottom when scrolling
              '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '20px',
                background: (tasks.length > 3 || hasMore) ? 
                  'linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.8))' : 
                  'none',
                pointerEvents: 'none',
              },
            }}
          >
            {tasks.length === 0 ? (
              <Box
                sx={{
                  textAlign: 'center',
                  py: 4,
                  color: 'text.secondary',
                }}
              >
                <Typography variant="body2">No tasks</Typography>
              </Box>
            ) : (
              <>
                <SortableContext
                  items={visibleTasks.map(t => t.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {visibleTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                    />
                  ))}
                </SortableContext>
                
                {/* Loading indicator / Observer target */}
                {hasMore && (
                  <Box
                    ref={observerTarget}
                    sx={{
                      py: 2,
                      textAlign: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    {isLoadingMore ? (
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 16,
                            height: 16,
                            border: `2px solid ${color}`,
                            borderTopColor: 'transparent',
                            borderRadius: '50%',
                            animation: 'spin 0.8s linear infinite',
                            '@keyframes spin': {
                              '0%': { transform: 'rotate(0deg)' },
                              '100%': { transform: 'rotate(360deg)' },
                            },
                          }}
                        />
                        <Typography variant="caption">Loading more...</Typography>
                      </Box>
                    ) : (
                      <Typography variant="caption" sx={{ opacity: 0.6 }}>
                        Scroll for more ({tasks.length - visibleCount} remaining)
                      </Typography>
                    )}
                  </Box>
                )}
              </>
            )}
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
