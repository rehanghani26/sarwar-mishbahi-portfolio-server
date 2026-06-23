import express from 'express';
import upload from '../middleware/upload.js';

const router = express.Router();

router.post(
  '/',
  (req, res, next) => {
    req.folder = 'articles';
    next();
  },
  upload.fields([
    { name: 'thumbnail', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
  ]),
  (req, res) => {

    res.json({
      imageUrl: req.files.thumbnail[0].path,
      pdfUrl: req.files.pdf[0].path
    });
  }
);

export default router;