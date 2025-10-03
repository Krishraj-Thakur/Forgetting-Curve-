// controllers/topicController.js
const mongoose = require('mongoose');
const Topic = require('../models/Topic');
const StudyEntry = require('../models/StudyEntry');

// GET /topics
const getTopics = async (req, res) => {
  try {
    const userId = req.user.id;
    const { due, tag, limit = 50, page = 1 } = req.query;

    const filter = { user: userId };

    if (due === 'true' || due === true) {
      filter['schedule.nextReviewAt'] = { $lte: new Date() };
    }
    if (tag) {
      filter.tags = tag;
    }

    const perPage = Math.max(1, Math.min(200, parseInt(limit, 10)));
    const skip = (Math.max(1, parseInt(page, 10)) - 1) * perPage;

    const topics = await Topic.find(filter)
      .select('_id title notes tags schedule.updatedAt schedule.ef schedule.repetitions schedule.intervalDays schedule.nextReviewAt updatedAt')
      .sort({ 'schedule.nextReviewAt': 1, updatedAt: -1 })
      .skip(skip)
      .limit(perPage)
      .lean();

    return res.json({ success: true, data: topics });
  } catch (err) {
    console.error('getTopics error', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// GET /topics/:id
const getTopicById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid topic id' });
    }

    const topic = await Topic.findOne({ _id: id, user: userId }).lean();
    if (!topic) return res.status(404).json({ success: false, error: 'Topic not found' });

    

    // load recent entries (default last 100)
    const entries = await StudyEntry.find({ topic: id, user: userId })
      .select('reviewedAt quality timeSpent notes ef intervalDays')
      .sort({ reviewedAt: -1 })
      .limit(100)
      .lean();

    return res.json({ success: true, data: { topic, entries } });
  } catch (err) {
    console.error('getTopicById error', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// POST /topics
const createTopic = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, notes = '', tags = [] } = req.body;

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ success: false, error: 'Title is required' });
    }

    const topic = new Topic({
      user: userId,
      title: title.trim(),
      notes: notes || '',
      tags: Array.isArray(tags) ? tags : [],
      schedule: {
        ef: 2.5,
        repetitions: 0,
        intervalDays: 1,
        nextReviewAt: new Date() // due immediately; change if you want +1 day
      }
    });

    await topic.save();
    return res.status(201).json({ success: true, data: topic });
  } catch (err) {
    console.error('createTopic error', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// PUT /topics/:id
const updateTopic = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { title, notes, tags } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid topic id' });
    }

    const topic = await Topic.findOne({ _id: id, user: userId });
    if (!topic) return res.status(404).json({ success: false, error: 'Topic not found' });

    if (title && typeof title === 'string' && title.trim()) topic.title = title.trim();
    if (typeof notes === 'string') topic.notes = notes;
    if (Array.isArray(tags)) topic.tags = tags;

    await topic.save();
    return res.json({ success: true, data: topic });
  } catch (err) {
    console.error('updateTopic error', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

// DELETE /topics/:id
const deleteTopic = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, error: 'Invalid topic id' });
    }

    const topic = await Topic.findOneAndDelete({ _id: id, user: userId });
    if (!topic) return res.status(404).json({ success: false, error: 'Topic not found' });

    // cascade-delete entries for this topic
    await StudyEntry.deleteMany({ topic: id, user: userId });

    return res.json({ success: true, data: { message: 'Topic and its entries deleted' } });
  } catch (err) {
    console.error('deleteTopic error', err);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};




module.exports = {
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic
};
