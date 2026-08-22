import mongoose from 'mongoose';

const youtubeConnectionSchema = new mongoose.Schema(
  {
    accessToken:      { type: String, required: true },
    refreshToken:     { type: String },
    channelId:        { type: String, required: true },
    channelName:      { type: String, required: true },
    channelThumbnail: { type: String, default: '' },
    subscriberCount:  { type: String, default: '0' },
    lastSyncedAt:     { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Only one document should ever exist (singleton pattern)
const YoutubeConnection = mongoose.model('YoutubeConnection', youtubeConnectionSchema);

export default YoutubeConnection;
