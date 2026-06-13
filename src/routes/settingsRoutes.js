import express from 'express';
import {
  getSettings,
  updateSettings,
  getStats
} from '../controllers/settingsController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getSettings)
  .put(protect, updateSettings);

router.route('/stats')
  .get(protect, getStats);

export default router;
