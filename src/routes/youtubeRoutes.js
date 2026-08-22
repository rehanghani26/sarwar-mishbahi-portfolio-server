import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';
import {
  getAuthUrl,
  handleOAuthCallback,
  getConnectionStatus,
  disconnect,
  uploadVideo,
  getVideos,
  updateVideo,
  deleteVideo,
} from '../controllers/youtubeController.js';

const router = express.Router();

// ─── Multer — disk storage for large video files ─────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../../uploads/youtube');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024 * 1024, // 2 GB max for video
  },
});

const uploadFields = upload.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

// ─── Auth ─────────────────────────────────────────────────────────────────────
// Public — Google redirects here after OAuth consent
router.get('/oauth/callback', handleOAuthCallback);

// All other routes require JWT auth + admin role
router.use(userProtect, adminAuthorize);

router.get('/auth-url',    getAuthUrl);
router.get('/connection',  getConnectionStatus);
router.delete('/connection', disconnect);

// ─── Videos ──────────────────────────────────────────────────────────────────
router.post('/upload',       uploadFields, uploadVideo);
router.get('/videos',        getVideos);
router.put('/videos/:id',    updateVideo);
router.delete('/videos/:id', deleteVideo);

export default router;
