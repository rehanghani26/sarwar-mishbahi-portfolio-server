import express from "express";

import { answerQuestion, approveQuestion, getAllQuestions, getQuestionById, permanentDeleteQuestion, publishQuestion, questionStats, rejectQuestion, restoreQuestion } from "../../controllers/admin/questionAdminController.js";
import adminAuthorize from "../../middleware/authorizeAdmin.js";
import userProtect from "../../middleware/userProtect.js";

const router =express.Router()



/**
 * @swagger
 * /admin/questions:
 *   get:
 *     tags:
 *       - Admin Questions
 *     summary: Get all questions (Admin)
 *     description: Retrieves a paginated list of questions for administrators. Supports filtering by status, category, and search keyword.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         required: false
 *         schema:
 *           type: string
 *           enum: [all, pending, approved, answered, rejected, deleted]
 *           default: all
 *         description: Filter questions by status.
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter questions by category.
 *         example: Salah
 *       - in: query
 *         name: search
 *         required: false
 *         schema:
 *           type: string
 *         description: Search questions by question title.
 *         example: zakat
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
 *                   example: 145
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 totalPages:
 *                   type: integer
 *                   example: 15
 *                 questions:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       questionTitle:
 *                         type: string
 *                         example: Is cryptocurrency halal?
 *                       detailedQuestion:
 *                         type: string
 *                       category:
 *                         type: string
 *                         example: Finance
 *                       status:
 *                         type: string
 *                         example: pending
 *                       isPublic:
 *                         type: boolean
 *                         example: false
 *                       isDeleted:
 *                         type: boolean
 *                         example: false
 *                       user:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                             example: John Doe
 *                           email:
 *                             type: string
 *                             example: john@example.com
 *                           contactPhone:
 *                             type: string
 *                             example: "+919876543210"
 *                       answeredBy:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                             example: Mufti Sarwar Mishbahi
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       500:
 *         description: Internal server error.
 */
router.get("/",
  userProtect,
  adminAuthorize,
  getAllQuestions
);


