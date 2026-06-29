import express from "express";
import userProtect from "../../middleware/userProtect.js";
import adminAuthorize from "../../middleware/authorizeAdmin.js";
import { deleteUser, getAllUsers, getUserById, updateUser } from "../../controllers/admin/userController.js";

const router = express.Router();

router.get("/", userProtect, adminAuthorize, getAllUsers);

router.get(
  "/:id",
  userProtect,
  adminAuthorize,
  getUserById
);

router.put(
      "/:id",
  userProtect,
  adminAuthorize,
  updateUser
    
)

router.delete(
  "/:id",
  userProtect,
adminAuthorize,
  deleteUser
);

export default router;