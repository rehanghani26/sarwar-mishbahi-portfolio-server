import Question from "../models/Question.js";
import {generateSlug} from "../middleware/generateSlug.js"

export const createQuestion = async (req, res) => {
  try {
    const { questionTitle, detailedQuestion } = req.body;

    // Validation
    if (!questionTitle || !detailedQuestion) {
      return res.status(400).json({
        success: false,
        message: "Question title and detailed question are required.",
      });
    }

    // Generate unique slug
    const baseSlug = generateSlug(questionTitle);


    let slug = baseSlug;
    let counter = 1;

    while (await Question.findOne({ slug })) {
      slug = `${baseSlug}-${counter++}`;
    }

    // Create question
    const question = await Question.create({
      user: req.user._id,
      questionTitle: questionTitle.trim(),
      slug,
      detailedQuestion: detailedQuestion.trim(),
    });

    const createdQuestion = await Question.findById(question._id)
      .populate("user", "name profileImage");

    return res.status(201).json({
      success: true,
      message: "Question submitted successfully.",
      question: createdQuestion,
    });
  } catch (error) {
    console.error("Create Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const searchQuestions = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || !q.trim()) {
      return res.status(400).json({
        success: false,
        message: "Search query is required.",
      });
    }

    const questions = await Question.find(
      {
        $text: {
          $search: q.trim(),
        },
        status: "answered",
        isPublic: true,
        isDeleted: false,
      },
      {
        score: { $meta: "textScore" },
      }
    )
      .select(
        "questionTitle slug category answerContent answeredAt viewCount"
      )
      .sort({
        score: { $meta: "textScore" },
      })
      .limit(5);

    return res.status(200).json({
      success: true,
      totalQuestions: questions.length,
      questions,
    });
  } catch (error) {
    console.error("Search Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const getQuestions = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const category = req.query.category;

    const filter = {
      status: "answered",
      isPublic: true,
      isDeleted: false,
    };

    if (category) {
      filter.category = category;
    }

    const skip = (page - 1) * limit;

    const totalQuestions = await Question.countDocuments(filter);

    const questions = await Question.find(filter)
      .select(
        "questionTitle slug category answeredAt viewCount createdAt"
      )
      .sort({ answeredAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      totalQuestions,
      currentPage: page,
      totalPages: Math.ceil(totalQuestions / limit),
      questions,
    });
  } catch (error) {
    console.error("Get Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const getQuestionBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const question = await Question.findOneAndUpdate(
      {
        slug,
        status: "answered",
        isPublic: true,
        isDeleted: false,
      },
      {
        $inc: { viewCount: 1 },
      },
      {
        new: true,
      }
    )
      .populate("answeredBy", "name");

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    // Related Questions
    const relatedQuestions = await Question.find({
      _id: { $ne: question._id },
      category: question.category,
      status: "answered",
      isPublic: true,
      isDeleted: false,
    })
      .select("questionTitle slug")
      .limit(5);

    return res.status(200).json({
      success: true,
      question,
      relatedQuestions,
    });

  } catch (error) {
    console.error("Get Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const getMyQuestions = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const filter = {
      user: req.user._id,
      isDeleted: false,
    };

    const totalQuestions = await Question.countDocuments(filter);

    const questions = await Question.find(filter)
      .select(
        "questionTitle slug category status answeredAt isPublic createdAt"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return res.status(200).json({
      success: true,
      totalQuestions,
      currentPage: page,
      totalPages: Math.ceil(totalQuestions / limit),
      questions,
    });
  } catch (error) {
    console.error("Get My Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const updateQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { questionTitle, detailedQuestion } = req.body;

    if (!questionTitle || !detailedQuestion) {
      return res.status(400).json({
        success: false,
        message: "Question title and detailed question are required.",
      });
    }

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    // Owner check
    if (question.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this question.",
      });
    }

    // Deleted check
    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted question cannot be updated.",
      });
    }

    // Status check
    if (question.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending questions can be updated.",
      });
    }

    // Generate unique slug if title changed
    if (question.questionTitle !== questionTitle.trim()) {
      const baseSlug = generateSlug(questionTitle);

      let slug = baseSlug;
      let counter = 1;

      while (
        await Question.findOne({
          slug,
          _id: { $ne: question._id },
        })
      ) {
        slug = `${baseSlug}-${counter++}`;
      }

      question.slug = slug;
    }

    question.questionTitle = questionTitle.trim();
    question.detailedQuestion = detailedQuestion.trim();
    question.isEdited = true;
    question.editedAt = new Date();

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Question updated successfully.",
      question,
    });
  } catch (error) {
    console.error("Update Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    // Owner check
    if (question.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this question.",
      });
    }

    // Already deleted
    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Question is already deleted.",
      });
    }

    // Only pending questions can be deleted
    if (question.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: "Only pending questions can be deleted.",
      });
    }

    question.isDeleted = true;

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Question deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};