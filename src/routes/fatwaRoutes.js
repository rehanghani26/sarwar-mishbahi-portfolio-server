import express from 'express';
import {
  getFatwas,
  getFatwaBySlug,
  createFatwa,
  updateFatwa,
  deleteFatwa
} from '../controllers/fatwaController.js';
import { setFolder } from '../middleware/setFolder.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();


/**
 * @swagger
 * /fatwas:
 *   get:
 *     summary: Get all fatwas
 *     tags:
 *       - Fatwas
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
 *           example: namaz
 *     responses:
 *       200:
 *         description: Fatwas fetched successfully
 */

router.get('/', getFatwas);


/**
 * @swagger
 * /fatwas:
 *   post:
 *     summary: Create a new fatwa
 *     tags:
 *       - Fatwas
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
 *               - category
 *               - question
 *               - summary
 *               - pdf
 *             properties:
 *               title:
 *                 type: string
 *                 example: Is Zakat compulsory?
 *               category:
 *                 type: string
 *                 example: Fiqh
 *               question:
 *                 type: string
 *                 example: What is the ruling of Zakat?
 *               summary:
 *                 type: string
 *                 example: Complete answer regarding Zakat.
 *               tags:
 *                 type: string
 *                 example: zakat,islam,charity
 *               references:
 *                 type: string
 *                 example: Quran,Sahih Muslim
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Fatwa created successfully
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
  setFolder("fatwas"),
  upload.fields([
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  createFatwa
);


/**
 * @swagger
 * /fatwas/slug/{slug}:
 *   get:
 *     summary: Get fatwa by slug
 *     tags:
 *       - Fatwas
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: is-zakat-compulsory
 *     responses:
 *       200:
 *         description: Fatwa fetched successfully
 *       404:
 *         description: Fatwa not found
 */

router.get('/slug/:slug', getFatwaBySlug);


/**
 * @swagger
 * /fatwas/{id}:
 *   put:
 *     summary: Update fatwa
 *     tags:
 *       - Fatwas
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
 *               category:
 *                 type: string
 *               question:
 *                 type: string
 *               summary:
 *                 type: string
 *               tags:
 *                 type: string
 *               references:
 *                 type: string
 *               publishDate:
 *                 type: string
 *                 format: date-time
 *               pdf:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Fatwa updated successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Fatwa not found
 */

router.put(
  '/:id',
  userProtect,
  adminAuthorize,
  setFolder("fatwas"),
  upload.fields([
    { name: 'pdf', maxCount: 1 }
  ]),
  uploadErrorHandler,
  updateFatwa
);


/**
 * @swagger
 * /fatwas/{id}:
 *   delete:
 *     summary: Delete fatwa
 *     tags:
 *       - Fatwas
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
 *         description: Fatwa removed successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: Fatwa not found
 */

router.delete(
  '/:id',
  userProtect,
  adminAuthorize,
  deleteFatwa
);

export default router;