import express from "express";
const router = express.Router({ mergeParams: true });
import indexController from "../controllers/indexController.js";

router.route("/").get(indexController.getHome);

export default router;
