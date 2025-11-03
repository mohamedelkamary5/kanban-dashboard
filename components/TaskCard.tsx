'use client';

import { Task } from '@/types/task';
import {
  Card,
  CardContent,
  Typography,
  IconButton,
  Box,
  Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import { useDeleteTask } from '@/hooks/useTasks';
import { useState } from 'react';
import { TaskDialog } from './TaskDialog';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  const [openDialog, setOpenDialog] = useState(false);
  const deleteTask = useDeleteTask();
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask.mutateAsync(task.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenDialog(true);
  };

  return (
    <>
      <Card
        ref={setNodeRef}
        {...listeners}
        {...attributes}
        sx={{
          mb: 2,
          cursor: isDragging ? 'grabbing' : 'grab',
          opacity: isDragging ? 0 : 1,
          visibility: isDragging ? 'hidden' : 'visible',
          transition: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            transform: isDragging ? 'none' : 'translateY(-2px)',
          },
        }}
        style={style}
      >
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
            <Box
              sx={{
                flex: 1,
              }}
            >
              <Typography variant="h6" component="div" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
                {task.title}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  wordBreak: 'break-word',
                  display: '-webkit-box',
                  WebkitLineClamp: 3,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                  mt: 1,
                }}
              >
                {task.description}
              </Typography>
            </Box>
            <Box>
              <Tooltip title="Edit">
                <IconButton size="small" onClick={handleEdit} color="primary">
                  <EditIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton size="small" onClick={handleDelete} color="error">
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </CardContent>
      </Card>
      <TaskDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        task={task}
        mode="edit"
      />
    </>
  );
}

