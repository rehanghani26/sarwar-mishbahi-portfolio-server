import mongoose from 'mongoose';

const youtubeVideoSchema = new mongoose.Schema(
  {
    youtubeId:    { type: String, required: true, unique: true },
    title:        { type: String, required: true, trim: true },
    description:  { type: String, default: '' },
    tags:         [{ type: String }],
    thumbnailUrl: { type: String, default: '' },
    viewCount:    { type: String, default: '0' },
    uploadedAt:   { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const YoutubeVideo = mongoose.model('YoutubeVideo', youtubeVideoSchema);

export default YoutubeVideo;
