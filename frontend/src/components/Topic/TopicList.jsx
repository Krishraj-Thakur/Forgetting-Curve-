import React, { useEffect, useState } from 'react';
import { Container, Grid, Typography, Box, Button } from '@mui/material';
import apiClient from '../../utils/apiClient';
import TopicCard from './TopicCard';
import TopicCreate from './TopicCreate';
import { useAuth } from '../../context/AuthContext';


export default function TopicList() {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreate, setShowCreate] = useState(false);
    const { token } = useAuth();
    const [error, setError] = useState(null);


    const fetchTopics = async () => {
        setLoading(true);
        try {
            const res = await apiClient.get('/topics');
            // If your API wraps in { success, data }, adjust accordingly:
            const data = res.data?.data ?? res.data;
            setTopics(data);
        } catch (err) {
            console.error('fetchTopics', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) return;
        const fetchTopics = async () => {
    try {
      const res = await apiClient.get('/api/topics');
      setTopics(res.data?.data || res.data);
    } catch (err) {
      console.error('Failed to load topics:', err);
    }
  };
        fetchTopics();
    }, [token]);

    const handleCreated = (newTopic) => {
        // optimistic update: add to top
        setTopics((t) => [newTopic, ...t]);
        setShowCreate(false);
    };

    return (
        <Container sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Your Topics</Typography>
                <Button variant="contained" onClick={() => setShowCreate((s) => !s)}>
                    {showCreate ? 'Close' : 'Create Topic'}
                </Button>
            </Box>

            {showCreate && <TopicCreate onCreated={handleCreated} />}

            <Grid container spacing={2}>
                {loading ? (
                    <Typography>Loading...</Typography>
                ) : topics.length === 0 ? (
                    <Typography color="text.secondary">No topics yet — create one!</Typography>
                ) : (
                    topics.map((topic) => (
                        <Grid item xs={12} sm={6} md={4} key={topic._id || topic.id}>
                            <TopicCard topic={topic} />
                        </Grid>
                    ))
                )}
            </Grid>
        </Container>
    );
}
