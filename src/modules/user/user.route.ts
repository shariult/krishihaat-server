import express from "express";
import userController from "./user.controller.js";
import { verifyAdmin, verifyToken } from "../../middlewares/authValidate.js";
import { AsyncError } from "../../utils/errorHandler.js";

/* mounted at /api/admin/users */
const router = express.Router();

router.use(verifyToken, verifyAdmin);

router.route("/").get(AsyncError(userController.list));
router.route("/:id/verify").patch(AsyncError(userController.verify));

export default router;
