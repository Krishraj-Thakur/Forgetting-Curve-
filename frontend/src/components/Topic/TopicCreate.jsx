import React, { useState } from 'react';
import { Paper, Box, TextField, Button, Typography } from '@mui/material';
import apiClient from '../../utils/apiClient';

export default function TopicCreate({ onCreated }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Title required');
      return;
    }
    try {
      const res = await apiClient.post('/api/topics', { title, notes });
      const data = res.data?.data ?? res.data;
      onCreated(data);
      setTitle('');
      setNotes('');
    } catch (err) {
      console.error('create topic', err);
      setError(err.response?.data?.error || 'Could not create topic');
    }
  };

  return (
    <Paper sx={{ p: 2, mb: 3 }}>
      <Typography variant="h6" gutterBottom>
        New Topic
      </Typography>
      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          sx={{ mb: 2 }}
        />
        <TextField
          fullWidth
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          multiline
          rows={3}
          sx={{ mb: 2 }}
        />
        {error && (
          <Typography color="error" variant="body2" sx={{ mb: 1 }}>
            {error}
          </Typography>
        )}
        <Button type="submit" variant="contained">
          Create
        </Button>
      </Box>
    </Paper>
  );
}
