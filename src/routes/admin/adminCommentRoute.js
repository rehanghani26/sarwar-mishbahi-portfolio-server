import express from "express";
import userProtect from "../../middleware/userProtect.js";
import adminAuthorize from "../../middleware/authorizeAdmin.js"
import { approveComment, commentStats, getAllComments, restoreComment } from "../../controllers/admin/commentAdminController.js";


const router =express.Router()

/**
 * @swagger
 * /comments/admin:
 *   get:
 *     summary: Get all comments (Admin)
 *     description: Returns all comments with pagination and filtering by status. Only accessible by admins.
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [all, approved, pending, deleted]
 *           default: all
 *         description: Filter comments by status.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of comments per page.
 *     responses:
 *       200:
 *         description: Comments retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 totalComments:
 *                   type: integer
 *                   example: 120
 *                 currentPage:
 *                   type: integer
 *                   example: 1
 *                 totalPages:
 *                   type: integer
 *                   example: 12
 *                 comments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 68654d6e2b8f8d5b7c8d1234
 *                       text:
 *                         type: string
 *                         example: This is a comment.
 *                       contentType:
 *                         type: string
 *                         example: article
 *                       contentId:
 *                         type: string
 *                         example: 68654d6e2b8f8d5b7c8d5678
 *                       isApproved:
 *                         type: boolean
 *                         example: true
 *                       isDeleted:
 *                         type: boolean
 *                         example: false
 *                       isEdited:
 *                         type: boolean
 *                         example: false
 *                       user:
 *                         type: object
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           role:
 *                             type: string
 *                           profileImage:
 *                             type: string
 *                       replyToUser:
 *                         type: object
 *                         nullable: true
 *                         properties:
 *                           _id:
 *                             type: string
 *                           name:
 *                             type: string
 *                           role:
 *                             type: string
 *                           profileImage:
 *                             type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Internal Server Error.
 */
router.get("/", userProtect, adminAuthorize, getAllComments);




/**
 * @swagger
 * /comments/{commentId}/approve:
 *   patch:
 *     summary: Approve a comment (Admin)
 *     description: Approves a pending comment. Only accessible by admins.
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment approved successfully.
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
 *                   example: Comment approved successfully.
 *                 comment:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                     text:
 *                       type: string
 *                       example: This is a comment.
 *                     contentType:
 *                       type: string
 *                       example: article
 *                     contentId:
 *                       type: string
 *                     isApproved:
 *                       type: boolean
 *                       example: true
 *                     isDeleted:
 *                       type: boolean
 *                       example: false
 *                     isEdited:
 *                       type: boolean
 *                       example: false
 *                     user:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         role:
 *                           type: string
 *                         profileImage:
 *                           type: string
 *                     replyToUser:
 *                       type: object
 *                       nullable: true
 *                       properties:
 *                         _id:
 *                           type: string
 *                         name:
 *                           type: string
 *                         role:
 *                           type: string
 *                         profileImage:
 *                           type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       400:
 *         description: Comment is already approved or has been deleted.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Comment not found.
 *       500:
 *         description: Internal Server Error.
 */
router.patch(
  "/:commentId/approve",
  userProtect,
  adminAuthorize,
  approveComment
);



/**
 * @swagger
 * /comments/{commentId}/restore:
 *   patch:
 *     summary: Restore a deleted comment (Admin)
 *     description: Restores a soft-deleted comment. Only administrators can restore comments.
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Comment ID
 *     responses:
 *       200:
 *         description: Comment restored successfully.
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
 *                   example: Comment restored successfully.
 *                 comment:
 *                   type: object
 *       400:
 *         description: Comment is not deleted.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Admin access required.
 *       404:
 *         description: Comment not found.
 *       500:
 *         description: Internal Server Error.
 */
router.patch(
  "/:commentId/restore",
  userProtect,
  adminAuthorize,
  restoreComment
);




/**
 * @swagger
 * /comments/admin/stats:
 *   get:
 *     summary: Get comment statistics (Admin)
 *     description: Returns overall statistics for comments. Only accessible by administrators.
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Comment statistics retrieved successfully.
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
 *                     totalComments:
 *                       type: integer
 *                       example: 150
 *                     approvedComments:
 *                       type: integer
 *                       example: 120
 *                     pendingComments:
 *                       type: integer
 *                       example: 20
 *                     deletedComments:
 *                       type: integer
 *                       example: 10
 *                     editedComments:
 *                       type: integer
 *                       example: 35
 *                     topLevelComments:
 *                       type: integer
 *                       example: 80
 *                     replies:
 *                       type: integer
 *                       example: 60
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: Admin access required.
 *       500:
 *         description: Internal Server Error.
 */
router.get(
  "/stats",
  userProtect,
  adminAuthorize,
  commentStats
);


export default router