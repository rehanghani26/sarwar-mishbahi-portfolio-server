import express from 'express';
import {
  getArticles,
  getArticleBySlug,
  createArticle,
  updateArticle,
  deleteArticle
} from '../controllers/articleController.js';
import upload from '../middleware/upload.js';
import { uploadErrorHandler } from '../middleware/uploadErrorHandler.js';
import {setFolder} from '../middleware/setFolder.js'
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .get(getArticles)
  .post(userProtect,adminAuthorize,
    setFolder("articles"),
    upload.fields(
    [
      {name:'thumbnail',maxCount:1},
      {name:'pdf',maxCount:1}
    ]),
    uploadErrorHandler,
     createArticle);

router.route('/slug/:slug')
  .get(getArticleBySlug);

router.route('/:id')
  .put(userProtect,adminAuthorize, 
   setFolder("articles"),
    
    upload.fields(
    [
      {name:'thumbnail',maxCount:1},
      {name:'pdf',maxCount:1}
    ]),updateArticle)
  .delete(userProtect,adminAuthorize, deleteArticle);

export default router;
