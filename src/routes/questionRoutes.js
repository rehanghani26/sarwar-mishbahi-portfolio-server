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
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

// Public routes
router.post('/ask', askQuestion);
router.get('/public', getPublicQuestions);
router.get('/public/:id', getPublicQuestionById);

// Admin-only routes
router.route('/')
  .get(userProtect,adminAuthorize, getAdminQuestions);

router.route('/answer/:id')
  .put(userProtect,adminAuthorize, answerQuestion);

router.route('/:id')
  .delete(userProtect,adminAuthorize, deleteQuestion);

export default router;
