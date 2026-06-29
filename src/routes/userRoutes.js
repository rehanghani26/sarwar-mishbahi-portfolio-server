import express from "express";
import { createUser, deleteMyAccount, getCurrentUser, loginUser, logoutUser, updateMyProfile } from "../controllers/userController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import { uploadErrorHandler } from "../middleware/uploadErrorHandler.js";
import { setFolder } from "../middleware/setFolder.js";

const router = express.Router();

// Register User
router.post("/register", createUser);

// Login User
router.post("/login", loginUser);

router.get("/me", protect, getCurrentUser);

// Logout User
router.post("/logout", protect, logoutUser);

router.put(
  "/update_profile",
  protect,
  setFolder("users profile"),
  upload.single("profileImage"),
  uploadErrorHandler,
  updateMyProfile
);


router.delete(
  "/me",
  protect,
  deleteMyAccount

)

export default router;