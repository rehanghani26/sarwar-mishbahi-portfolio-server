import Question from '../models/Question.js';

// @desc    Submit a new question from visitor
// @route   POST /api/questions/ask
// @access  Public
export const askQuestion = async (req, res) => {
  const { fullName, email, phoneNumber, category, questionTitle, detailedQuestion } = req.body;

  try {
    const question = new Question({
      fullName,
      email,
      phoneNumber: phoneNumber || '',
      category,
      questionTitle,
      detailedQuestion,
      status: 'pending',
      isPublic: false
    });

    const submittedQuestion = await question.save();
    res.status(201).json({
      message: 'Your question has been submitted successfully. It will be reviewed by the scholar.',
      question: submittedQuestion
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all public answered questions
// @route   GET /api/questions/public
// @access  Public
export const getPublicQuestions = async (req, res) => {
  try {
    const pageSize = parseInt(req.query.limit) || 6;
    const page = parseInt(req.query.page) || 1;
    const category = req.query.category || '';
    const search = req.query.search || '';

    const query = { status: 'answered', isPublic: true };

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { questionTitle: { $regex: search, $options: 'i' } },
        { detailedQuestion: { $regex: search, $options: 'i' } },
        { answerContent: { $regex: search, $options: 'i' } }
      ];
    }

    const count = await Question.countDocuments(query);
    const questions = await Question.find(query)
      .sort({ answeredAt: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      questions,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get public answered question by ID
// @route   GET /api/questions/public/:id
// @access  Public
export const getPublicQuestionById = async (req, res) => {
  try {
    const question = await Question.findOne({
      _id: req.params.id,
      status: 'answered',
      isPublic: true
    });

    if (question) {
      question.viewCount += 1;
      await question.save();

      // Find related public questions
      const related = await Question.find({
        category: question.category,
        status: 'answered',
        isPublic: true,
        _id: { $ne: question._id }
      })
        .limit(3)
        .select('questionTitle category answeredAt');

      res.json({ question, related });
    } else {
      res.status(404).json({ message: 'Answered question not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all questions (pending & answered)
// @route   GET /api/questions
// @access  Private (Admin)
export const getAdminQuestions = async (req, res) => {
  try {
    const questions = await Question.find({}).sort({ createdAt: -1 });
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Answer and publish/unpublish a question
// @route   PUT /api/questions/answer/:id
// @access  Private (Admin)
export const answerQuestion = async (req, res) => {
  const { answerContent, isPublic, videoUrl } = req.body;

  try {
    const question = await Question.findById(req.params.id);

    if (question) {
      question.answerContent = answerContent !== undefined ? answerContent : question.answerContent;
      question.isPublic = isPublic !== undefined ? isPublic : question.isPublic;
      question.videoUrl = videoUrl !== undefined ? videoUrl : (question.videoUrl || '');
      
      if (answerContent) {
        question.status = 'answered';
        question.answeredAt = question.answeredAt || Date.now();
      } else {
        question.status = 'pending';
        question.answeredAt = undefined;
      }

      const updatedQuestion = await question.save();
      res.json(updatedQuestion);
    } else {
      res.status(404).json({ message: 'Question not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a question
// @route   DELETE /api/questions/:id
// @access  Private (Admin)
export const deleteQuestion = async (req, res) => {
  try {
    const result = await Question.deleteOne({ _id: req.params.id });

    if (result.deletedCount > 0) {
      res.json({ message: 'Question removed' });
    } else {
      res.status(404).json({ message: 'Question not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
