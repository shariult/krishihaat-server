import express from "express";
import orderController from "./order.controller.js";
import { verifyToken, verifyUser } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/orders, buyers only */
const router = express.Router();

router.use(verifyToken, verifyUser);

router.route("/").post(AsyncError(orderController.create));
router.route("/my").get(AsyncError(orderController.listMine));
router.route("/my/stats").get(AsyncError(orderController.myStats));
router.route("/:id").get(AsyncError(orderController.getOne));

export default router;
