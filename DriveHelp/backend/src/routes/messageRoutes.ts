import express from "express";
import {createMessage,getMessages} from "../controllers/messageController";
import authMiddleware from "../middleware/authMiddleware";
const router = express.Router();
router.post("/",authMiddleware,createMessage);
router.get("/:companyId",authMiddleware,getMessages);
export default router;