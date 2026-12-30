import express from "express";
import chatController from "./chat.controller.js";
import { verifySignedIn, verifyToken } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/chats, for every signed-in role */
const router = express.Router();

router
  .route("/general")
  .post(verifyToken, verifySignedIn, AsyncError(chatController.postGeneral));

export default router;
