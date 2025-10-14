import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  CardActions,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useNavigate } from 'react-router-dom';

export default function TopicCard({ topic, onDelete }) {
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const id = topic._id || topic.id;
  const next = topic?.schedule?.nextReviewAt ?? topic?.schedule?.nextreviewdate ?? null;
  const ef = topic?.schedule?.ef ?? topic?.schedule?.ef;

  const handleDeleteConfirmed = () => {
    setConfirmOpen(false);
    if (onDelete) onDelete(id);
  };

  return (
    <>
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
          <Button size="small" onClick={() => navigate(`/topics/${id}`)}>
            View
          </Button>

          <IconButton
            size="small"
            onClick={() => setConfirmOpen(true)}
            aria-label="delete topic"
            color="error"
            sx={{ marginLeft: 'auto' }}
          >
            <DeleteIcon />
          </IconButton>
        </CardActions>
      </Card>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Delete topic?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{topic.title}</strong>? This will remove all study entries for this topic.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button color="error" onClick={handleDeleteConfirmed}>Delete</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
