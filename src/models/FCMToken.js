import mongoose from "mongoose";

const fcmTokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    token: {
      type: String,
      required: [true, "FCM token is required."],
      unique: true,
      trim: true,
    },

    platform: {
      type: String,
      default: "web",
      trim: true,
    },

    device: {
      browser: {
        type: String,
        default: null,
      },

      version: {
        type: String,
        default: null,
      },

      os: {
        type: String,
        default: null,
      },

      platform: {
        type: String,
        default: null,
      },

      source: {
        type: String,
        default: null,
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Fast lookup when sending personal notifications
fcmTokenSchema.index({ user: 1, isActive: 1 });

// Fast lookup for general notifications
fcmTokenSchema.index({ isActive: 1 });

export default mongoose.model("FCMToken", fcmTokenSchema);