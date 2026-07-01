
import express from "express";
import { createComment,getComments } from "../controllers/commentsController.js";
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


export default router;