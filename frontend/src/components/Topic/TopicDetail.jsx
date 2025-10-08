import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Container,
  Typography,
  Box,
  Paper,
  Divider,
  Button,
  Grid,
} from '@mui/material';
import apiClient from '../../utils/apiClient';
import EntryForm from './EntryForm';
import EntryList from './EntryList';

// Simple placeholder for the curve area (replace with chart component later)
function CurvePlaceholder({ schedule }) {
  const ef = schedule?.ef ?? schedule?.ef;
  const interval = schedule?.intervalDays ?? schedule?.intervaldays;
  const next = schedule?.nextReviewAt ?? schedule?.nextreviewdate;
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6">Forgetting Curve (preview)</Typography>
      <Typography variant="body2" color="text.secondary">
        EF: {ef?.toFixed ? ef.toFixed(2) : ef} • Interval: {interval} day(s) • Next: {next ? new Date(next).toLocaleString() : '—'}
      </Typography>
      <Box sx={{ mt: 2, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fafafa', borderRadius: 1 }}>
        <Typography color="text.secondary">Chart will be placed here</Typography>
      </Box>
    </Paper>
  );
}

export default function TopicDetail() {
  const { id } = useParams();
  const [topic, setTopic] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchTopic = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get(`/api/topics/${id}`);
      const data = res.data?.data ?? res.data;
      // if your controller returns { topic, entries } inside data
      if (data.topic) {
        setTopic(data.topic);
        setEntries(data.entries || []);
      } else if (res.data?.topic) {
        setTopic(res.data.topic);
        setEntries(res.data.entries || []);
      } else {
        // fallback if API returns topic directly
        setTopic(data);
        // optionally fetch entries separately
        const entriesRes = await apiClient.get(`/api/topics/${id}/entries`);
        const entriesData = entriesRes.data?.data ?? entriesRes.data;
        setEntries(entriesData || []);
      }
    } catch (err) {
      console.error('fetchTopic error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTopic();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, refreshKey]);

  const handleEntryCreated = (returned) => {
    // returned may be { entry, topic } per your controller
    if (!returned) {
      // if API returns nothing useful, just refetch
      setRefreshKey((k) => k + 1);
      return;
    }

    const entry = returned.entry ?? returned;
    const updatedTopic = returned.topic ?? null;

    if (entry) {
      // optimistic: add to list at top
      setEntries((e) => [entry, ...e]);
    }
    if (updatedTopic) {
      setTopic(updatedTopic);
    }
  };

  const handleRefresh = () => setRefreshKey((k) => k + 1);

  return (
    <Container sx={{ py: 4 }}>
      <Button variant="text" onClick={() => window.history.back()} sx={{ mb: 2 }}>
        ← Back
      </Button>

      {loading ? (
        <Typography>Loading topic...</Typography>
      ) : !topic ? (
        <Typography color="error">Topic not found</Typography>
      ) : (
        <>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h4">{topic.title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {topic.notes || 'No notes'}
            </Typography>
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={12} md={7}>
              <CurvePlaceholder schedule={topic.schedule} />

              <Paper sx={{ p: 2, mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="h6">Study history</Typography>
                  <Button size="small" onClick={handleRefresh}>Refresh</Button>
                </Box>
                <Divider sx={{ mb: 2 }} />
                <EntryList entries={entries} />
              </Paper>
            </Grid>

            <Grid item xs={12} md={5}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Add study entry
                </Typography>
                <EntryForm topicId={id} onCreated={handleEntryCreated} />
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
}
