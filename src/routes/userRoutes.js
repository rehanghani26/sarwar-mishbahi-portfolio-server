import express from "express";
import { createUser, deleteMyAccount, getCurrentUser, loginUser, logoutUser, updateMyProfile } from "../controllers/userController.js";
import upload from "../middleware/upload.js";
import { uploadErrorHandler } from "../middleware/uploadErrorHandler.js";
import { setFolder } from "../middleware/setFolder.js";
import userProtect from "../middleware/userProtect.js";

const router = express.Router();

/**
 * @swagger
 * /users/register:
 *   post:
 *     summary: Register a new user
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - identifier
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Shadab
 *               identifier:
 *                 type: string
 *                 description: Email or phone number
 *                 example: shadab@gmail.com
 *               contactPhone:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 example: Shadab@123
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email or phone already exists
 */
router.post("/register", createUser);

/**
 * @swagger
 * /users/login:
 *   post:
 *     summary: Login user
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - identifier
 *               - password
 *             properties:
 *               identifier:
 *                 type: string
 *                 example: shadab@gmail.com
 *               password:
 *                 type: string
 *                 example: Shadab@123
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", loginUser);

/**
 * @swagger
 * /users/me:
 *   get:
 *     summary: Get logged in user
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Current user details
 *       401:
 *         description: Unauthorized
 */
router.get("/me", userProtect, getCurrentUser);



/**
 * @swagger
 * /users/logout:
 *   post:
 *     summary: Logout current user
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *       401:
 *         description: Unauthorized
 */
router.post("/logout", userProtect, logoutUser);


/**
 * @swagger
 * /users/update_profile:
 *   put:
 *     summary: Update user profile
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               contactPhone:
 *                 type: string
 *               profileImage:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/update_profile",
  userProtect,
  setFolder("users profile"),
  upload.single("profileImage"),
  uploadErrorHandler,
  updateMyProfile
);

/**
 * @swagger
 * /users/me:
 *   delete:
 *     summary: Delete current user's account
 *     tags:
 *       - Users
 *     security:
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: Account deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
router.delete("/me", userProtect, deleteMyAccount);

export default router;