/**
 * @swagger
 * /admin/questions/stats:
 *   get:
 *     tags:
 *       - Admin Questions
 *     summary: Get question statistics
 *     description: Retrieves dashboard statistics for all questions, including counts by status and visibility.
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Question statistics retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 stats:
 *                   type: object
 *                   properties:
 *                     totalQuestions:
 *                       type: integer
 *                       example: 250
 *                     pendingQuestions:
 *                       type: integer
 *                       example: 35
 *                     approvedQuestions:
 *                       type: integer
 *                       example: 18
 *                     answeredQuestions:
 *                       type: integer
 *                       example: 160
 *                     rejectedQuestions:
 *                       type: integer
 *                       example: 12
 *                     deletedQuestions:
 *                       type: integer
 *                       example: 25
 *                     publicQuestions:
 *                       type: integer
 *                       example: 145
 *                     privateQuestions:
 *                       type: integer
 *                       example: 80
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/stats",
  userProtect,
  adminAuthorize,
  questionStats
);


/**
 * @swagger
 * /admin/questions/{questionId}:
 *   get:
 *     tags:
 *       - Admin Questions
 *     summary: Get question by ID (Admin)
 *     description: Retrieves complete details of a question by its ID, including the user who asked it and the admin/Mufti who answered it.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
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
 *                       example: Is cryptocurrency halal?
 *                     detailedQuestion:
 *                       type: string
 *                     answerContent:
 *                       type: string
 *                     category:
 *                       type: string
 *                       example: Finance
 *                     status:
 *                       type: string
 *                       example: answered
 *                     isPublic:
 *                       type: boolean
 *                     isDeleted:
 *                       type: boolean
 *                     viewCount:
 *                       type: integer
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     answeredAt:
 *                       type: string
 *                       format: date-time
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: John Doe
 *                         email:
 *                           type: string
 *                           example: john@example.com
 *                         contactPhone:
 *                           type: string
 *                           example: "+919876543210"
 *                         profileImage:
 *                           type: string
 *                           example: https://example.com/profile.jpg
 *                     answeredBy:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: Mufti Sarwar Mishbahi
 *                         role:
 *                           type: string
 *                           example: mufti
 *                         profileImage:
 *                           type: string
 *                           example: https://example.com/mufti.jpg
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.get(
  "/:questionId",
  userProtect,
  adminAuthorize,
  getQuestionById
);


/**
 * @swagger
 * /admin/questions/{questionId}/approve:
 *   patch:
 *     tags:
 *       - Admin Questions
 *     summary: Approve a question
 *     description: Approves a pending question so it can be answered by a Mufti or admin. Only questions with a status of `pending` can be approved.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     responses:
 *       200:
 *         description: Question approved successfully.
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
 *                   example: Question approved successfully.
 *                 question:
 *                   type: object
 *       400:
 *         description: Question is deleted or is not in pending status.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:questionId/approve",
  userProtect,
  adminAuthorize,
  approveQuestion
);


/**
 * @swagger
 * /admin/questions/{questionId}/reject:
 *   patch:
 *     tags:
 *       - Admin Questions
 *     summary: Reject a question
 *     description: Rejects a pending question. Only questions with a status of `pending` can be rejected.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     responses:
 *       200:
 *         description: Question rejected successfully.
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
 *                   example: Question rejected successfully.
 *                 question:
 *                   type: object
 *       400:
 *         description: Question is deleted or is not in pending status.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:questionId/reject",
  userProtect,
  adminAuthorize,
  rejectQuestion
);



/**
 * @swagger
 * /admin/questions/{questionId}/answer:
 *   patch:
 *     tags:
 *       - Admin Questions
 *     summary: Answer a question
 *     description: Allows an admin or Mufti to answer an approved question, assign a category, choose whether it is public, and mark it as answered.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *               - answerContent
 *             properties:
 *               category:
 *                 type: string
 *                 example: Salah
 *                 description: Category assigned by the admin.
 *               answerContent:
 *                 type: string
 *                 example: According to Islamic teachings, this is permissible under the following conditions...
 *               isPublic:
 *                 type: boolean
 *                 default: true
 *                 example: true
 *                 description: Whether the answered question should be visible to the public.
 *     responses:
 *       200:
 *         description: Question answered successfully.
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
 *                   example: Question answered successfully.
 *                 question:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     questionTitle:
 *                       type: string
 *                     detailedQuestion:
 *                       type: string
 *                     category:
 *                       type: string
 *                     answerContent:
 *                       type: string
 *                     status:
 *                       type: string
 *                       example: answered
 *                     isPublic:
 *                       type: boolean
 *                       example: true
 *                     answeredAt:
 *                       type: string
 *                       format: date-time
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: John Doe
 *                         email:
 *                           type: string
 *                           example: john@example.com
 *                         contactPhone:
 *                           type: string
 *                           example: "+919876543210"
 *                     answeredBy:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                           example: Mufti Sarwar Mishbahi
 *                         role:
 *                           type: string
 *                           example: admin
 *       400:
 *         description: Validation failed, question is deleted, or question is not approved.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:questionId/answer",
  userProtect,
  adminAuthorize,
  answerQuestion
);

/**
 * @swagger
 * /admin/questions/{questionId}/restore:
 *   patch:
 *     tags:
 *       - Admin Questions
 *     summary: Restore a deleted question
 *     description: Restores a soft-deleted question by setting `isDeleted` to `false`. Only deleted questions can be restored.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the deleted question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     responses:
 *       200:
 *         description: Question restored successfully.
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
 *                   example: Question restored successfully.
 *                 question:
 *                   type: object
 *       400:
 *         description: Question is not deleted.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:questionId/restore",
  userProtect,
  adminAuthorize,
  restoreQuestion
);


/**
 * @swagger
 * /admin/questions/{questionId}/permanent:
 *   delete:
 *     tags:
 *       - Admin Questions
 *     summary: Permanently delete a question
 *     description: Permanently removes a question from the database. This action cannot be undone.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     responses:
 *       200:
 *         description: Question permanently deleted successfully.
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
 *                   example: Question permanently deleted successfully.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.delete(
  "/:questionId/permanent",
  userProtect,
  adminAuthorize,
  permanentDeleteQuestion
);

/**
 * @swagger
 * /admin/questions/{questionId}/publish:
 *   patch:
 *     tags:
 *       - Admin Questions
 *     summary: Publish or unpublish a question
 *     description: Changes the public visibility of an answered question. Set `isPublic` to `true` to publish the question or `false` to unpublish it.
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the question.
 *         example: 6864f5d5d8d6b2c3f4a5b6c7
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isPublic
 *             properties:
 *               isPublic:
 *                 type: boolean
 *                 example: true
 *                 description: Set to `true` to publish the question or `false` to unpublish it.
 *     responses:
 *       200:
 *         description: Question visibility updated successfully.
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
 *                   example: Question published successfully.
 *                 question:
 *                   type: object
 *       400:
 *         description: Invalid request, question is deleted, or question is not answered.
 *       401:
 *         description: Unauthorized. Authentication required.
 *       403:
 *         description: Forbidden. Admin access required.
 *       404:
 *         description: Question not found.
 *       500:
 *         description: Internal server error.
 */
router.patch(
  "/:questionId/publish",
  userProtect,
  adminAuthorize,
  publishQuestion
);





export default router