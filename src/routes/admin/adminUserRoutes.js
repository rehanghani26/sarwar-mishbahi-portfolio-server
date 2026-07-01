import express from "express";
import userProtect from "../../middleware/userProtect.js";
import adminAuthorize from "../../middleware/authorizeAdmin.js";
import { deleteUser, getAllUsers, getUserById, updateUser } from "../../controllers/admin/userController.js";

const router = express.Router();

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users
 *     tags:
 *       - Admin Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *           example: shadab
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           example: user
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *           example: true
 *     responses:
 *       200:
 *         description: Users fetched successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 */
router.get("/", userProtect, adminAuthorize, getAllUsers);



/**
 * @swagger
 * /admin/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags:
 *       - Admin Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         example: 685e5f3a2f12ab1234567890
 *     responses:
 *       200:
 *         description: User fetched successfully
 *       400:
 *         description: Invalid user ID
 *       404:
 *         description: User not found
 */
router.get(
  "/:id",
  userProtect,
  adminAuthorize,
  getUserById
);


/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Update user
 *     tags:
 *       - Admin Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Shadab Khan
 *               loginEmail:
 *                 type: string
 *                 example: shadab@gmail.com
 *               loginPhone:
 *                 type: string
 *                 example: "9876543210"
 *               contactPhone:
 *                 type: string
 *                 example: "9876543210"
 *               role:
 *                 type: string
 *                 example: user
 *               isActive:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin only
 *       404:
 *         description: User not found
 *       409:
 *         description: Email or phone already exists
 */
router.put(
      "/:id",
  userProtect,
  adminAuthorize,
  updateUser
    
)


/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Soft delete user
 *     tags:
 *       - Admin Users
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       400:
 *         description: Invalid user ID
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Admin account cannot be deleted or admin access required
 *       404:
 *         description: User not found
 */
router.delete(
  "/:id",
  userProtect,
adminAuthorize,
  deleteUser
);

export default router;