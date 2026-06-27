import { Router } from "express";
import { chatController } from "../controllers/chat.controller.js";

export const chatRoutes = Router();

chatRoutes.post("/", chatController.sendMessage);

export default chatRoutes;
