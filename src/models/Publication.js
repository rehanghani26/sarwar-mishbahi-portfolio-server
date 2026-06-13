import mongoose from 'mongoose';

const publicationSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Quran Studies', 'Hadith', 'Fiqh', 'Aqeedah', 'Seerah', 'Islamic History', 'Fatwa Collections', 'Research Papers'],
  },
  language: {
    type: String,
    required: true,
    default: 'English',
  },
  author: {
    type: String,
    required: true,
  },
  publicationDate: {
    type: Date,
    default: Date.now,
  },
  googleDriveLink: {
    type: String,
    required: true,
    trim: true,
  }
}, {
  timestamps: true
});

const Publication = mongoose.model('Publication', publicationSchema);
export default Publication;
