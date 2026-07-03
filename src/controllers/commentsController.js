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



export const updateComment = async (req, res) => {
  try {
    const { commentId } = req.params;
    const { text } = req.body;

    // Validate text
    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment text is required.",
      });
    }

    // Find comment
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    // Prevent editing deleted comments
    if (comment.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "This comment has been deleted.",
      });
    }

    // Only owner or admin can edit
    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to edit this comment.",
      });
    }

    // Update comment
    comment.text = text.trim();
    comment.isEdited = true;
    comment.editedAt = new Date();

    // Optional:
    // If you want edited comments to require approval again,
    // uncomment the next line.
    // comment.isApproved = false;

    await comment.save();

    const updatedComment = await Comment.findById(comment._id)
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role profileImage");

    return res.status(200).json({
      success: true,
      message: "Comment updated successfully.",
      comment: updatedComment,
    });
  } catch (error) {
    console.error("Update Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};




export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    // Prevent deleting an already deleted comment
    if (comment.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Comment has already been deleted.",
      });
    }

    // Only owner or admin can delete
    const isOwner = comment.user.toString() === req.user._id.toString();
    const isAdmin = req.user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this comment.",
      });
    }

    // Soft delete
    comment.isDeleted = true;

    await comment.save();

    return res.status(200).json({
      success: true,
      message: "Comment deleted successfully.",
    });

  } catch (error) {
    console.error("Delete Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const getMyComments = async (req, res) => {
  try {
    const comments = await Comment.find({
      user: req.user._id,
      isDeleted: false,
    })
      .populate("replyToUser", "name role profileImage")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalComments: comments.length,
      comments,
    });
  } catch (error) {
    console.error("Get My Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};