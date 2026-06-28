import mongoose from "mongoose";

const commentSchema = new mongoose.Schema(
  {
    // User who wrote the comment
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Which content this comment belongs to
    contentType: {
      type: String,
      enum: ["article", "book", "fatwa"],
      required: true,
    },

    // Article / Book / Fatwa ID
    contentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    // Comment text
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    // Null = Original Comment
    // ObjectId = Reply
    parentComment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
      default: null,
    },

    // Which user this reply is for
    replyToUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Admin approval
    isApproved: {
      type: Boolean,
      default: false,
    },

    // Edited comment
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
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Indexes
commentSchema.index({
  contentType: 1,
  contentId: 1,
  createdAt: -1,
});

commentSchema.index({
  parentComment: 1,
});

const Comment = mongoose.model("Comment", commentSchema);

export default Comment;