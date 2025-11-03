'use client';

import { Container, Box, Button, Typography, AppBar, Toolbar } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { Board } from '@/components/Board';
import { SearchBar } from '@/components/SearchBar';
import { TaskDialog } from '@/components/TaskDialog';
import { useState } from 'react';

export default function Home() {
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: '#f5f5f5' }}>
      <AppBar position="static" elevation={2} sx={{ bgcolor: '#1976d2' }}>
        <Toolbar>
          <Typography variant="h5" component="div" sx={{ flexGrow: 1, fontWeight: 700 }}>
            Kanban Todo Dashboard
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
            sx={{
              bgcolor: 'white',
              color: '#1976d2',
              '&:hover': {
                bgcolor: '#f5f5f5',
              },
            }}
          >
            New Task
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth={false} sx={{ py: 3, flexGrow: 1 }}>
        <SearchBar />
        <Board />
      </Container>

      <TaskDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        mode="create"
      />

      <Box
        component="footer"
        sx={{
          py: 2,
          px: 2,
          mt: 'auto',
          bgcolor: 'background.default',
          borderTop: '1px solid',
          borderColor: 'divider',
          textAlign: 'center',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Built with Next.js, React Query, Zustand, and Material UI
        </Typography>
      </Box>
    </Box>
  );
}
