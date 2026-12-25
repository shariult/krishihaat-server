import express from "express";

import indexController from "../controllers/indexController.js";

const router = express.Router({ mergeParams: true });

router.route("/").get(indexController.getHome);

export default router;
