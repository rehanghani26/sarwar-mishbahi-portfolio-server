import express from "express";


import optionalUser from "../middlewares/optionalUser.js";
import { registerFCMToken } from "../controllers/notification.js";

const router = express.Router();


// Register / Update FCM Token
router.post("/register", optionalUser, registerFCMToken);

export default router;