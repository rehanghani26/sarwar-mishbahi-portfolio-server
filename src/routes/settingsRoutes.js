import express from 'express';
import {
  getSettings,
  updateSettings,
  getStats
} from '../controllers/settingsController.js';
import protect from '../middleware/authMiddleware.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .get(getSettings)
  .put(userProtect,adminAuthorize, updateSettings);

router.route('/stats')
  .get(userProtect,adminAuthorize, getStats);

export default router;
