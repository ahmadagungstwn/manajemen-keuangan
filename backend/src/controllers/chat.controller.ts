import type { Request, Response } from "express";
import { chatService } from "../services/chat.service.js";

export const chatController = {
  async sendMessage(req: Request, res: Response) {
    try {
      const { messages } = req.body;

      if (!messages || !Array.isArray(messages)) {
        return res.status(400).json({
          success: false,
          message: "Messages array is required in request body",
        });
      }

      // Check if user is authenticated
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
      }

      const reply = await chatService.sendMessage(req.user.id, messages);

      return res.json({
        success: true,
        data: {
          reply,
        },
      });
    } catch (error: unknown) {
      console.error("AI Chat Error:", error);
      return res.status(500).json({
        success: false,
        message: error instanceof Error ? error.message : "Failed to process chat with AI",
      });
    }
  },
};
