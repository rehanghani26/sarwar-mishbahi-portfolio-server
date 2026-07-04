import Question from "../../models/Question.js";


// Here's a production-ready getAllQuestions controller for the admin panel. It supports:

// ✅ Pagination
// ✅ Status filter (all, pending, approved, answered, rejected, deleted)
// ✅ Category filter
// ✅ Search by question title
// ✅ User details


// Purpose	API
// All questions	GET /api/admin/questions
// Pending	GET /api/admin/questions?status=pending
// Approved	GET /api/admin/questions?status=approved
// Answered	GET /api/admin/questions?status=answered
// Rejected	GET /api/admin/questions?status=rejected
// Deleted	GET /api/admin/questions?status=deleted
// By category	GET /api/admin/questions?category=Salah
// Search	GET /api/admin/questions?search=zakat
// Pagination	GET /api/admin/questions?page=2&limit=10
// Pending + Pagination	GET /api/admin/questions?status=pending&page=2&limit=10
// Answered + Category	GET /api/admin/questions?status=answered&category=Zakat
// Search + Status	GET /api/admin/questions?status=answered&search=prayer
// Search + Category	GET /api/admin/questions?category=Marriage&search=divorce
// Search + Status + Category	GET /api/admin/questions?status=answered&category=Business&search=loan
// Everything together	GET /api/admin/questions?status=answered&category=Business&search=loan&page=1&limit=20
export const getAllQuestions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status = "all",
      category,
      search,
    } = req.query;

    const filter = {};

    // Status Filter
    switch (status) {
      case "pending":
        filter.status = "pending";
        filter.isDeleted = false;
        break;

      case "approved":
        filter.status = "approved";
        filter.isDeleted = false;
        break;

      case "answered":
        filter.status = "answered";
        filter.isDeleted = false;
        break;

      case "rejected":
        filter.status = "rejected";
        filter.isDeleted = false;
        break;

      case "deleted":
        filter.isDeleted = true;
        break;

      case "all":
      default:
        filter.isDeleted = false;
        break;
    }

    // Category Filter
    if (category) {
      filter.category = category;
    }

    // Search
    if (search) {
      filter.questionTitle = {
        $regex: search,
        $options: "i",
      };
    }

    const skip = (Number(page) - 1) * Number(limit);

    const totalQuestions = await Question.countDocuments(filter);

    const questions = await Question.find(filter)
      .populate("user", "name email contactPhone")
      .populate("answeredBy", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    return res.status(200).json({
      success: true,
      totalQuestions,
      currentPage: Number(page),
      totalPages: Math.ceil(totalQuestions / Number(limit)),
      questions,
    });

  } catch (error) {
    console.error("Get All Questions Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const getQuestionById = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId)
      .populate("user", "name email contactPhone profileImage")
      .populate("answeredBy", "name role profileImage");

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    return res.status(200).json({
      success: true,
      question,
    });

  } catch (error) {
    console.error("Get Question By Id Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


export const approveQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted question cannot be approved.",
      });
    }

    if (question.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Only pending questions can be approved. Current status: ${question.status}`,
      });
    }

    question.status = "approved";

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Question approved successfully.",
      question,
    });
  } catch (error) {
    console.error("Approve Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const rejectQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted question cannot be rejected.",
      });
    }

    if (question.status !== "pending") {
      return res.status(400).json({
        success: false,
        message: `Only pending questions can be rejected. Current status: ${question.status}`,
      });
    }

    question.status = "rejected";

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Question rejected successfully.",
      question,
    });
  } catch (error) {
    console.error("Reject Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



// Find the question.
// Ensure it exists.
// Ensure it isn't deleted.
// Ensure it has been approved.
// Select the category.
// Write the answer.
// Set answeredBy.
// Set answeredAt.
// Set isPublic.
//Change status to answered.



export const answerQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const {
      category,
      answerContent,
      isPublic,
    } = req.body;

    // Validation
    if (!category || !answerContent) {
      return res.status(400).json({
        success: false,
        message: "Category and answer are required.",
      });
    }

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted question cannot be answered.",
      });
    }

    if (question.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved questions can be answered.",
      });
    }

    question.category = category;
    question.answerContent = answerContent.trim();
    question.answeredBy = req.user._id;
    question.answeredAt = new Date();
    question.isPublic = Boolean(isPublic);
    question.status = "answered";

    await question.save();

    const updatedQuestion = await Question.findById(question._id)
      .populate("user", "name email contactPhone")
      .populate("answeredBy", "name role");

    return res.status(200).json({
      success: true,
      message: "Question answered successfully.",
      question: updatedQuestion,
    });

  } catch (error) {
    console.error("Answer Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};




export const restoreQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    if (!question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Question is not deleted.",
      });
    }

    question.isDeleted = false;

    await question.save();

    return res.status(200).json({
      success: true,
      message: "Question restored successfully.",
      question,
    });
  } catch (error) {
    console.error("Restore Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};



export const permanentDeleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    await Question.findByIdAndDelete(questionId);

    return res.status(200).json({
      success: true,
      message: "Question permanently deleted successfully.",
    });

  } catch (error) {
    console.error("Permanent Delete Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};




export const publishQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const { isPublic } = req.body;

    if (typeof isPublic !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isPublic must be true or false.",
      });
    }

    const question = await Question.findById(questionId);

    if (!question) {
      return res.status(404).json({
        success: false,
        message: "Question not found.",
      });
    }

    if (question.isDeleted) {
      return res.status(400).json({
        success: false,
        message: "Deleted question cannot be published.",
      });
    }

    if (question.status !== "answered") {
      return res.status(400).json({
        success: false,
        message: "Only answered questions can be published.",
      });
    }

    question.isPublic = isPublic;

    await question.save();

    return res.status(200).json({
      success: true,
      message: isPublic
        ? "Question published successfully."
        : "Question unpublished successfully.",
      question,
    });
  } catch (error) {
    console.error("Publish Question Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};

export const questionStats = async (req, res) => {
  try {
    const [
      totalQuestions,
      pendingQuestions,
      approvedQuestions,
      answeredQuestions,
      rejectedQuestions,
      deletedQuestions,
      publicQuestions,
      privateQuestions,
    ] = await Promise.all([
      Question.countDocuments(),
      Question.countDocuments({
        status: "pending",
        isDeleted: false,
      }),
      Question.countDocuments({
        status: "approved",
        isDeleted: false,
      }),
      Question.countDocuments({
        status: "answered",
        isDeleted: false,
      }),
      Question.countDocuments({
        status: "rejected",
        isDeleted: false,
      }),
      Question.countDocuments({
        isDeleted: true,
      }),
      Question.countDocuments({
        isPublic: true,
        isDeleted: false,
      }),
      Question.countDocuments({
        isPublic: false,
        isDeleted: false,
      }),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalQuestions,
        pendingQuestions,
        approvedQuestions,
        answeredQuestions,
        rejectedQuestions,
        deletedQuestions,
        publicQuestions,
        privateQuestions,
      },
    });
  } catch (error) {
    console.error("Question Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error.",
    });
  }
};


