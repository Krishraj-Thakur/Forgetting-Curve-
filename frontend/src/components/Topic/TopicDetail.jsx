import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Typography,
  Box,
  Paper,
  Divider,
  Button,
  Grid,
  CircularProgress,
} from "@mui/material";
import apiClient from "../../utils/apiClient";
import EntryForm from "./EntryForm";
import EntryList from "./EntryList";

// Simple placeholder for the curve area (replace with chart component later)
function CurvePlaceholder({ schedule }) {
  const ef = schedule?.ef;
  const interval = schedule?.intervalDays;
  const next = schedule?.nextReviewAt;
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6">Forgetting Curve (preview)</Typography>
      <Typography variant="body2" color="text.secondary">
        EF: {ef?.toFixed ? ef.toFixed(2) : ef} • Interval: {interval} day(s) •
        Next: {next ? new Date(next).toLocaleString() : "—"}
      </Typography>
      <Box
        sx={{
          mt: 2,
          height: 160,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: "#fafafa",
          borderRadius: 1,
        }}
      >
        <Typography color="text.secondary">
          Chart will be placed here
        </Typography>
      </Box>
    </Paper>
  );
}

export default function TopicDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [topic, setTopic] = useState(null);
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const fetchTopic = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/api/topics/${id}`);
        const data = res.data?.data ?? res.data;

        // ✅ backend returns { success, data: { topic, entries } }
        if (data.topic) {
          setTopic(data.topic);
          setEntries(data.entries || []);
        } else if (data._id) {
          // if backend sends topic directly
          setTopic(data);
        } else {
          console.error("Unexpected API response:", data);
        }
      } catch (err) {
        console.error("Failed to load topic:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchTopic();
  }, [id, refreshKey]);

  const handleEntryCreated = (returned) => {
    if (!returned) {
      setRefreshKey((k) => k + 1);
      return;
    }

    const entry = returned.entry ?? returned;
    const updatedTopic = returned.topic ?? null;

    if (entry) {
      setEntries((e) => [entry, ...e]);
    }
    if (updatedTopic) {
      setTopic(updatedTopic);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "70vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!topic) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography color="error" variant="h6">
          Topic not found or failed to load.
        </Typography>
        <Button onClick={() => navigate(-1)}>← Back</Button>
      </Container>
    );
  }

  return (
    <Container sx={{ py: 4 }}>
      <Button variant="text" onClick={() => navigate(-1)} sx={{ mb: 2 }}>
        ← Back
      </Button>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">{topic.title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {topic.notes || "No notes"}
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <CurvePlaceholder schedule={topic.schedule} />

          <Paper sx={{ p: 2, mb: 2 }}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              mb={1}
            >
              <Typography variant="h6">Study history</Typography>
              <Button size="small" onClick={() => setRefreshKey((k) => k + 1)}>
                Refresh
              </Button>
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
    </Container>
  );
}
