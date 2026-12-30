//=== imports ===//

import "dotenv/config";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import cors from "cors";

//=== custom imports ===//

import connectDB from "./config/db.js";
import { ExpressError } from "./utils/errorHandler.js";
import indexRoutes from "./routes/indexRouter.js";
import cropRoutes, { adminCropRouter } from "./modules/crop/crop.route.js";
import userRoutes from "./modules/user/user.route.js";
import orderRoutes from "./modules/order/order.route.js";
import paymentRoutes, {
  adminPaymentRouter,
} from "./modules/payment/payment.route.js";
import adminStatsRoutes from "./modules/stats/stats.route.js";
import adminSeedRoutes from "./modules/seed/seed.route.js";
import batchRoutes, {
  adminBatchRouter,
  operatorBatchRouter,
  operatorStatsRouter,
} from "./modules/batch/batch.route.js";
import chatRoutes from "./modules/chat/chat.routes.js";

const PORT = process.env.PORT || 5000;
const app = express();

//=== configuration ===//

app.use(express.json());
app.use(cors());

app.use(async function (req: Request, res: Response, next: NextFunction) {
  await connectDB();
  next();
});

//=== routes ===//

app.use("/", indexRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/admin/crops", adminCropRouter);
app.use("/api/admin/users", userRoutes);
app.use("/api/admin/batches", adminBatchRouter);
app.use("/api/admin/payments", adminPaymentRouter);
app.use("/api/admin/stats", adminStatsRoutes);
app.use("/api/admin/seed", adminSeedRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/batches", batchRoutes);
app.use("/api/operator/batches", operatorBatchRouter);
app.use("/api/operator/stats", operatorStatsRouter);

//=== error handler ===//

app.all(
  "/{*splat}",
  function (req: Request, res: Response, next: NextFunction) {
    next(new ExpressError("Page Not Found", 404));
  },
);

app.use(function (err: any, req: Request, res: Response, next: NextFunction) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong!";

  // Mongoose errors
  if (err.name === "ValidationError" || err.name === "CastError") {
    statusCode = 400;
  }
  if (err.code === 11000) {
    statusCode = 409;
    message = "Already exists";
  }

  const stack = process.env.NODE_ENV === "dev" ? err.stack : undefined;

  res.status(statusCode).send({ statusCode, message, stack });
});

//=== server ===//

app.listen(PORT, function () {
  console.log(`Server Running on Port: ${PORT}`);
});

export default app;
