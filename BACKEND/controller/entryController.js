const StudyEntry = require("../models/StudyEntry");
const Topic = require("../models/Topic");

// SM-2 algorithm helper
function updateSchedule(oldEF, repetitions, intervalDays, quality) {
  let newEF = oldEF;
  let newRepetitions = repetitions;
  let newInterval = intervalDays;

  if (quality < 3) {
    // Failure → reset
    newRepetitions = 0;
    newInterval = 1;
  } else {
    if (newRepetitions === 0) {
      newInterval = 1;
    } else if (newRepetitions === 1) {
      newInterval = 6;
    } else {
      newInterval = Math.round(newInterval * newEF);
    }
    newRepetitions++;
  }

  // EF recalculation
  newEF =
    newEF +
    (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEF < 1.3) newEF = 1.3;

  const nextReviewDate = new Date();
  nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

  return { newEF, newRepetitions, newInterval, nextReviewDate };
}

// Create new study entry
exports.createStudyEntry = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { quality, notes, timeSpent } = req.body;
    const userId = req.user.id; // from auth middleware

    // find topic
    const topic = await Topic.findOne({ _id: topicId, user: userId });
    if (!topic) {
      return res.status(404).json({ message: "Topic not found" });
    }

    // update schedule with SM-2
    const { newEF, newRepetitions, newInterval, nextReviewDate } =
      updateSchedule(
        topic.schedule.ef,
        topic.schedule.repetitions,
        topic.schedule.intervaldays,
        quality
      );

    // create study entry
    const entry = new StudyEntry({
      user: userId,
      topic: topicId,
      quality,
      notes,
      ef: newEF,
      intervaldays: newInterval,
      timeSpent,
      reviewedate: new Date(),
    });
    await entry.save();

    // update topic schedule
    topic.schedule.ef = newEF;
    topic.schedule.repetitions = newRepetitions;
    topic.schedule.intervaldays = newInterval;
    topic.schedule.nextreviewdate = nextReviewDate;
    topic.updatedat = new Date();
    await topic.save();

    res.status(201).json({ entry, topic });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all entries for a topic
exports.getEntriesForTopic = async (req, res) => {
  try {
    const { topicId } = req.params;
    const userId = req.user.id;

    const entries = await StudyEntry.find({
      user: userId,
      topic: topicId,
    }).sort({ reviewedate: 1 });

    res.json(entries);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// (Optional) Update entry
exports.updateStudyEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { notes } = req.body;
    const userId = req.user.id;

    const entry = await StudyEntry.findOneAndUpdate(
      { _id: id, user: userId },
      { notes },
      { new: true }
    );

    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    res.json(entry);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// (Optional) Delete entry
exports.deleteStudyEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const deleted = await StudyEntry.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!deleted) {
      return res.status(404).json({ message: "Entry not found" });
    }

    res.json({ message: "Entry deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
