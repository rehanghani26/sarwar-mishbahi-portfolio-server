import express from "express";
import { createUser, getCurrentUser, loginUser, logoutUser } from "../controllers/userController.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Register User
router.post("/register", createUser);

// Login User
router.post("/login", loginUser);

router.get("/me", protect, getCurrentUser);

// Logout User
router.post("/logout", protect, logoutUser);

export default router;