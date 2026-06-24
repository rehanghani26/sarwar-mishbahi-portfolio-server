import express from 'express';
import {
  getBooks,
  createBook,
  updateBook,
  deleteBook,
  getBookBySlug
} from '../controllers/publicationController.js';
import protect from '../middleware/authMiddleware.js';
import { setFolder } from '../middleware/setFolder.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';

const router = express.Router();

router.route('/')
  .get(getBooks)
  .post(protect,setFolder("books"),upload.fields(
    [
      {name:'coverImage',maxCount:1},
      {name:'pdf',maxCount:1}
    ]),
    uploadErrorHandler, createBook);


router.route('/slug/:slug')
      .get(getBookBySlug);

router.route('/:id')
  .put(protect,setFolder("books"),upload.fields(
    [
      {name:'coverImage',maxCount:1},
      {name:'pdf',maxCount:1}
    ]),
    uploadErrorHandler, updateBook)
  .delete(protect, deleteBook);

export default router;
