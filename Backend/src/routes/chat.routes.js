import express from "express";
import protect from "../middlewares/auth.middleware.js";
import { chatLimiter } from "../middlewares/rateLimitMiddleware.js";
import { postChatMessage } from "../controllers/chat.controller.js";

const router = express.Router();

router.use(protect);
router.post("/", chatLimiter, postChatMessage);

export default router;
