import React, { useEffect, useState } from 'react';
import { Container, Grid, Typography, Box, Button } from '@mui/material';
import apiClient from '../../utils/apiClient';
import TopicCard from './TopicCard';
import TopicCreate from './TopicCreate';
import { useAuth } from '../../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

export default function TopicList() {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showCreate, setShowCreate] = useState(false);
    const { token, loading: authLoading } = useAuth();
    const [error, setError] = useState(null);
    const navigate = useNavigate();
    const { logout } = useAuth();

    // single fetch function used everywhere
    const fetchTopics = async () => {
        setLoading(true);
        setError(null);
        try {
            // use consistent endpoint; change '/api/topics' if your backend uses '/topics'
            const res = await apiClient.get('/api/topics');
            const data = res.data?.data ?? res.data;
            setTopics(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('fetchTopics', err);
            setError('Failed to load topics');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
         if (!authLoading && token) {
            fetchTopics();
        } else if (!authLoading && !token) {
            setTopics([]); // Clear topics when not logged in
        }
    }, [token, authLoading]);

    // optimistic delete with rollback (re-fetch on failure)
    const handleTopicDeleted = async (deletedTopicId) => {
        // keep copy to rollback if needed
        const previous = topics;
        setTopics((prev) => prev.filter((t) => (t._id || t.id) !== deletedTopicId));

        try {
            await apiClient.delete(`/api/topics/${deletedTopicId}`);
            // success — topic removed already in UI
        } catch (err) {
            console.error('Failed to delete topic', err);
            // rollback by re-fetching to be safe
            await fetchTopics();
        }
    };

    const handleCreated = (newTopic) => {
        // optimistic update: add to top
        setTopics((t) => [newTopic, ...t]);
        setShowCreate(false);
    };

    return (

        <Container sx={{ py: 4 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Your Topics</Typography>

                <Box>
                    {/* Logout button */}
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => {
                            logout();
                        }}
                        sx={{ mr: 2 }}
                    >
                        Logout
                    </Button>

                    {/* Create Topic button */}
                    <Button variant="contained" onClick={() => setShowCreate((s) => !s)}>
                        {showCreate ? 'Close' : 'Create Topic'}
                    </Button>
                </Box>
            </Box>

            {showCreate && <TopicCreate onCreated={handleCreated} />}

            {error && (
                <Typography color="error" sx={{ mb: 2 }}>
                    {error}
                </Typography>
            )}

            <Grid container spacing={2}>
                {loading ? (
                    <Typography>Loading...</Typography>
                ) : topics.length === 0 ? (
                    <Typography color="text.secondary">No topics yet — create one!</Typography>
                ) : (
                    topics.map((topic) => (
                        <Grid item xs={12} sm={6} md={4} key={topic._id || topic.id}>
                            <TopicCard topic={topic} onDelete={handleTopicDeleted} />
                        </Grid>
                    ))
                )}
            </Grid>
        </Container>

    );
}
