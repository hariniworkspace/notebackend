import CoderNote from "../models/CoderNote.js";
import { updateActivity } from "../utils/activityTracker.js";
import User from "../models/User.js";

/* GET ALL NOTES */
export const getCoderNotes = async (req, res) => {
  try {
    const notes = await CoderNote.find({ userId: req.user.id }).sort({
      updatedAt: -1,
    });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* GET SINGLE NOTE */
export const getCoderNoteById = async (req, res) => {
  try {
    const note = await CoderNote.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* CREATE */
export const createCoderNote = async (req, res) => {
  try {
    const note = await CoderNote.create({
      ...req.body,
      userId: req.user.id,
    });
    const user = await User.findById(req.user.id);
await updateActivity(user);

    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* UPDATE */
export const updateCoderNote = async (req, res) => {
  try {
    const note = await CoderNote.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) return res.status(404).json({ message: "Note not found" });

    Object.assign(note, req.body);
    note.editCount += 1;

    await note.save();

    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Toggle revision flag
export const toggleRevision = async (req, res) => {
  try {
    const note = await CoderNote.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!note) return res.status(404).json({ message: "Note not found" });

    note.needsRevision = !note.needsRevision;
    note.lastRevisedAt = new Date();

    await note.save();
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: "Failed to update revision status" });
  }
};
export const getWeakTopics = async (req, res) => {
  try {
    const notes = await CoderNote.find({ userId: req.user.id });

    const scored = notes.map(note => {
      const daysPending = note.lastRevisedAt
        ? (Date.now() - new Date(note.lastRevisedAt)) / 86400000
        : 30;

      const score =
        (note.needsRevision ? 5 : 0) +
        (note.difficulty === "Hard" ? 3 : 1) +
        (note.editCount * 0.5) +
        (daysPending * 0.3);

      return { ...note.toObject(), weakScore: score };
    });

    const sorted = scored.sort((a, b) => b.weakScore - a.weakScore);

    res.json(sorted.slice(0, 10));
  } catch (error) {
    res.status(500).json({ message: "Failed to analyze weak topics" });
  }
};



/* DELETE */
export const deleteCoderNote = async (req, res) => {
  try {
    const note = await CoderNote.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });
    const user = await User.findById(req.user.id);
await updateActivity(user);

    if (!note) return res.status(404).json({ message: "Note not found" });
    res.json({ message: "Note deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
