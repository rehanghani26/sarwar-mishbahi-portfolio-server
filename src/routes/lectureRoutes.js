import express from 'express';
import {
  getLectures,
  createLecture,
  updateLecture,
  deleteLecture
} from '../controllers/lectureController.js';
import protect from '../middleware/authMiddleware.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .get(getLectures)
  .post(userProtect,adminAuthorize, createLecture);

router.route('/:id')
  .put(userProtect,adminAuthorize, updateLecture)
  .delete(userProtect,adminAuthorize, deleteLecture);

export default router;
