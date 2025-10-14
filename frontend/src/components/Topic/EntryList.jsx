import React, { useState } from "react";
import {
  List,
  ListItem,
  ListItemText,
  Divider,
  Typography,
  Box,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

function formatDate(entry) {
  if (!entry) return "";
  // try multiple date field names your backend might use
  const d =
    entry.reviewedAt ||
    entry.reviewed_at ||
    entry.reviewedate ||
    entry.reviewDate ||
    entry.createdAt ||
    entry.created_at ||
    entry.date ||
    null;
  if (!d) return "";
  const dateObj = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(dateObj.getTime())) return "";
  return dateObj.toLocaleString();
}

export default function EntryList({ entries = [], onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  // Defensive: ensure entries is an array and remove falsy items
  const safeEntries = Array.isArray(entries) ? entries.filter(Boolean) : [];

  if (safeEntries.length === 0) {
    return (
      <Typography color="text.secondary">
        No entries yet — add your first study session.
      </Typography>
    );
  }

  const openConfirm = (entry) => {
    setToDelete(entry);
    setConfirmOpen(true);
  };

  const closeConfirm = () => {
    setToDelete(null);
    setConfirmOpen(false);
  };

  const handleConfirmDelete = () => {
    if (toDelete && onDelete) {
      onDelete(toDelete._id || toDelete.id);
    }
    closeConfirm();
  };

  return (
    <>
      <List>
        {safeEntries.map((entry) => (
          <React.Fragment key={entry._id || entry.id}>
            <ListItem
              alignItems="flex-start"
              secondaryAction={
                <IconButton
                  edge="end"
                  aria-label="delete"
                  size="small"
                  onClick={() => openConfirm(entry)}
                >
                  <DeleteIcon />
                </IconButton>
              }
            >
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={2}>
                    <Typography variant="subtitle1" component="span">
                      {entry?.notes
                        ? entry.notes.slice(0, 60)
                        : `Quality ${entry?.quality ?? entry?.score ?? ""}`}
                    </Typography>
                    <Chip
                      label={`Q: ${entry?.quality ?? entry?.score ?? "-"}`}
                      size="small"
                    />
                  </Box>
                }
                secondary={
                  <Box component="div">
                    <Typography
                      variant="body2"
                      component="div"
                      color="text.secondary"
                    >
                      {entry?.notes || "No notes"}
                    </Typography>

                    <Box component="div" sx={{ mt: 1 }}>
                      <Typography
                        variant="caption"
                        component="div"
                        color="text.secondary"
                      >
                        {entry?.timeSpent ? `${entry.timeSpent} min • ` : ""}
                        {formatDate(entry)}
                      </Typography>
                    </Box>
                  </Box>
                }
                secondaryTypographyProps={{ component: "div" }}
              />
            </ListItem>

            <Divider component="li" />
          </React.Fragment>
        ))}
      </List>

      <Dialog open={confirmOpen} onClose={closeConfirm}>
        <DialogTitle>Delete entry?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this study entry?
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {toDelete?.notes
                ? toDelete.notes.slice(0, 200)
                : `Quality: ${toDelete?.quality ?? toDelete?.score ?? "-"}`}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              sx={{ mt: 1 }}
            >
              {formatDate(toDelete)}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={closeConfirm}>Cancel</Button>
          <Button color="error" onClick={handleConfirmDelete}>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
