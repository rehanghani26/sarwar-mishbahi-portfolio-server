import express from 'express';
import {
  getFatwas,
  getFatwaBySlug,
  createFatwa,
  updateFatwa,
  deleteFatwa
} from '../controllers/fatwaController.js';
import protect from '../middleware/authMiddleware.js';
import { setFolder } from '../middleware/setFolder.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';

const router = express.Router();

router.route('/')
  .get(getFatwas)
  .post(protect,setFolder("fatwas"), upload.fields(
      [
        {name:'pdf',maxCount:1}
      ]),
      uploadErrorHandler,
      createFatwa);

router.route('/slug/:slug')
  .get(getFatwaBySlug);

router.route('/:id')
  .put(protect, setFolder("fatwas"),
  upload.fields(
      [
        {name:'pdf',maxCount:1}
      ]),
      uploadErrorHandler,updateFatwa)
  .delete(protect, deleteFatwa);

export default router;
