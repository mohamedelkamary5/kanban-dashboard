'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
} from '@mui/material';
import { Task, ColumnType } from '@/types/task';
import { useCreateTask, useUpdateTask } from '@/hooks/useTasks';
import { useState } from 'react';

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  task?: Task;
  mode: 'create' | 'edit';
  defaultColumn?: ColumnType;
}

export function TaskDialog({
  open,
  onClose,
  task,
  mode,
  defaultColumn = 'backlog',
}: TaskDialogProps) {
  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Title is required');
      return;
    }

    try {
      if (mode === 'create') {
        await createTask.mutateAsync({
          title: title.trim(),
          description: description.trim(),
          column: defaultColumn,
        });
      } else if (task) {
        await updateTask.mutateAsync({
          id: task.id,
          task: {
            title: title.trim(),
            description: description.trim(),
          },
        });
      }
      handleClose();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleClose = () => {
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {mode === 'create' ? 'Create New Task' : 'Edit Task'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Title"
              fullWidth
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task title"
            />
            <TextField
              label="Description"
              fullWidth
              multiline
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter task description"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={!title.trim()}>
            {mode === 'create' ? 'Create' : 'Update'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

