import express from "express";
import { createUser, deleteMyAccount, getCurrentUser, loginUser, logoutUser, updateMyProfile } from "../controllers/userController.js";
import protect from "../middleware/authMiddleware.js";
import upload from "../middleware/upload.js";
import { uploadErrorHandler } from "../middleware/uploadErrorHandler.js";
import { setFolder } from "../middleware/setFolder.js";
import userProtect from "../middleware/userProtect.js";

const router = express.Router();

// Register User
router.post("/register", createUser);

// Login User
router.post("/login", loginUser);

router.get("/me", userProtect, getCurrentUser);

// Logout User
router.post("/logout", userProtect, logoutUser);

router.put(
  "/update_profile",
  userProtect,
  setFolder("users profile"),
  upload.single("profileImage"),
  uploadErrorHandler,
  updateMyProfile
);


router.delete(
  "/me",
  userProtect,
  deleteMyAccount

)

export default router;