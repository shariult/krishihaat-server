import express from "express";
import batchController from "./batch.controller.js";
import {
  verifyAdmin,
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

router
  .route("/:id/orders")
  .get(verifyToken, verifyOperator, AsyncError(batchController.listOrders));

/* mounted at /api/admin/batches */
const adminBatchRouter = express.Router();

adminBatchRouter
  .route("/")
  .get(verifyToken, verifyAdmin, AsyncError(batchController.listAll));

/* mounted at /api/operator/stats */
const operatorStatsRouter = express.Router();

operatorStatsRouter
  .route("/")
  .get(verifyToken, verifyOperator, AsyncError(batchController.operatorStats));

/* mounted at /api/operator/batches */
const operatorBatchRouter = express.Router();

operatorBatchRouter
  .route("/")
  .get(verifyToken, verifyOperator, AsyncError(batchController.listOwn));

export { adminBatchRouter, operatorBatchRouter, operatorStatsRouter };
export default router;
