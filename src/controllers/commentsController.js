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