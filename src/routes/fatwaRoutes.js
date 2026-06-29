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
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .get(getFatwas)
  .post(userProtect,adminAuthorize,setFolder("fatwas"), upload.fields(
      [
        {name:'pdf',maxCount:1}
      ]),
      uploadErrorHandler,
      createFatwa);

router.route('/slug/:slug')
  .get(getFatwaBySlug);

router.route('/:id')
  .put(userProtect,adminAuthorize, setFolder("fatwas"),
  upload.fields(
      [
        {name:'pdf',maxCount:1}
      ]),
      uploadErrorHandler,updateFatwa)
  .delete(userProtect,adminAuthorize, deleteFatwa);

export default router;
