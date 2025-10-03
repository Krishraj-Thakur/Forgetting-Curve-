// routes/topics.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authmiddleware');
const {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic
} = require('../controller/topicController');

// All topic routes are protected
router.use(auth);

router.get('/', getTopics);
router.post('/', createTopic);
router.get('/:id', getTopicById);
router.put('/:id', updateTopic);
router.delete('/:id', deleteTopic);

module.exports = router;
