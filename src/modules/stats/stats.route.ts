import express from "express";
import statsController from "./stats.controller.js";
import { verifyAdmin, verifyToken } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/admin/stats */
const router = express.Router();

router
  .route("/")
  .get(verifyToken, verifyAdmin, AsyncError(statsController.admin));

export default router;
