import express from "express";
import seedController from "./seed.controller.js";
import { verifyAdmin, verifyToken } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/admin/seed */
const router = express.Router();

router
  .route("/")
  .post(verifyToken, verifyAdmin, AsyncError(seedController.reset));

export default router;
