import React from 'react';
import { Card, CardContent, Typography, CardActions, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export default function TopicCard({ topic }) {
  const navigate = useNavigate();
  const next = topic?.schedule?.nextReviewAt ?? topic?.schedule?.nextreviewdate ?? null;
  const ef = topic?.schedule?.ef ?? topic?.schedule?.ef;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6">{topic.title}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {topic.notes?.slice(0, 120) || 'No notes'}
        </Typography>

        <Typography variant="caption" display="block" sx={{ mt: 2 }}>
          EF: {ef?.toFixed ? ef.toFixed(2) : ef} • Next: {next ? new Date(next).toLocaleDateString() : '—'}
        </Typography>
      </CardContent>
      <CardActions>
        <Button size="small" onClick={() => navigate(`/topics/${topic._id || topic.id}`)}>
          View
        </Button>
      </CardActions>
    </Card>
  );
}
