import mongoose from 'mongoose';

const fatwaSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,

    },

    question: {
      type: String,
      required: true,
      trim: true,
    },

    summary: {
      type: String,
      required: true,
      trim: true,
    },

    pdf: {
      url: {
        type: String,
        required: true,
      },
      public_id: {
        type: String,
        required: true,
      },
    },

    tags: [
      {
        type: String,
        trim: true,
      },
    ],

    references: [
      {
        type: String,
        trim: true,
      },
    ],

    publishDate: {
      type: Date,
      default: Date.now,
    },

    viewCount: {
      type: Number,
      default: 0,
    },

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Search
fatwaSchema.index({
  title: 'text',
  question: 'text',
  summary: 'text',
  tags: 'text',
});

// Most viewed fatwas
fatwaSchema.index({
  viewCount: -1,
});

const Fatwa = mongoose.model('Fatwa', fatwaSchema);

export default Fatwa;