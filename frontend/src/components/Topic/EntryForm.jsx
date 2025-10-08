import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Typography,
  Stack
} from '@mui/material';
import apiClient from '../../utils/apiClient';

const qualityOptions = [
  { value: 5, label: 'Perfect (5)' },
  { value: 4, label: 'Good (4)' },
  { value: 3, label: 'Okay (3)' },
  { value: 2, label: 'Hard (2)' },
  { value: 1, label: 'Fail (1)' },
  { value: 0, label: 'Complete blackout (0)' },
];

export default function EntryForm({ topicId, entry = null, onCreated, onUpdated, onCancel }) {
  // If `entry` is provided, this form is in "edit" mode
  const isEdit = Boolean(entry);

  const [quality, setQuality] = useState(entry?.quality ?? 4);
  const [timeSpent, setTimeSpent] = useState(entry?.timeSpent ?? '');
  const [notes, setNotes] = useState(entry?.notes ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Keep local state in sync when `entry` changes (useful if parent loads entry async)
  useEffect(() => {
    setQuality(entry?.quality ?? 4);
    setTimeSpent(entry?.timeSpent ?? '');
    setNotes(entry?.notes ?? '');
  }, [entry]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (quality === null || quality === undefined) {
      setError('Please choose a quality rating');
      setLoading(false);
      return;
    }

    try {
      const payload = {
        quality,
        timeSpent: timeSpent ? Number(timeSpent) : undefined,
        notes: notes || undefined,
      };

      let returned;
      if (isEdit) {
        // Update existing entry (PUT)
        // NOTE: backend update handler must accept and apply these fields.
        const res = await apiClient.put(`/api/entries/${entry._id}`, payload);
        returned = res.data?.data ?? res.data;
        if (onUpdated) onUpdated(returned);
      } else {
        // Create new entry (POST)
        const res = await apiClient.post(`/api/entries/topics/${topicId}/entries`, payload);
        returned = res.data?.data ?? res.data;
        if (onCreated) onCreated(returned);
        // reset form after create
        setQuality(4);
        setTimeSpent('');
        setNotes('');
      }
    } catch (err) {
      console.error('entry form error', err);
      setError(
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Failed to save entry'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <TextField
        select
        label="Quality"
        value={quality}
        onChange={(e) => setQuality(Number(e.target.value))}
        fullWidth
        sx={{ mb: 2 }}
      >
        {qualityOptions.map((o) => (
          <MenuItem key={o.value} value={o.value}>
            {o.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        label="Time spent (minutes)"
        value={timeSpent}
        onChange={(e) => setTimeSpent(e.target.value.replace(/[^\d]/g, ''))}
        fullWidth
        sx={{ mb: 2 }}
      />

      <TextField
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        fullWidth
        multiline
        rows={4}
        sx={{ mb: 2 }}
      />

      {error && (
        <Typography color="error" variant="body2" sx={{ mb: 1 }}>
          {error}
        </Typography>
      )}

      <Stack direction="row" spacing={2}>
        <Button type="submit" variant="contained" disabled={loading}>
          {loading ? (isEdit ? 'Updating…' : 'Saving…') : (isEdit ? 'Update entry' : 'Save entry')}
        </Button>

        {isEdit && (
          <Button variant="outlined" onClick={() => { if (onCancel) onCancel(); }}>
            Cancel
          </Button>
        )}
      </Stack>
    </Box>
  );
}

