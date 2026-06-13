import express from 'express';
import {
  getLectures,
  createLecture,
  updateLecture,
  deleteLecture
} from '../controllers/lectureController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getLectures)
  .post(protect, createLecture);

router.route('/:id')
  .put(protect, updateLecture)
  .delete(protect, deleteLecture);

export default router;
