const express = require('express');
const router = express.Router();
const { createStudyEntry, getEntriesForTopic, updateStudyEntry, deleteStudyEntry } = require('../controller/entryController');
const authMiddleware = require('../middleware/authmiddleware'); // to protect routes

router.post('/topics/:topicId/entries', authMiddleware, createStudyEntry);
router.get('/topics/:topicId/entries', authMiddleware, getEntriesForTopic);
router.put('/entries/:id', authMiddleware, updateStudyEntry);     // optional
router.delete('/entries/:id', authMiddleware, deleteStudyEntry); // optional

module.exports = router;
