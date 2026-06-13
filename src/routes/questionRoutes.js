import express from 'express';
import {
  askQuestion,
  getPublicQuestions,
  getPublicQuestionById,
  getAdminQuestions,
  answerQuestion,
  deleteQuestion
} from '../controllers/questionController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.post('/ask', askQuestion);
router.get('/public', getPublicQuestions);
router.get('/public/:id', getPublicQuestionById);

// Admin-only routes
router.route('/')
  .get(protect, getAdminQuestions);

router.route('/answer/:id')
  .put(protect, answerQuestion);

router.route('/:id')
  .delete(protect, deleteQuestion);

export default router;
