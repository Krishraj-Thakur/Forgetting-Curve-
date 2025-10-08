import React from 'react';
import {
  List,
  ListItem,
  ListItemText,
  Divider,
  Typography,
  Box,
  Chip
} from '@mui/material';

export default function EntryList({ entries = [] }) {
  if (!entries || entries.length === 0) {
    return (
      <Typography color="text.secondary">
        No entries yet — add your first study session.
      </Typography>
    );
  }

  return (
    <List>
      {entries.map((entry) => (
        <React.Fragment key={entry._id || entry.id}>
          <ListItem alignItems="flex-start">
            <ListItemText
              // primary as inline element to avoid block-level nesting issues
              primary={
                <Box display="flex" alignItems="center" gap={2}>
                  <Typography variant="subtitle1" component="span">
                    {entry.notes ? entry.notes.slice(0, 60) : `Quality ${entry.quality}`}
                  </Typography>
                  <Chip label={`Q: ${entry.quality}`} size="small" />
                </Box>
              }

              // secondary rendered as a div so it can contain Box/divs safely
              secondary={
                <Box component="div">
                  <Typography variant="body2" component="div" color="text.secondary">
                    {entry.notes || 'No notes'}
                  </Typography>

                  <Box component="div" sx={{ mt: 1 }}>
                    <Typography variant="caption" component="div" color="text.secondary">
                      {entry.timeSpent ? `${entry.timeSpent} min • ` : ''}
                      {entry.reviewedAt
                        ? new Date(entry.reviewedAt).toLocaleString()
                        : entry.reviewedate
                        ? new Date(entry.reviewedate).toLocaleString()
                        : ''}
                    </Typography>
                  </Box>
                </Box>
              }

              // also safe to force ListItemText's secondary wrapper to div (redundant here but explicit)
              secondaryTypographyProps={{ component: 'div' }}
            />
          </ListItem>

          <Divider component="li" />
        </React.Fragment>
      ))}
    </List>
  );
}
