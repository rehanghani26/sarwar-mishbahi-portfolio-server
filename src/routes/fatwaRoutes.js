import express from 'express';
import {
  getFatwas,
  getFatwaById,
  createFatwa,
  updateFatwa,
  deleteFatwa
} from '../controllers/fatwaController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getFatwas)
  .post(protect, createFatwa);

router.route('/:id')
  .get(getFatwaById)
  .put(protect, updateFatwa)
  .delete(protect, deleteFatwa);

export default router;
