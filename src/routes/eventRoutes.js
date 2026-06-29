import express from 'express';
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent
} from '../controllers/eventController.js';
import protect from '../middleware/authMiddleware.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .get(getEvents)
  .post(userProtect,adminAuthorize, createEvent);

router.route('/:id')
  .put(userProtect,adminAuthorize, updateEvent)
  .delete(userProtect,adminAuthorize, deleteEvent);

export default router;
