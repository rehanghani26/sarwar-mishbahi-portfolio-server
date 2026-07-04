import express from 'express';
import {
  
  
  createQuestion,
  searchQuestions,
  getQuestions,
  getQuestionBySlug,
  getMyQuestions,
  updateQuestion,
  deleteQuestion
} from '../controllers/questionController.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';
import { getMyComments } from '../controllers/commentsController.js';

const router = express.Router();

/**
 * @swagger
 * /questions/ask:
 *   post:
 *     tags:
 *       - Questions
 *     summary: Ask a new question
 *     description: Allows an authenticated user to submit a new question. The category will be assigned later by the admin, and the question will not be public until it is answered and approved.
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionTitle
 *               - detailedQuestion
 *             properties:
 *               questionTitle:
 *                 type: string
 *                 example: Is cryptocurrency halal in Islam?
 *               detailedQuestion:
 *                 type: string
 *                 example: I want to invest in Bitcoin. Is it permissible according to Islamic teachings?
 *     responses:
 *       201:
 *         description: Question submitted successfully.
 *       400:
 *         description: Validation failed or required fields are missing.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       500:
 *         description: Internal server error.
 */
router.post('/ask', userProtect, createQuestion);

/**
 * @swagger
 * /questions:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Get all public answered questions
 *     description: Retrieves a paginated list of public answered questions. Results can optionally be filtered by category.
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of questions per page.
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter questions by category.
 *         example: Prayer
 *     responses:
 *       200:
 *         description: Questions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalQuestions:
 *                   type: integer
 *                   example: 125
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 totalPages:
 *                   type: integer
 *                   example: 13
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       questionTitle:
 *                         type: string
 *                         example: Is it permissible to combine prayers while travelling?
 *                       slug:
 *                         type: string
 *                         example: is-it-permissible-to-combine-prayers-while-travelling
 *                       category:
 *                         type: string
 *                         example: Salah
 *                       answeredAt:
 *                         type: string
 *                         format: date-time
 *                       viewCount:
 *                         type: integer
 *                         example: 342
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       500:
 *         description: Internal server error.
 */
router.get("/", getQuestions);

/**
 * @swagger
 * /questions/search:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Search public answered questions
 *     description: Searches public answered questions using MongoDB text search and returns the top 5 most relevant results.
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Search keyword or phrase.
 *         example: prayer
 *     responses:
 *       200:
 *         description: Questions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalQuestions:
 *                   type: integer
 *                   example: 3
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       questionTitle:
 *                         type: string
 *                         example: Is missing Fajr prayer a major sin?
 *                       slug:
 *                         type: string
 *                         example: is-missing-fajr-prayer-a-major-sin
 *                       category:
 *                         type: string
 *                         example: Salah
 *                       answerContent:
 *                         type: string
 *                         example: Delaying or intentionally missing Fajr prayer without a valid excuse is considered sinful...
 *                       answeredAt:
 *                         type: string
 *                         format: date-time
 *                       viewCount:
 *                         type: integer
 *                         example: 245
 *       400:
 *         description: Search query is required.
 *       500:
 *         description: Internal server error.
 */
router.get("/search", searchQuestions);

/**
 * @swagger
 * /questions/my:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Get my questions
 *     description: Retrieves a paginated list of questions submitted by the authenticated user, including their current status.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         required: false
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of questions per page.
 *     responses:
 *       200:
 *         description: User questions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalQuestions:
 *                   type: integer
 *                   example: 18
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 totalPages:
 *                   type: integer
 *                   example: 2
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       questionTitle:
 *                         type: string
 *                         example: Is cryptocurrency halal?
 *                       slug:
 *                         type: string
 *                         example: is-cryptocurrency-halal
 *                       category:
 *                         type: string
 *                         example: Finance
 *                       status:
 *                         type: string
 *                         example: pending
 *                       answeredAt:
 *                         type: string
 *                         format: date-time
 *                         nullable: true
 *                       isPublic:
 *                         type: boolean
 *                         example: false
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized. Authentication required.
 *       500:
 *         description: Internal server error.
 */
router.get("/my", userProtect, getMyQuestions);



/**
 * @swagger
 * /questions/{slug}:
 *   get:
 *     tags:
 *       - Questions
 *     summary: Get a question by slug
 *     description: Retrieves a public answered question by its slug, increments its view count, and returns related questions from the same category.
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique slug of the question.
 *         example: is-it-permissible-to-combine-prayers-while-travelling
 *     responses:
 *       200:
 *         description: Question retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 question:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     questionTitle:
 *                       type: string
 *                       example: Is it permissible to combine prayers while travelling?
 *                     slug:
 *                       type: string
 *                       example: is-it-permissible-to-combine-prayers-while-travelling
 *                     detailedQuestion:
 *                       type: string
 *                       example: I am travelling for several days. Can I combine my prayers?
 *                     answerContent:
 *                       type: string
 *                       example: Yes, under certain conditions, Islam permits combining prayers during travel.
 *                     category:
 *                       type: string
 *                       example: Salah
 *                     answeredAt:
 *                       type: string
 *                       format: date-time
 *                     viewCount:
 *                       type: integer
 *                       example: 428
 *                     answeredBy:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: Mufti Sarwar Mishbahi
 *                 relatedQuestions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       questionTitle:
 *                         type: string
 *                         example: Can I shorten prayers while travelling?
 *                       slug:
 *                         type: string
 *                         example: can-i-shorten-prayers-while-travelling
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.get("/:slug", getQuestionBySlug);




/**
 * @swagger
 * /questions/{questionId}:
 *   put:
 *     tags:
 *       - Questions
 *     summary: Update a question
 *     description: Allows the owner of a pending question to update its title and detailed question. Answered, rejected, or deleted questions cannot be updated.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the question to update.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - questionTitle
 *               - detailedQuestion
 *             properties:
 *               questionTitle:
 *                 type: string
 *                 example: Is cryptocurrency investment permissible?
 *               detailedQuestion:
 *                 type: string
 *                 example: I would like to know whether investing in cryptocurrencies is allowed according to Islamic teachings.
 *     responses:
 *       200:
 *         description: Question updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Question updated successfully.
 *                 question:
 *                   type: object
 *       400:
 *         description: Validation failed, question is deleted, or only pending questions can be updated.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: You are not authorized to update this question.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.put("/:questionId", userProtect, updateQuestion);


/**
 * @swagger
 * /questions/{questionId}:
 *   delete:
 *     tags:
 *       - Questions
 *     summary: Delete a question
 *     description: Allows the owner of a pending question to soft delete it. Answered, rejected, or already deleted questions cannot be deleted.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the question to delete.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     responses:
 *       200:
 *         description: Question deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Question deleted successfully.
 *       400:
 *         description: Question is already deleted or only pending questions can be deleted.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: You are not authorized to delete this question.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.delete("/:questionId", userProtect, deleteQuestion);

export default router;
