import express from "express";
import cropController from "./crop.controller.js";
import { verifyAdmin, verifyToken } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/crops */
const router = express.Router();

router
  .route("/")
  .get(AsyncError(cropController.list))
  .post(verifyToken, verifyAdmin, AsyncError(cropController.create));

router
  .route("/:id")
  .patch(verifyToken, verifyAdmin, AsyncError(cropController.update))
  .delete(verifyToken, verifyAdmin, AsyncError(cropController.remove));

/* mounted at /api/admin/crops: inactive crops are included */
const adminCropRouter = express.Router();

adminCropRouter
  .route("/")
  .get(verifyToken, verifyAdmin, AsyncError(cropController.listAll));

export { adminCropRouter };
export default router;
