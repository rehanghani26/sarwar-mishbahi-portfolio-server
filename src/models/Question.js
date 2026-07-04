import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    // User who asked the question
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Admin selects category
    category: {
      type: String,
      enum: [
        "Salah",
        "Fasting",
        "Zakat",
        "Hajj & Umrah",
        "Marriage",
        "Divorce",
        "Business",
        "Family Issues",
        "Education",
        "Aqidah",
        "Quran",
        "Hadith",
        "General",
      ],
      default: null,
      index: true,
    },

    // Question title
    questionTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    // SEO-friendly URL
    slug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      index: true,
    },

    // Complete question
    detailedQuestion: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000,
    },

    // Mufti Sahab's answer
    answerContent: {
      type: String,
      default: "",
      trim: true,
    },

    // Who answered the question
    answeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // When answered
    answeredAt: {
      type: Date,
      default: null,
    },

    // Question status
    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "answered",
        "rejected",
      ],
      default: "pending",
      index: true,
    },

    // Publish on website
    isPublic: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Edit tracking
    isEdited: {
      type: Boolean,
      default: false,
    },

    editedAt: {
      type: Date,
      default: null,
    },

    // Soft delete
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },

    // Number of views
    viewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

/* ==========================
   Indexes
========================== */

// Admin Dashboard
questionSchema.index({
  status: 1,
  isDeleted: 1,
  createdAt: -1,
});

// Category + Status
questionSchema.index({
  category: 1,
  status: 1,
});

// User Questions
questionSchema.index({
  user: 1,
  createdAt: -1,
});

// Public Questions
questionSchema.index({
  status: 1,
  isPublic: 1,
  isDeleted: 1,
});

// Full-text Search
questionSchema.index({
  questionTitle: "text",
  detailedQuestion: "text",
  answerContent: "text",
});

const Question = mongoose.model("Question", questionSchema);

export default Question;