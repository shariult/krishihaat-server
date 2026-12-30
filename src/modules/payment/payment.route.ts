import express from "express";
import paymentController from "./payment.controller.js";
import {
  verifyAdmin,
  verifyToken,
  verifyUser,
} from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/payments */
const router = express.Router();

router
  .route("/")
  .post(verifyToken, verifyUser, AsyncError(paymentController.create));

router
  .route("/my")
  .get(verifyToken, verifyUser, AsyncError(paymentController.listMine));

/* mounted at /api/admin/payments */
const adminPaymentRouter = express.Router();

adminPaymentRouter
  .route("/")
  .get(verifyToken, verifyAdmin, AsyncError(paymentController.listAll));

export { adminPaymentRouter };
export default router;
