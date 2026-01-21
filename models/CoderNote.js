import mongoose from "mongoose";

const coderNoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: String,
    content: String,
    difficulty: String,
    tags: [String],

    // ✅ New fields
    leetcodeLink: {
      type: String,
      default: "",
    },

    youtubeLink: {
      type: String,
      default: "",
    },

    needsRevision: {
      type: Boolean,
      default: false,
    },

    editCount: {
      type: Number,
      default: 0,
    },

    lastRevisedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model("CoderNote", coderNoteSchema);
