
import express from "express";
import { createComment,getComments } from "../controllers/commentsController.js";
import protect from "../middleware/authMiddleware.js";

const router=express.Router()

router.post("/",protect,createComment)
router.get("/:contentType/:contentId", getComments);


export default router;