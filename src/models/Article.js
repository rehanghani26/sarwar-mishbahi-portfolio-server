import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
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
  summary: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Quran', 'Hadith', 'Fiqh', 'Aqeedah', 'Seerah', 'Islamic History', 'Family Matters', 'Education', 'Dawah', 'General Islam'],
  },
  tags: [{
    type: String,
    trim: true,
  }],
  featuredImage: {
    type: String,
    default: '',
  },
  fullContent: {
    type: String,
    required: true,
  },
  references: [{
    type: String,
    trim: true,
  }],
  publishDate: {
    type: Date,
    default: Date.now,
  },
  viewCount: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true
});

const Article = mongoose.model('Article', articleSchema);
export default Article;
