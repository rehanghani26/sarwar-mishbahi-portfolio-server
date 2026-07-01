import express from 'express';
import {
  getArticles,
  getArticleBySlug,
  createArticle,
  updateArticle,
  deleteArticle
} from '../controllers/articleController.js';

import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';
import { setFolder } from '../middleware/setFolder.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

/**
 * @swagger
 * /articles:
 *   get:
 *     summary: Get all articles
 *     tags:
 *       - Articles
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 6
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           example: Fiqh
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: zakat
 *     responses:
 *       200:
 *         description: Articles fetched successfully
 */
router.get('/', getArticles);

/**
 * @swagger
 * /articles:
 *   post:
 *     summary: Create a new article
 *     tags:
 *       - Articles
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - summary
 *               - category
 *               - thumbnail
 *               - pdf
 *             properties:
 *               title:
 *                 type: string
 *                 example: What is Zakat?
 *               summary:
 *                 type: string
 *                 example: Complete guide about Zakat.
 *               category:
 *                 type: string
 *                 example: Fiqh
 *               tags:
 *                 type: string
 *                 example: zakat,islam,charity
 *               references:
 *                 type: string
 *                 example: Quran,Sahih Bukhari
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Article created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */
router.post(
  '/',
  userProtect,
  adminAuthorize,
  setFolder('articles'),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  createArticle
);

/**
 * @swagger
 * /articles/slug/{slug}:
 *   get:
 *     summary: Get article by slug
 *     tags:
 *       - Articles
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: what-is-zakat
 *     responses:
 *       200:
 *         description: Article fetched successfully
 *       404:
 *         description: Article not found
 */
router.get('/slug/:slug', getArticleBySlug);

/**
 * @swagger
 * /articles/{id}:
 *   put:
 *     summary: Update article
 *     tags:
 *       - Articles
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               summary:
 *                 type: string
 *               category:
 *                 type: string
 *               tags:
 *                 type: string
 *               references:
 *                 type: string
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               thumbnail:
 *                 type: string
 *                 format: binary
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Article updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Article not found
 */
router.put(
  '/:id',
  userProtect,
  adminAuthorize,
  setFolder('articles'),
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  updateArticle
);

/**
 * @swagger
 * /articles/{id}:
 *   delete:
 *     summary: Delete article
 *     tags:
 *       - Articles
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Article deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Article not found
 */
router.delete(
  '/:id',
  userProtect,
  adminAuthorize,
  deleteArticle
);

export default router;