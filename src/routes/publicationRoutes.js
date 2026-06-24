import express from 'express';
import {
  getPublications,
  createBook,
  updatePublication,
  deletePublication
} from '../controllers/publicationController.js';
import protect from '../middleware/authMiddleware.js';
import { setFolder } from '../middleware/setFolder.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';

const router = express.Router();

router.route('/')
  .get(getPublications)
  .post(protect,setFolder("books"),upload.fields(
    [
      {name:'thumbnail',maxCount:1},
      {name:'pdf',maxCount:1}
    ]),
    uploadErrorHandler, createBook);

router.route('/:id')
  .put(protect, updatePublication)
  .delete(protect, deletePublication);

export default router;
