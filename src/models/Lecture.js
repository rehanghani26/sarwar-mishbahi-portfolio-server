import mongoose from 'mongoose';

const lectureSchema = new mongoose.Schema({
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
    enum: ['YouTube Videos', 'Facebook Videos', 'Audio Lectures', 'Bayan Recordings'],
  },
  videoUrl: {
    type: String,
    required: true,
    trim: true,
  },
  thumbnail: {
    type: String,
    default: '',
  },
  publishDate: {
    type: Date,
    default: Date.now,
  }
}, {
  timestamps: true
});

const Lecture = mongoose.model('Lecture', lectureSchema);
export default Lecture;
