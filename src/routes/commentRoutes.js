
import express from "express";
import { createComment,getComments } from "../controllers/commentsController.js";
import userProtect from "../middleware/userProtect.js";

const router=express.Router()

router.post("/",userProtect,createComment)
router.get("/:contentType/:contentId", getComments);


export default router;