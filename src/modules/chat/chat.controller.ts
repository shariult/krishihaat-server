import type { Request, Response } from "express";
import chatService from "./chat.service.js";
import { ExpressError } from "../../utils/errorHandler.js";

const MAX_MESSAGE_LENGTH = 2000;

async function postGeneral(req: Request, res: Response) {
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!message) {
    throw new ExpressError("Message is required", 400);
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    throw new ExpressError(
      `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer`,
      400,
    );
  }

  try {
    // identity and role come from the verified token, never the body
    const reply = await chatService.answerChatMessage(message, {
      userId: req.user!.id!,
      role: req.user!.role!,
    });
    res.json({ message: reply });
  } catch (error: any) {
    console.error("chat reply failed", error);
    if (error?.status === 429) {
      throw new ExpressError(
        "The free usage limit has been reached. Please try again later.",
        429,
      );
    }
    throw new ExpressError("The assistant is unavailable. Please try again.", 502);
  }
}

export default { postGeneral };
