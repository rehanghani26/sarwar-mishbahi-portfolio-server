import mongoose from "mongoose";
import Comment from "../models/Comment.js";

export const createComment = async (req, res) => {
  try {
    const {
      contentType,
      contentId,
      text,
      parentComment,
      replyToUser,
    } = req.body;


    // Validate required fields
    if (!contentType || !contentId || !text) {
      return res.status(400).json({
        success: false,
        message: "Content type, content ID, and comment text are required.",
      });
    }

    // Validate content type
    const allowedContentTypes = ["article", "book", "fatwa"];

    if (!allowedContentTypes.includes(contentType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid content type.",
      });
    }

    // If this is a reply, verify parent comment exists
    if (parentComment) {
      const parent = await Comment.findById(parentComment);

      if (!parent) {
        return res.status(404).json({
          success: false,
          message: "Parent comment not found.",
        });
      }
    }

    // Create comment
    const comment = await Comment.create({
      user: req.user._id,
      contentType,
      contentId,
      text: text.trim(),
      parentComment: parentComment || null,
      replyToUser: replyToUser || null,
    });

    // Populate user information
    const createdComment = await Comment.findById(comment._id)
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role");

    return res.status(201).json({
      success: true,
      message: "Comment created successfully.",
      data: createdComment,
    });
  } catch (error) {
    console.error("Create Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const getComments = async (req, res) => {
  try {
    const { contentType, contentId } = req.params;

    // Total comments (Top-level + Replies)
    const totalComments = await Comment.countDocuments({
      contentType,
      contentId: new mongoose.Types.ObjectId(contentId),
      isApproved: true,
      isDeleted: false,
    });

    // Fetch top-level comments
    const comments = await Comment.find({
      contentType,
      contentId: new mongoose.Types.ObjectId(contentId),
      parentComment: null,
      isApproved: true,
      isDeleted: false,
    })
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role profileImage")
      .sort({ createdAt: -1 });

    // Fetch replies for every top-level comment
    const commentsWithReplies = await Promise.all(
      comments.map(async (comment) => {
        const replies = await Comment.find({
          parentComment: comment._id,
          isApproved: true,
          isDeleted: false,
        })
          .populate("user", "name role profileImage")
          .populate("replyToUser", "name role profileImage")
          .sort({ createdAt: 1 });

        return {
          ...comment.toObject(),
          replies,
          repliesCount: replies.length,
        };
      })
    );

    return res.status(200).json({
      success: true,
      totalComments,                    // Total comments including replies
      totalTopLevelComments: comments.length,
      comments: commentsWithReplies,
    });
  } catch (error) {
    console.error("Get Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      error: error.message,
    });
  }
};