import express from 'express';
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  getBookBySlug
} from '../controllers/publicationController.js';
import { setFolder } from '../middleware/setFolder.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();


/**
 * @swagger
 * /publications:
 *   get:
 *     summary: Get all books
 *     tags:
 *       - Publications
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
 *           example: Books
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: Tafseer
 *     responses:
 *       200:
 *         description: Books fetched successfully
 */
router.get('/', getBooks);


/**
 * @swagger
 * /publications:
 *   post:
 *     summary: Create a new book
 *     tags:
 *       - Publications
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
 *               - coverImage
 *               - pdf
 *             properties:
 *               title:
 *                 type: string
 *                 example: Faizan-e-Munazara
 *               summary:
 *                 type: string
 *                 example: Introduction of the book.
 *               category:
 *                 type: string
 *                 example: Books
 *               author:
 *                 type: string
 *                 example: Mufti Faizan Sarwar Mishbahi
 *               blanguage:
 *                 type: string
 *                 example: ur
 *               pageCount:
 *                 type: integer
 *                 example: 250
 *               tags:
 *                 type: string
 *                 example: islam,fiqh,book
 *               references:
 *                 type: string
 *                 example: Quran,Sahih Bukhari
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Book created successfully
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
  setFolder("books"),
  upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  createBook
);


/**
 * @swagger
 * /publications/slug/{slug}:
 *   get:
 *     summary: Get book by slug
 *     tags:
 *       - Publications
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: faizan-e-munazara
 *     responses:
 *       200:
 *         description: Book fetched successfully
 *       404:
 *         description: Book not found
 */

router.get('/slug/:slug', getBookBySlug);


/**
 * @swagger
 * /publications/{id}:
 *   put:
 *     summary: Update book
 *     tags:
 *       - Publications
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
 *               author:
 *                 type: string
 *               blanguage:
 *                 type: string
 *               pageCount:
 *                 type: integer
 *               tags:
 *                 type: string
 *               references:
 *                 type: string
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               isPublished:
 *                 type: boolean
 *               coverImage:
 *                 type: string
 *                 format: binary
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Book updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Book not found
 */

router.put(
  '/:id',
  userProtect,
  adminAuthorize,
  setFolder("books"),
  upload.fields([
    { name: 'coverImage', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  updateBook
);


/**
 * @swagger
 * /publications/{id}:
 *   delete:
 *     summary: Delete book
 *     tags:
 *       - Publications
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
 *         description: Book removed successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Book not found
 */

router.delete(
  '/:id',
  userProtect,
  adminAuthorize,
  deleteBook
);

export default router;