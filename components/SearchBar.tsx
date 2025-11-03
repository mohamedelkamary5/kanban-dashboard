'use client';

import { TextField, InputAdornment, Box } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useTaskStore } from '@/store/useTaskStore';

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useTaskStore();

  return (
    <Box sx={{ mb: 2 }}>
      <TextField
        fullWidth
        placeholder="Search tasks by title or description..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            backgroundColor: 'white',
          },
        }}
      />
    </Box>
  );
}

