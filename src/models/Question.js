import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
  },
  phoneNumber: {
    type: String,
    trim: true,
    default: '',
  },
  category: {
    type: String,
    required: true,
    enum: ['Salah', 'Fasting', 'Zakat', 'Hajj & Umrah', 'Marriage', 'Divorce', 'Business', 'Family Issues', 'Education', 'General Questions'],
  },
  questionTitle: {
    type: String,
    required: true,
    trim: true,
  },
  detailedQuestion: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['pending', 'answered'],
    default: 'pending',
  },
  answerContent: {
    type: String,
    default: '',
  },
  answeredAt: {
    type: Date,
  },
  isPublic: {
    type: Boolean,
    default: false,
  },
  videoUrl: {
    type: String,
    default: '',
  },
  viewCount: {
    type: Number,
    default: 0,
  }
}, {
  timestamps: true
});

const Question = mongoose.model('Question', questionSchema);
export default Question;
