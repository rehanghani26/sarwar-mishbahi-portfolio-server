import express from 'express';
import {
  submitContactMessage,
  getContactMessages,
  markContactMessageRead,
  deleteContactMessage
} from '../controllers/contactController.js';
import protect from '../middleware/authMiddleware.js';
import userProtect from '../middleware/userProtect.js';
import adminAuthorize from '../middleware/authorizeAdmin.js';

const router = express.Router();

router.route('/')
  .post(submitContactMessage)
  .get(userProtect,adminAuthorize, getContactMessages);

router.route('/:id')
  .put(userProtect,adminAuthorize, markContactMessageRead)
  .delete(userProtect,adminAuthorize, deleteContactMessage);

export default router;
