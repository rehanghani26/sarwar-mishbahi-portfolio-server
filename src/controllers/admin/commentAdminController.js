import Comment from "../../models/Comment.js";

export const getAllComments = async (req, res) => {
  try {
    const {
      status = "all",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    switch (status) {
      case "approved":
        filter.isApproved = true;
        filter.isDeleted = false;
        break;

      case "pending":
        filter.isApproved = false;
        filter.isDeleted = false;
        break;

      case "deleted":
        filter.isDeleted = true;
        break;

      case "all":
      default:
        break;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const totalComments = await Comment.countDocuments(filter);

    const comments = await Comment.find(filter)
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role profileImage")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      totalComments,
      currentPage: Number(page),
      totalPages: Math.ceil(totalComments / Number(limit)),
      comments,
    });
  } catch (error) {
    console.error("Get All Comments Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};





export const approveComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (comment.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted comments cannot be approved.",
      });
    }

    if (comment.isApproved) {
      return res.status(400).json({
        success: false,
        message: "Comment is already approved.",
      });
    }

    comment.isApproved = true;
    await comment.save();

    const approvedComment = await Comment.findById(comment._id)
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role profileImage");

    return res.status(200).json({
      success: true,
      message: "Comment approved successfully.",
      comment: approvedComment,
    });
  } catch (error) {
    console.error("Approve Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const restoreComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Comment not found.",
      });
    }

    if (!comment.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Comment is not deleted.",
      });
    }

    comment.isDeleted = false;

    // Optional:
    // If you want restored comments to require approval again,
    // uncomment the next line.
    // comment.isApproved = false;

    await comment.save();

    const restoredComment = await Comment.findById(comment._id)
      .populate("user", "name role profileImage")
      .populate("replyToUser", "name role profileImage");

    return res.status(200).json({
      success: true,
      message: "Comment restored successfully.",
      comment: restoredComment,
    });
  } catch (error) {
    console.error("Restore Comment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const commentStats = async (req, res) => {
  try {
    const [
      totalComments,
      approvedComments,
      pendingComments,
      deletedComments,
      editedComments,
      topLevelComments,
      replies,
    ] = await Promise.all([
      Comment.countDocuments(),
      Comment.countDocuments({
        isApproved: true,
        isDeleted: false,
      }),
      Comment.countDocuments({
        isApproved: false,
        isDeleted: false,
      }),
      Comment.countDocuments({
        isDeleted: true,
      }),
      Comment.countDocuments({
        isEdited: true,
      }),
      Comment.countDocuments({
        parentComment: null,
        isDeleted: false,
      }),
      Comment.countDocuments({
        parentComment: { $ne: null },
        isDeleted: false,
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalComments,
        approvedComments,
        pendingComments,
        deletedComments,
        editedComments,
        topLevelComments,
        replies,
      },
    });
  } catch (error) {
    console.error("Comment Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};