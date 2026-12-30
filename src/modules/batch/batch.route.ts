import express from "express";
import batchController from "./batch.controller.js";
import {
  verifyOperator,
  verifyToken,
  verifyVerified,
} from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* changing a batch needs a verified operator */
const canChange = [verifyToken, verifyOperator, verifyVerified];

/* mounted at /api/batches */
const router = express.Router();

router
  .route("/")
  .get(AsyncError(batchController.list))
  .post(canChange, AsyncError(batchController.create));
router
  .route("/:id")
  .get(AsyncError(batchController.getOne))
  .patch(canChange, AsyncError(batchController.update))
  .delete(canChange, AsyncError(batchController.remove));
router
  .route("/:id/status")
  .patch(canChange, AsyncError(batchController.changeStatus));

/* mounted at /api/operator/batches */
const operatorBatchRouter = express.Router();

operatorBatchRouter
  .route("/")
  .get(verifyToken, verifyOperator, AsyncError(batchController.listOwn));

export { operatorBatchRouter };
export default router;
