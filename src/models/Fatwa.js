import mongoose from 'mongoose';

const fatwaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Salah', 'Fasting', 'Zakat', 'Hajj & Umrah', 'Marriage', 'Divorce', 'Business', 'Family Issues', 'Education', 'General Questions'],
  },
  question: {
    type: String,
    required: true,
    trim: true,
  },
  detailedAnswer: {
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

const Fatwa = mongoose.model('Fatwa', fatwaSchema);
export default Fatwa;
