import express from 'express';
import {
  getPublications,
  createPublication,
  updatePublication,
  deletePublication
} from '../controllers/publicationController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getPublications)
  .post(protect, createPublication);

router.route('/:id')
  .put(protect, updatePublication)
  .delete(protect, deletePublication);

export default router;
