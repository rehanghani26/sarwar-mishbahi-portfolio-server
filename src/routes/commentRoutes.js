
import express from "express";
import { createComment,deleteComment,getComments, getMyComments, updateComment } from "../controllers/commentsController.js";
import userProtect from "../middleware/userProtect.js";

const router=express.Router()


/**
 * @swagger
 * /comments:
 *   post:
 *     summary: Create a new comment or reply
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - contentType
 *               - contentId
 *               - text
 *             properties:
 *               contentType:
 *                 type: string
 *                 enum:
 *                   - article
 *                   - book
 *                   - fatwa
 *                 example: article
 *               contentId:
 *                 type: string
 *                 example: 685e5f3a2f12ab1234567890
 *               text:
 *                 type: string
 *                 example: Very informative article.
 *               parentComment:
 *                 type: string
 *                 nullable: true
 *                 example: 685e5f3a2f12ab1234567891
 *               replyToUser:
 *                 type: string
 *                 nullable: true
 *                 example: 685e5f3a2f12ab1234567892
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Parent comment not found
 */
router.post("/",userProtect,createComment)

/**
 * @swagger
 * /comments/{contentType}/{contentId}:
 *   get:
 *     summary: Get comments of a content
 *     tags:
 *       - Comments
 *     parameters:
 *       - in: path
 *         name: contentType
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - article
 *             - book
 *             - fatwa
 *         example: article
 *       - in: path
 *         name: contentId
 *         required: true
 *         schema:
 *           type: string
 *         example: 685e5f3a2f12ab1234567890
 *     responses:
 *       200:
 *         description: Comments fetched successfully
 *       500:
 *         description: Internal server error
 */
router.get("/:contentType/:contentId", getComments);


/**
 * @swagger
 * /comments/{commentId}:
 *   put:
 *     summary: Update a comment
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
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - text
 *             properties:
 *               text:
 *                 type: string
 *                 example: This is my updated comment.
 *     responses:
 *       200:
 *         description: Comment updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Comment not found
 *       500:
 *         description: Internal server error
 */
router.put("/:commentId", userProtect, updateComment);



/**
 * @swagger
 * /comments/{commentId}:
 *   delete:
 *     summary: Delete a comment (Soft Delete)
 *     description: Allows the comment owner or an admin to soft delete a comment.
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
 *         description: Comment deleted successfully.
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
 *                   example: Comment deleted successfully.
 *       400:
 *         description: Comment has already been deleted.
 *       401:
 *         description: Unauthorized.
 *       403:
 *         description: User is not authorized to delete this comment.
 *       404:
 *         description: Comment not found.
 *       500:
 *         description: Internal Server Error.
 */
router.delete("/:commentId", userProtect, deleteComment);



/**
 * @swagger
 * /comments/my:
 *   get:
 *     summary: Get logged-in user's comments
 *     description: Returns all non-deleted comments created by the authenticated user.
 *     tags:
 *       - Comments
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User comments retrieved successfully.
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
 *                   example: 5
 *                 comments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         example: 68654d6e2b8f8d5b7c8d1234
 *                       contentType:
 *                         type: string
 *                         example: article
 *                       contentId:
 *                         type: string
 *                         example: 68654d6e2b8f8d5b7c8d5678
 *                       text:
 *                         type: string
 *                         example: This is my comment.
 *                       isApproved:
 *                         type: boolean
 *                         example: true
 *                       isEdited:
 *                         type: boolean
 *                         example: false
 *                       parentComment:
 *                         type: string
 *                         nullable: true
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
 *       500:
 *         description: Internal Server Error.
 */
router.get("/my", userProtect, getMyComments);




export default router;