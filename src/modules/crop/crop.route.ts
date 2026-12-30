import express from "express";
import cropController from "./crop.controller.js";
import { AsyncError } from "../../utils/errorHandler.js";

const router = express.Router();

router.route("/").get(AsyncError(cropController.list));

export default router;
