import express from "express";

import indexController from "../controllers/indexController.js";
import joiValidate from "../middlewares/joiValidate.js";

const router = express.Router({ mergeParams: true });

router.route("/").get(indexController.getHome);
router.route("/signup").post(joiValidate.validateUser, indexController.signUp);
router
  .route("/signin")
  .post(joiValidate.validateSignIn, indexController.signIn);

export default router;
